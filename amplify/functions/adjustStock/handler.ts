import { DeleteCommand, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  callerSub,
  ddb,
  fail,
  getRole,
  isConditionFailure,
  ok,
  queryIndex,
  table,
  type NeedItem,
  type PickupItem,
  type StockItem,
} from "../shared/db";
import { availableAt, matchNeed } from "../shared/matchNeeds";

/**
 * Plus / minus buttons on the collection point screen.
 *
 * Uses an atomic `count = count + :delta` (never read-modify-write), so a
 * delivery and a point's own edit at the same moment can't overwrite each other.
 *
 * PRD edge case: if stock drops below what OPEN pickups promise, those
 * pickups are withdrawn and their needs re-matched against other points.
 * CLAIMED pickups are left alone; if stock is really gone, delivery fails
 * with STOCK_SHORT and the volunteer can release the pickup.
 */
export const handler: Schema["adjustStock"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const { stockItemId, delta } = event.arguments;

  if ((await getRole(sub)) !== "POINT") return fail("FORBIDDEN", "Only collection points can change stock.");
  if (!Number.isInteger(delta) || delta === 0) return fail("BAD_INPUT", "Change must be a whole number other than 0.");

  const item = (await ddb.send(new GetCommand({ TableName: table("STOCKITEM"), Key: { id: stockItemId } })))
    .Item as (StockItem & { owner?: string }) | undefined;
  if (!item) return fail("NOT_FOUND", "Item not found.");
  // Amplify stores the owner as "<sub>::<username>".
  if (item.owner !== sub && !item.owner?.startsWith(`${sub}::`)) {
    return fail("FORBIDDEN", "You can only change your own stock.");
  }

  let newCount: number;
  try {
    const res = await ddb.send(
      new UpdateCommand({
        TableName: table("STOCKITEM"),
        Key: { id: stockItemId },
        UpdateExpression: "SET #count = #count + :d, updatedAt = :now",
        // Never below zero.
        ConditionExpression: "#count >= :min",
        ExpressionAttributeNames: { "#count": "count" },
        ExpressionAttributeValues: { ":d": delta, ":min": Math.max(0, -delta), ":now": new Date().toISOString() },
        ReturnValues: "ALL_NEW",
      }),
    );
    newCount = (res.Attributes as StockItem).count;
  } catch (err) {
    if (isConditionFailure(err)) return fail("BAD_INPUT", "Stock can't go below zero.");
    throw err;
  }

  if (delta < 0) await withdrawOverPromised(item.pointId, item.itemType, newCount);
  return ok({ message: `Stock is now ${newCount}.` });
};

async function withdrawOverPromised(pointId: string, itemType: string, count: number) {
  let shortBy = -(await availableAt(pointId, itemType, count));
  if (shortBy <= 0) return;

  const open = (await queryIndex<PickupItem>(table("PICKUP"), "byPoint", "pointId", pointId))
    .filter((p) => p.itemType === itemType && p.status === "OPEN")
    .sort((a, b) => b.quantity - a.quantity);

  for (const pickup of open) {
    if (shortBy <= 0) break;
    try {
      await ddb.send(
        new DeleteCommand({
          TableName: table("PICKUP"),
          Key: { id: pickup.id },
          ConditionExpression: "#status = :open",
          ExpressionAttributeNames: { "#status": "status" },
          ExpressionAttributeValues: { ":open": "OPEN" },
        }),
      );
    } catch (err) {
      if (isConditionFailure(err)) continue; // claimed a moment ago; leave it
      throw err;
    }
    shortBy -= pickup.quantity;

    const need = (await ddb.send(new GetCommand({ TableName: table("NEED"), Key: { id: pickup.needId } })))
      .Item as NeedItem | undefined;
    if (need?.status === "OPEN") await matchNeed(need, pickup.quantity);
  }
}
