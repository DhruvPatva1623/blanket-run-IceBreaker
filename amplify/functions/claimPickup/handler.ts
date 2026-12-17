import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import { callerSub, ddb, fail, getRole, isConditionFailure, ok, table } from "../shared/db";

/**
 * Claim a pickup for the calling volunteer.
 *
 * This is the double-claim guard. We do NOT read the pickup first and then
 * write: two volunteers could both read "OPEN" and both write. Instead we send
 * ONE UpdateItem whose ConditionExpression requires status = OPEN. DynamoDB
 * checks the condition and applies the write atomically, so exactly one caller
 * wins and every other caller gets ConditionalCheckFailedException.
 */
export const handler: Schema["claimPickup"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const { pickupId } = event.arguments;

  if ((await getRole(sub)) !== "VOLUNTEER") {
    return fail("FORBIDDEN", "Only volunteers can claim pickups.", { pickupId });
  }

  try {
    await ddb.send(
      new UpdateCommand({
        TableName: table("PICKUP"),
        Key: { id: pickupId },
        UpdateExpression: "SET #status = :claimed, claimedBy = :sub, needChanged = :false, updatedAt = :now",
        // The whole point: only succeeds if nobody claimed it before us.
        ConditionExpression: "attribute_exists(id) AND #status = :open",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":claimed": "CLAIMED",
          ":open": "OPEN",
          ":sub": sub,
          ":false": false,
          ":now": new Date().toISOString(),
        },
      }),
    );
  } catch (err) {
    if (isConditionFailure(err)) {
      return fail("ALREADY_TAKEN", "Another volunteer already took this pickup.", { pickupId });
    }
    throw err;
  }

  return ok({ pickupId, message: "Pickup claimed." });
};
