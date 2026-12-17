import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

/** Shared DynamoDB helpers for the resolver Lambdas. */
export const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

// Table names are injected by amplify/backend.ts (see grant()).
export function table(name: "PICKUP" | "NEED" | "STOCKITEM" | "USERPROFILE"): string {
  const value = process.env[`${name}_TABLE`];
  if (!value) throw new Error(`${name}_TABLE is not set for this function`);
  return value;
}

export type ItemType = "BLANKET" | "JACKET";
export type Role = "POINT" | "SHELTER" | "VOLUNTEER";

export interface PickupItem {
  id: string;
  pointId: string;
  needId: string;
  itemType: ItemType;
  quantity: number;
  status: "OPEN" | "CLAIMED" | "DELIVERED";
  claimedBy?: string;
  needChanged?: boolean;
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
}

export interface ActionResult {
  ok: boolean;
  code?: string;
  message?: string;
  pickupId?: string;
  needId?: string;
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

export async function getRole(sub: string): Promise<Role | undefined> {
  const res = await ddb.send(new GetCommand({ TableName: table("USERPROFILE"), Key: { id: sub } }));
  return res.Item?.role as Role | undefined;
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
