import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

/** Shared DynamoDB helpers for the resolver Lambdas. */
export const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

type TableKey =
  | "PICKUP"
  | "NEED"
  | "STOCKITEM"
  | "USERPROFILE"
  | "POINT"
  | "DONATION"
  | "DONORBUDGET"
  | "COMMUNITYSURVEY"
  | "AUDITLOG";

// Table names are injected by amplify/backend.ts (see grant()).
export function table(name: TableKey): string {
  const value = process.env[`${name}_TABLE`];
  if (!value) throw new Error(`${name}_TABLE is not set for this function`);
  return value;
}

export type ItemType = "BLANKET" | "JACKET" | "WHEAT" | "RICE" | "FRUITS" | "NOTEBOOKS" | "SANITARY" | "MEDICINES" | "CLOTHES";
export type Role = "POINT" | "SHELTER" | "VOLUNTEER" | "DONOR" | "COORDINATOR";

/** Item substitution groups used when the requested item is out of stock. */
export const SUBSTITUTES: Record<string, ItemType[]> = {
  BLANKET: ["JACKET", "CLOTHES"],
  JACKET: ["BLANKET", "CLOTHES"],
  CLOTHES: ["BLANKET", "JACKET"],
  WHEAT: ["FRUITS", "RICE"],
  RICE: ["WHEAT", "FRUITS"],
  FRUITS: ["WHEAT", "RICE"],
  NOTEBOOKS: [],
  SANITARY: [],
  MEDICINES: [],
};

export interface PickupItem {
  id: string;
  pointId: string;
  needId: string;
  itemType: ItemType;
  quantity: number;
  status: "OPEN" | "CLAIMED" | "DELIVERED";
  claimedBy?: string;
  needChanged?: boolean;
  surveyId?: string;
  substituteFor?: ItemType;
  verificationCode?: string;
  recipientName?: string;
  deliveredAt?: string;
}

export interface NeedItem {
  id: string;
  shelterId: string;
  shelterName: string;
  itemType: ItemType;
  quantity: number;
  status: "OPEN" | "FILLED" | "CANCELLED";
}

export interface StockItem {
  id: string;
  pointId: string;
  itemType: ItemType;
  count: number;
  reserved?: number;
  distributed?: number;
}

export interface SurveyItem {
  id: string;
  communityName: string;
  locationText: string;
  latitude?: number;
  longitude?: number;
  households: number;
  children?: number;
  elderly?: number;
  women?: number;
  livingConditions?: string;
  foodNeed?: boolean;
  educationNeed?: boolean;
  healthcareNeed?: boolean;
  hygieneNeed?: boolean;
  needItemType: ItemType;
  needQuantity: number;
  notes?: string;
  submittedBy: string;
  submittedByName: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  priorityScore?: number;
  priorityLevel?: number;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ActionResult {
  ok: boolean;
  code?: string;
  message?: string;
  pickupId?: string;
  needId?: string;
  surveyId?: string;
}

export const ok = (extra: Partial<ActionResult> = {}): ActionResult => ({ ok: true, ...extra });
export const fail = (code: string, message: string, extra: Partial<ActionResult> = {}): ActionResult => ({
  ok: false,
  code,
  message,
  ...extra,
});

/** Fields Amplify's GraphQL layer expects on every item it reads back. */
export function amplifyFields(typename: string) {
  const now = new Date().toISOString();
  return { __typename: typename, createdAt: now, updatedAt: now };
}

/** The Cognito user id of the caller. All our mutations require a signed-in user. */
export function callerSub(event: { identity?: unknown }): string {
  const sub = (event.identity as { sub?: string } | null | undefined)?.sub;
  if (!sub) throw new Error("Unauthenticated call");
  return sub;
}

export async function getProfile(sub: string): Promise<{ role?: Role; displayName?: string }> {
  if (!process.env.USERPROFILE_TABLE) return {};
  const res = await ddb.send(new GetCommand({ TableName: table("USERPROFILE"), Key: { id: sub } }));
  return {
    role: res.Item?.role as Role | undefined,
    displayName: res.Item?.displayName as string | undefined,
  };
}

export async function getRole(sub: string): Promise<Role | undefined> {
  return (await getProfile(sub)).role;
}

export function isConditionFailure(err: unknown): boolean {
  const name = (err as { name?: string })?.name;
  return name === "ConditionalCheckFailedException" || name === "TransactionCanceledException";
}

/** Query a GSI and return every page. Lists here are small (demo scale). */
export async function queryIndex<T>(
  tableName: string,
  indexName: string,
  key: string,
  value: string,
): Promise<T[]> {
  const items: T[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await ddb.send(
      new QueryCommand({
        TableName: tableName,
        IndexName: indexName,
        KeyConditionExpression: "#k = :v",
        ExpressionAttributeNames: { "#k": key },
        ExpressionAttributeValues: { ":v": value },
        ExclusiveStartKey,
      }),
    );
    items.push(...((res.Items ?? []) as T[]));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
}

/** Best-effort audit log write; never breaks the main action if logging fails. */
export async function writeAudit(entry: {
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}) {
  if (!process.env.AUDITLOG_TABLE) return;
  try {
    await ddb.send(
      new PutCommand({
        TableName: table("AUDITLOG"),
        Item: {
          id: randomUUID(),
          ...entry,
          timestamp: new Date().toISOString(),
          ...amplifyFields("AuditLog"),
        },
      }),
    );
  } catch {
    // Audit logging is best-effort in the demo.
  }
}

/** Six-character human-readable verification code for a pickup. */
export function newVerificationCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}
