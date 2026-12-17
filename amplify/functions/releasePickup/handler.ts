import { DeleteCommand, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  callerSub,
  ddb,
  fail,
  isConditionFailure,
  ok,
  table,
  type NeedItem,
  type PickupItem,
} from "../shared/db";

/**
 * Give a claimed pickup back so another volunteer can take it (PRD edge case:
 * a volunteer claims and never delivers). Conditional: only the volunteer who
 * holds the claim can release it.
 */
export const handler: Schema["releasePickup"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const { pickupId } = event.arguments;

  try {
    await ddb.send(
      new UpdateCommand({
        TableName: table("PICKUP"),
        Key: { id: pickupId },
        UpdateExpression: "SET #status = :open, needChanged = :false, updatedAt = :now REMOVE claimedBy",
        ConditionExpression: "#status = :claimed AND claimedBy = :sub",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":open": "OPEN",
          ":claimed": "CLAIMED",
          ":sub": sub,
          ":false": false,
          ":now": new Date().toISOString(),
        },
      }),
    );
  } catch (err) {
    if (isConditionFailure(err)) {
      return fail("NOT_YOURS", "This pickup is not claimed by you.", { pickupId });
    }
    throw err;
  }

  // If the need was cancelled or filled meanwhile, don't put a pickup for a
  // dead need back on the open board: remove it instead.
  const pickup = (await ddb.send(new GetCommand({ TableName: table("PICKUP"), Key: { id: pickupId } })))
    .Item as PickupItem | undefined;
  const need = pickup
    ? ((await ddb.send(new GetCommand({ TableName: table("NEED"), Key: { id: pickup.needId } }))).Item as
        | NeedItem
        | undefined)
    : undefined;
  if (pickup && need?.status !== "OPEN") {
    await ddb
      .send(
        new DeleteCommand({
          TableName: table("PICKUP"),
          Key: { id: pickupId },
          ConditionExpression: "#status = :open",
          ExpressionAttributeNames: { "#status": "status" },
          ExpressionAttributeValues: { ":open": "OPEN" },
        }),
      )
      .catch((err) => {
        if (!isConditionFailure(err)) throw err; // claimed again already; leave it
      });
    return ok({ pickupId, needId: pickup.needId, message: "Released. The need was closed, so this pickup was removed." });
  }

  return ok({ pickupId, needId: pickup?.needId, message: "Pickup released." });
};
