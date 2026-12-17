import { randomUUID } from "node:crypto";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import { amplifyFields, callerSub, ddb, fail, getProfile, ok, table, writeAudit } from "../shared/db";

/** Volunteer submits a ground-level community survey; it starts PENDING (Modules 3 & 4). */
export const handler: Schema["submitSurvey"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const profile = await getProfile(sub);
  if (profile.role !== "VOLUNTEER") {
    return fail("FORBIDDEN", "Only volunteers can submit community surveys.");
  }

  const args = event.arguments;
  if (!args.communityName.trim() || !args.locationText.trim()) {
    return fail("BAD_INPUT", "Community name and location are required.");
  }
  if (!args.needQuantity || args.needQuantity < 1) {
    return fail("BAD_INPUT", "Needed quantity must be at least 1.");
  }
  if (!args.households || args.households < 1) {
    return fail("BAD_INPUT", "Household estimate must be at least 1.");
  }

  const id = randomUUID();
  const now = new Date().toISOString();
  await ddb.send(
    new PutCommand({
      TableName: table("COMMUNITYSURVEY"),
      Item: {
        id,
        communityName: args.communityName.trim(),
        locationText: args.locationText.trim(),
        latitude: args.latitude ?? undefined,
        longitude: args.longitude ?? undefined,
        households: args.households,
        children: args.children ?? 0,
        elderly: args.elderly ?? 0,
        women: args.women ?? 0,
        livingConditions: args.livingConditions?.trim() || undefined,
        foodNeed: !!args.foodNeed,
        educationNeed: !!args.educationNeed,
        healthcareNeed: !!args.healthcareNeed,
        hygieneNeed: !!args.hygieneNeed,
        needItemType: args.needItemType,
        needQuantity: args.needQuantity,
        notes: args.notes?.trim() || undefined,
        submittedBy: sub,
        submittedByName: profile.displayName ?? "Volunteer",
        status: "PENDING",
        ...amplifyFields("CommunitySurvey"),
      },
    }),
  );

  await writeAudit({
    actorId: sub,
    actorName: profile.displayName ?? "Volunteer",
    action: "SURVEY_SUBMITTED",
    entityType: "CommunitySurvey",
    entityId: id,
    details: `Survey for ${args.communityName.trim()}`,
  });

  return ok({ surveyId: id, message: "Survey submitted. It will appear for coordinator verification." });
};
