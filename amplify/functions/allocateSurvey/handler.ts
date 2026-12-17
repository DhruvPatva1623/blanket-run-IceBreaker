import { randomUUID } from "node:crypto";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  amplifyFields,
  callerSub,
  ddb,
  fail,
  getProfile,
  newVerificationCode,
  ok,
  queryIndex,
  SUBSTITUTES,
  table,
  writeAudit,
  type ItemType,
  type PickupItem,
  type StockItem,
  type SurveyItem,
} from "../shared/db";

/**
 * Coordinator allocates available inventory to a verified community survey
 * (Module 5 + 6). One Pickup is created per allocated point; if the requested
 * item is short, suitable substitutes are tried and recorded on the pickup.
 */
export const handler: Schema["allocateSurvey"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const profile = await getProfile(sub);
  if (profile.role !== "COORDINATOR") {
    return fail("FORBIDDEN", "Only coordinators can allocate resources.");
  }

  const { surveyId } = event.arguments;
  const survey = (await ddb.send(new GetCommand({ TableName: table("COMMUNITYSURVEY"), Key: { id: surveyId } })))
    .Item as SurveyItem | undefined;
  if (!survey) return fail("NOT_FOUND", "Survey not found.", { surveyId });
  if (survey.status !== "VERIFIED") {
    return fail("NOT_VERIFIED", "Only verified surveys can be allocated.", { surveyId });
  }

  const existingPickups = await queryIndex<PickupItem>(table("PICKUP"), "bySurvey", "surveyId", surveyId);
  const allocatedQty = existingPickups.reduce((sum, p) => sum + p.quantity, 0);
  const remaining = survey.needQuantity - allocatedQty;
  if (remaining <= 0) {
    return ok({ surveyId, message: "This survey is already fully allocated." });
  }

  const needId = `survey-${survey.id}`;
  const existingNeed = await ddb.send(new GetCommand({ TableName: table("NEED"), Key: { id: needId } }));
  if (!existingNeed.Item) {
    await ddb.send(
      new PutCommand({
        TableName: table("NEED"),
        Item: {
          id: needId,
          shelterId: `community:${survey.id}`,
          shelterName: survey.communityName,
          itemType: survey.needItemType,
          quantity: survey.needQuantity,
          status: "OPEN",
          ...amplifyFields("Need"),
        },
        ConditionExpression: "attribute_not_exists(id)",
      }),
    ).catch(() => undefined);
  }

  async function availableByPoint(itemType: ItemType): Promise<[string, number][]> {
    const stock = await queryIndex<StockItem>(table("STOCKITEM"), "byItemType", "itemType", itemType);
    const byPoint = new Map<string, number>();
    for (const row of stock) {
      const pickups = await queryIndex<PickupItem>(table("PICKUP"), "byPoint", "pointId", row.pointId);
      const promised = pickups
        .filter((p) => p.itemType === itemType && (p.status === "OPEN" || p.status === "CLAIMED"))
        .reduce((sum, p) => sum + p.quantity, 0);
      const available = row.count - promised;
      if (available > 0) byPoint.set(row.pointId, (byPoint.get(row.pointId) ?? 0) + available);
    }
    return [...byPoint.entries()].sort((a, b) => b[1] - a[1]);
  }

  async function allocateType(itemType: ItemType, needed: number, substituteFor?: ItemType): Promise<number> {
    const points = await availableByPoint(itemType);
    let left = needed;
    let created = 0;
    for (const [pointId, available] of points) {
      if (left <= 0) break;
      const take = Math.min(available, left);
      if (take <= 0) continue;
      const pickupId = randomUUID();
      await ddb.send(
        new PutCommand({
          TableName: table("PICKUP"),
          Item: {
            id: pickupId,
            pointId,
            needId,
            itemType,
            quantity: take,
            status: "OPEN",
            needChanged: false,
            surveyId: survey!.id,
            substituteFor: substituteFor ?? undefined,
            verificationCode: newVerificationCode(),
            ...amplifyFields("Pickup"),
          },
          ConditionExpression: "attribute_not_exists(id)",
        }),
      );
      created += take;
      left -= take;
    }
    return created;
  }

  let left = remaining;
  let allocated = await allocateType(survey.needItemType, left);
  left -= allocated;

  if (left > 0) {
    for (const substitute of SUBSTITUTES[survey.needItemType] ?? []) {
      if (left <= 0) break;
      const qty = await allocateType(substitute, left, survey.needItemType);
      allocated += qty;
      left -= qty;
    }
  }

  const message =
    allocated <= 0
      ? "No matching stock is available right now."
      : left > 0
        ? `Allocated ${allocated} of ${remaining} needed; ${left} still unallocated (stock short).`
        : `Allocated ${allocated} of ${survey.needItemType.toLowerCase()} to ${survey.communityName}.`;

  await writeAudit({
    actorId: sub,
    actorName: profile.displayName ?? "Coordinator",
    action: "RESOURCES_ALLOCATED",
    entityType: "CommunitySurvey",
    entityId: survey.id,
    details: message,
  });

  return ok({ surveyId: survey.id, needId, message });
};
