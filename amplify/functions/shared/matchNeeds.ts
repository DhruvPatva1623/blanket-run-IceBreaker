import { randomUUID } from "node:crypto";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { amplifyFields, ddb, newVerificationCode, queryIndex, table, type NeedItem, type PickupItem, type StockItem } from "./db";

/**
 * Stock at a point that is not already promised to an OPEN or CLAIMED pickup.
 * Without this, two needs could both be matched to the same 60 blankets.
 */
export async function availableAt(pointId: string, itemType: string, count: number): Promise<number> {
  const pickups = await queryIndex<PickupItem>(table("PICKUP"), "byPoint", "pointId", pointId);
  const promised = pickups
    .filter((p) => p.itemType === itemType && (p.status === "OPEN" || p.status === "CLAIMED"))
    .reduce((sum, p) => sum + p.quantity, 0);
  return count - promised;
}

/**
 * Matching (PRD section 8): create OPEN pickups that cover `quantity` of a need.
 *  - Prefer the single point with the most available stock.
 *  - If no single point has enough, split across points (largest first)
 *    so the pickups add up to the need.
 *  - If total stock is short, create what we can; the rest stays unmatched.
 *
 * Demo-scale note: two needs saved in the same instant can both see the same
 * stock as available. Acceptable for the hackathon; see docs/ARCHITECTURE.md.
 */
export async function matchNeed(need: NeedItem, quantity: number): Promise<PickupItem[]> {
  if (quantity <= 0) return [];

  const stock = await queryIndex<StockItem>(table("STOCKITEM"), "byItemType", "itemType", need.itemType);
  const candidates = (
    await Promise.all(
      stock.map(async (s) => ({ pointId: s.pointId, available: await availableAt(s.pointId, s.itemType, s.count) })),
    )
  )
    .filter((c) => c.available > 0)
    .sort((a, b) => b.available - a.available);

  // A point may have several StockItem rows for one type; merge them.
  const byPoint = new Map<string, number>();
  for (const c of candidates) byPoint.set(c.pointId, (byPoint.get(c.pointId) ?? 0) + c.available);
  const points = [...byPoint.entries()].sort((a, b) => b[1] - a[1]);

  const plan: { pointId: string; quantity: number }[] = [];
  const single = points.find(([, available]) => available >= quantity);
  if (single) {
    // Most stock first: the first point with enough is the best one.
    plan.push({ pointId: single[0], quantity });
  } else {
    let left = quantity;
    for (const [pointId, available] of points) {
      if (left <= 0) break;
      const take = Math.min(available, left);
      plan.push({ pointId, quantity: take });
      left -= take;
    }
  }

  const created: PickupItem[] = [];
  for (const step of plan) {
    const pickup: PickupItem = {
      id: randomUUID(),
      pointId: step.pointId,
      needId: need.id,
      itemType: need.itemType,
      quantity: step.quantity,
      status: "OPEN",
      needChanged: false,
      verificationCode: newVerificationCode(),
    };
    await ddb.send(
      new PutCommand({
        TableName: table("PICKUP"),
        Item: { ...pickup, ...amplifyFields("Pickup") },
        ConditionExpression: "attribute_not_exists(id)",
      }),
    );
    created.push(pickup);
  }
  return created;
}
