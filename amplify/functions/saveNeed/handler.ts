import { randomUUID } from "node:crypto";
import { DeleteCommand, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  amplifyFields,
  callerSub,
  ddb,
  fail,
  getRole,
  isConditionFailure,
  ok,
  queryIndex,
  table,
  type ItemType,
  type NeedItem,
  type PickupItem,
} from "../shared/db";
import { matchNeed } from "../shared/matchNeeds";

type Args = { id?: string | null; itemType?: ItemType; quantity?: number; shelterName?: string };

/**
 * Handles both `saveNeed` (create or edit) and `cancelNeed`.
 * Every need write goes through here so matching and the
 * "need changed" warning always run.
 */
export const handler: Schema["saveNeed"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const args = event.arguments as Args;

  if ((await getRole(sub)) !== "SHELTER") {
    return fail("FORBIDDEN", "Only shelters can post or change needs.");
  }

  if (event.info.fieldName === "cancelNeed") return cancelNeed(sub, args.id!);
  if (!args.id) return createNeed(sub, args);
  return editNeed(sub, args);
};

async function createNeed(sub: string, args: Args) {
  if (!args.quantity || args.quantity < 1) return fail("BAD_INPUT", "Quantity must be at least 1.");

  const need: NeedItem = {
    id: randomUUID(),
    shelterId: sub,
    shelterName: args.shelterName!.trim(),
    itemType: args.itemType!,
    quantity: args.quantity,
    status: "OPEN",
  };
  await ddb.send(new PutCommand({ TableName: table("NEED"), Item: { ...need, ...amplifyFields("Need") } }));

  const pickups = await matchNeed(need, need.quantity);
  const matched = pickups.reduce((s, p) => s + p.quantity, 0);
  return ok({
    needId: need.id,
    message:
      matched >= need.quantity
        ? "Need posted and matched."
        : `Need posted. ${matched} of ${need.quantity} matched so far.`,
  });
}

async function loadOwnNeed(sub: string, id: string) {
  const need = (await ddb.send(new GetCommand({ TableName: table("NEED"), Key: { id } }))).Item as
    | NeedItem
    | undefined;
  if (!need) return { error: fail("NOT_FOUND", "Need not found.", { needId: id }) };
  if (need.shelterId !== sub) return { error: fail("FORBIDDEN", "You can only change your own needs.", { needId: id }) };
  if (need.status !== "OPEN") return { error: fail("NOT_OPEN", `This need is already ${need.status.toLowerCase()}.`, { needId: id }) };
  return { need };
}

/**
 * Remove an OPEN pickup. Conditional on still being OPEN: if a volunteer
 * claimed it a moment ago, the delete fails and we return false so the
 * caller treats it as claimed instead.
 */
async function deleteIfOpen(pickupId: string): Promise<boolean> {
  try {
    await ddb.send(
      new DeleteCommand({
        TableName: table("PICKUP"),
        Key: { id: pickupId },
        ConditionExpression: "#status = :open",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":open": "OPEN" },
      }),
    );
    return true;
  } catch (err) {
    if (isConditionFailure(err)) return false;
    throw err;
  }
}

/** Flag a claimed pickup so the volunteer sees the warning banner. */
async function flagChanged(pickupId: string, quantity?: number) {
  const now = new Date().toISOString();
  await ddb.send(
    new UpdateCommand({
      TableName: table("PICKUP"),
      Key: { id: pickupId },
      UpdateExpression:
        quantity === undefined
          ? "SET needChanged = :true, updatedAt = :now"
          : "SET needChanged = :true, quantity = :q, updatedAt = :now",
      ConditionExpression: "#status = :claimed",
      ExpressionAttributeNames: { "#status": "status" },
      ExpressionAttributeValues: {
        ":true": true,
        ":claimed": "CLAIMED",
        ":now": now,
        ...(quantity === undefined ? {} : { ":q": quantity }),
      },
    }),
  ).catch((err) => {
    // Delivered or released in the meantime: no warning needed.
    if (!isConditionFailure(err)) throw err;
  });
}

/**
 * Re-read the pickups for a need after dropping the OPEN ones. Any OPEN pickup
 * that could not be deleted was claimed in the meantime and is treated as claimed.
 */
async function splitPickups(needId: string) {
  const pickups = await queryIndex<PickupItem>(table("PICKUP"), "byNeed", "needId", needId);
  const claimed: PickupItem[] = [];
  let delivered = 0;
  for (const p of pickups) {
    if (p.status === "DELIVERED") delivered += p.quantity;
    else if (p.status === "CLAIMED") claimed.push(p);
    else if (!(await deleteIfOpen(p.id))) claimed.push({ ...p, status: "CLAIMED" });
  }
  return { claimed, delivered };
}

async function editNeed(sub: string, args: Args) {
  const { need, error } = await loadOwnNeed(sub, args.id!);
  if (error) return error;
  if (!args.quantity || args.quantity < 1) return fail("BAD_INPUT", "Quantity must be at least 1.", { needId: need.id });
  if (args.itemType && args.itemType !== need.itemType) {
    return fail("BAD_INPUT", "To change the item type, cancel this need and post a new one.", { needId: need.id });
  }

  const newQty = args.quantity;
  const now = new Date().toISOString();
  try {
    await ddb.send(
      new UpdateCommand({
        TableName: table("NEED"),
        Key: { id: need.id },
        UpdateExpression: "SET quantity = :q, shelterName = :n, updatedAt = :now",
        ConditionExpression: "#status = :open",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":q": newQty, ":n": args.shelterName!.trim(), ":open": "OPEN", ":now": now },
      }),
    );
  } catch (err) {
    if (isConditionFailure(err)) return fail("NOT_OPEN", "This need was closed in the meantime.", { needId: need.id });
    throw err;
  }

  if (newQty === need.quantity) return ok({ needId: need.id, message: "Need saved." });

  // Quantity changed: drop OPEN pickups, warn every claimed one, and shrink
  // claimed quantities if the new total is now smaller than what's claimed.
  const { claimed, delivered } = await splitPickups(need.id);
  let budget = newQty - delivered;
  for (const p of claimed) {
    const keep = Math.max(0, Math.min(p.quantity, budget));
    budget -= keep;
    await flagChanged(p.id, keep === p.quantity ? undefined : keep);
  }

  if (budget > 0) await matchNeed({ ...need, quantity: newQty }, budget);
  return ok({ needId: need.id, message: "Need updated. Volunteers on the way have been warned." });
}

async function cancelNeed(sub: string, id: string) {
  const { need, error } = await loadOwnNeed(sub, id);
  if (error) return error;

  try {
    await ddb.send(
      new UpdateCommand({
        TableName: table("NEED"),
        Key: { id },
        UpdateExpression: "SET #status = :cancelled, updatedAt = :now",
        ConditionExpression: "#status = :open",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":cancelled": "CANCELLED", ":open": "OPEN", ":now": new Date().toISOString() },
      }),
    );
  } catch (err) {
    if (isConditionFailure(err)) return fail("NOT_OPEN", "This need was closed in the meantime.", { needId: id });
    throw err;
  }

  const { claimed } = await splitPickups(need.id);
  for (const p of claimed) await flagChanged(p.id);
  return ok({ needId: id, message: "Need cancelled." });
}
