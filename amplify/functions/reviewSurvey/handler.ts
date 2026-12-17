import { GetCommand, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  callerSub,
  ddb,
  fail,
  getProfile,
  ok,
  table,
  writeAudit,
  type SurveyItem,
} from "../shared/db";

/** Score a survey from demographics and severity flags (higher = more urgent). */
function priorityScore(survey: SurveyItem): number {
  let score = (survey.households ?? 0) * 2;
  score += (survey.children ?? 0) * 3;
  score += (survey.elderly ?? 0) * 4;
  score += (survey.women ?? 0) * 2;
  if (survey.foodNeed) score += 15;
  if (survey.healthcareNeed) score += 20;
  if (survey.educationNeed) score += 10;
  if (survey.hygieneNeed) score += 10;
  const conditions = (survey.livingConditions ?? "").toLowerCase();
  if (/(no |without|unsafe|poor|slum|tent|flood|damaged|kutcha)/.test(conditions)) score += 10;
  score += Math.min(20, Math.floor((survey.needQuantity ?? 0) / 5));
  return score;
}

/** Coordinator approves or rejects a pending survey (Module 4). */
export const handler: Schema["reviewSurvey"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const profile = await getProfile(sub);
  if (profile.role !== "COORDINATOR") {
    return fail("FORBIDDEN", "Only coordinators can verify surveys.");
  }

  const { id, decision, reviewNote } = event.arguments;
  const survey = (await ddb.send(new GetCommand({ TableName: table("COMMUNITYSURVEY"), Key: { id } }))).Item as
    | SurveyItem
    | undefined;
  if (!survey) return fail("NOT_FOUND", "Survey not found.", { surveyId: id });
  if (survey.status !== "PENDING") {
    return fail("ALREADY_REVIEWED", `This survey is already ${survey.status.toLowerCase()}.`, { surveyId: id });
  }

  const now = new Date().toISOString();
  const note = reviewNote?.trim();
  const noteSet = note ? ", reviewNote = :note" : "";
  const noteValues = note ? { ":note": note } : {};

  if (decision === "REJECT") {
    await ddb.send(
      new UpdateCommand({
        TableName: table("COMMUNITYSURVEY"),
        Key: { id },
        UpdateExpression: `SET #status = :rejected, reviewedBy = :by, reviewedAt = :now${noteSet}, updatedAt = :now`,
        ConditionExpression: "#status = :pending",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
          ":rejected": "REJECTED",
          ":pending": "PENDING",
          ":by": sub,
          ":now": now,
          ...noteValues,
        },
      }),
    );
    await writeAudit({
      actorId: sub,
      actorName: profile.displayName ?? "Coordinator",
      action: "SURVEY_REJECTED",
      entityType: "CommunitySurvey",
      entityId: id,
      details: note || `Rejected survey for ${survey.communityName}`,
    });
    return ok({ surveyId: id, message: "Survey rejected." });
  }

  if (decision !== "APPROVE") return fail("BAD_INPUT", "Unknown review decision.");

  const score = priorityScore(survey);
  await ddb.send(
    new UpdateCommand({
      TableName: table("COMMUNITYSURVEY"),
      Key: { id },
      UpdateExpression: `SET #status = :verified, priorityScore = :score, reviewedBy = :by, reviewedAt = :now${noteSet}, updatedAt = :now`,
      ConditionExpression: "#status = :pending",
      ExpressionAttributeNames: { "#status": "status" },
      ExpressionAttributeValues: {
        ":verified": "VERIFIED",
        ":pending": "PENDING",
        ":score": score,
        ":by": sub,
        ":now": now,
        ...noteValues,
      },
    }),
  );

  // Re-rank every verified community by score; Priority 1 is the most urgent.
  const verified = (
    await ddb.send(
      new ScanCommand({
        TableName: table("COMMUNITYSURVEY"),
        FilterExpression: "#status = :verified",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":verified": "VERIFIED" },
      }),
    )
  ).Items as SurveyItem[];

  verified.sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0) || String(a.id).localeCompare(String(b.id)));
  for (let i = 0; i < verified.length; i++) {
    await ddb.send(
      new UpdateCommand({
        TableName: table("COMMUNITYSURVEY"),
        Key: { id: verified[i].id },
        UpdateExpression: "SET priorityLevel = :level, updatedAt = :now",
        ExpressionAttributeValues: { ":level": i + 1, ":now": now },
      }),
    );
  }

  await writeAudit({
    actorId: sub,
    actorName: profile.displayName ?? "Coordinator",
    action: "SURVEY_VERIFIED",
    entityType: "CommunitySurvey",
    entityId: id,
    details: `${survey.communityName} verified with priority score ${score}`,
  });

  return ok({ surveyId: id, message: `Survey verified. Priority assigned from score ${score}.` });
};
