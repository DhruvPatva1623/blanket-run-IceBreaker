import { GetCommand, TransactWriteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  callerSub,
  ddb,
  fail,
  getProfile,
  ok,
  queryIndex,
  table,
  writeAudit,
  type NeedItem,
  type PickupItem,
  type StockItem,
} from "../shared/db";

/**
 * Mark a pickup delivered (PRD section 8, Delivery):
 *  1. In ONE transaction: pickup CLAIMED-by-me -> DELIVERED, and the point's
 *     stock goes down by the pickup quantity (only if it has enough).
 *  2. If every pickup for the need is delivered and they cover the quantity,
 *     mark the need FILLED.
 */
export const handler: Schema["markDelivered"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const { pickupId } = event.arguments;
  const recipientName = event.arguments.recipientName?.trim() || undefined;
  const now = new Date().toISOString();

  // Reading here is only to find WHICH stock row to change. Correctness comes
  // from the conditions inside the transaction below, not from this read.
  const pickup = (await ddb.send(new GetCommand({ TableName: table("PICKUP"), Key: { id: pickupId } })))
    .Item as PickupItem | undefined;
  if (!pickup) return fail("NOT_FOUND", "Pickup not found.", { pickupId });

  const stockRows = await queryIndex<StockItem>(table("STOCKITEM"), "byPoint", "pointId", pickup.pointId);
  const stock = stockRows
    .filter((s) => s.itemType === pickup.itemType)
    .sort((a, b) => b.count - a.count)[0];
  if (!stock) return fail("STOCK_SHORT", "The collection point no longer lists this item.", { pickupId });

  try {
    await ddb.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: table("PICKUP"),
              Key: { id: pickupId },
              UpdateExpression:
                "SET #status = :delivered, updatedAt = :now, deliveredAt = :now" +
                (recipientName ? ", recipientName = :recipient" : ""),
              ConditionExpression: "#status = :claimed AND claimedBy = :sub",
              ExpressionAttributeNames: { "#status": "status" },
              ExpressionAttributeValues: {
                ":delivered": "DELIVERED",
                ":claimed": "CLAIMED",
                ":sub": sub,
                ":now": now,
                ...(recipientName ? { ":recipient": recipientName } : {}),
              },
            },
          },
          {
            Update: {
              TableName: table("STOCKITEM"),
              Key: { id: stock.id },
              UpdateExpression:
                "SET #count = #count - :q, distributed = if_not_exists(distributed, :zero) + :q, updatedAt = :now",
              ConditionExpression: "#count >= :q",
              ExpressionAttributeNames: { "#count": "count" },
              ExpressionAttributeValues: { ":q": pickup.quantity, ":zero": 0, ":now": now },
            },
          },
        ],
      }),
    );
  } catch (err) {
    const reasons = (err as { CancellationReasons?: { Code?: string }[] }).CancellationReasons;
    if (reasons) {
      if (reasons[0]?.Code === "ConditionalCheckFailed") {
        return fail("NOT_YOURS", "This pickup is not claimed by you.", { pickupId });
      }
      if (reasons[1]?.Code === "ConditionalCheckFailed") {
        return fail("STOCK_SHORT", "The collection point does not have enough stock left.", { pickupId });
      }
    }
    throw err;
  }

  await fillNeedIfDone(pickup.needId, now);
  const profile = await getProfile(sub);
  await writeAudit({
    actorId: sub,
    actorName: profile.displayName ?? "Volunteer",
    action: "PICKUP_DELIVERED",
    entityType: "Pickup",
    entityId: pickupId,
    details: `${pickup.quantity} ${pickup.itemType.toLowerCase()} delivered${recipientName ? ` to ${recipientName}` : ""}`,
  });
  return ok({ pickupId, needId: pickup.needId, message: "Delivered. Thank you!" });
};

async function fillNeedIfDone(needId: string, now: string) {
  const need = (await ddb.send(new GetCommand({ TableName: table("NEED"), Key: { id: needId } }))).Item as
    | NeedItem
    | undefined;
  if (!need || need.status !== "OPEN") return;

  const pickups = await queryIndex<PickupItem>(table("PICKUP"), "byNeed", "needId", needId);
  const allDelivered = pickups.every((p) => p.status === "DELIVERED");
  const delivered = pickups.reduce((sum, p) => sum + (p.status === "DELIVERED" ? p.quantity : 0), 0);
  if (!allDelivered || delivered < need.quantity) return;

  try {
    await ddb.send(
      new UpdateCommand({
        TableName: table("NEED"),
        Key: { id: needId },
        UpdateExpression: "SET #status = :filled, updatedAt = :now",
        ConditionExpression: "#status = :open",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":filled": "FILLED", ":open": "OPEN", ":now": now },
      }),
    );
  } catch {
    // Someone else filled or cancelled it first; nothing to do.
  }
}
