import { randomUUID } from "node:crypto";
import { GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { Schema } from "../../data/resource";
import {
  amplifyFields,
  callerSub,
  ddb,
  fail,
  getProfile,
  ok,
  queryIndex,
  table,
  writeAudit,
  type ItemType,
  type StockItem,
} from "../shared/db";

/** Donor submits a monetary or physical contribution (Module 1). */
export const handler: Schema["recordDonation"]["functionHandler"] = async (event) => {
  const sub = callerSub(event);
  const profile = await getProfile(sub);
  if (profile.role !== "DONOR") {
    return fail("FORBIDDEN", "Only donors can record donations.");
  }

  const args = event.arguments;
  const donorName = args.donorName.trim();
  if (!donorName) return fail("BAD_INPUT", "Please enter your name.");

  const now = new Date().toISOString();
  if (args.donationType === "MONETARY") {
    if (!args.amount || args.amount <= 0) return fail("BAD_INPUT", "Amount must be greater than zero.");

    await ddb.send(
      new PutCommand({
        TableName: table("DONATION"),
        Item: {
          id: randomUUID(),
          donorId: sub,
          donorName,
          donationType: "MONETARY",
          amount: args.amount,
          category: args.category ?? undefined,
          note: args.note ?? undefined,
          utilizedAmount: 0,
          ...amplifyFields("Donation"),
        },
      }),
    );

    const budgets = args.budgets ?? [];
    for (const budget of budgets) {
      if (!budget || !budget.category || !budget.budgetAmount || budget.budgetAmount <= 0) continue;
      await ddb.send(
        new PutCommand({
          TableName: table("DONORBUDGET"),
          Item: {
            id: randomUUID(),
            donorId: sub,
            donorName,
            category: budget.category,
            priority: budget.priority ?? 1,
            budgetAmount: budget.budgetAmount,
            ...amplifyFields("DonorBudget"),
          },
        }),
      );
    }

    await writeAudit({
      actorId: sub,
      actorName: profile.displayName ?? donorName,
      action: "DONATION_RECORDED",
      entityType: "Donation",
      details: `Monetary donation of ${args.amount}`,
    });
    return ok({ message: `Thank you! ₹${args.amount} recorded.` });
  }

  // PHYSICAL donation: add the items to the chosen collection point's stock.
  if (!args.itemType || !args.quantity || args.quantity < 1) {
    return fail("BAD_INPUT", "Choose an item and quantity of at least 1.");
  }
  if (!args.pointId) return fail("BAD_INPUT", "Choose a collection point to receive the items.");

  const point = (await ddb.send(new GetCommand({ TableName: table("POINT"), Key: { id: args.pointId } }))).Item as
    | { id: string; name?: string; owner?: string }
    | undefined;
  if (!point) return fail("NOT_FOUND", "Collection point not found.");

  await ddb.send(
    new PutCommand({
      TableName: table("DONATION"),
      Item: {
        id: randomUUID(),
        donorId: sub,
        donorName,
        donationType: "PHYSICAL",
        itemType: args.itemType,
        quantity: args.quantity,
        pointId: args.pointId,
        note: args.note ?? undefined,
        utilizedAmount: 0,
        ...amplifyFields("Donation"),
      },
    }),
  );

  const existing = (await queryIndex<StockItem & { owner?: string }>(
    table("STOCKITEM"),
    "byPoint",
    "pointId",
    args.pointId,
  )).find((s) => s.itemType === args.itemType);

  if (existing) {
    await ddb.send(
      new UpdateCommand({
        TableName: table("STOCKITEM"),
        Key: { id: existing.id },
        UpdateExpression: "SET #count = #count + :q, updatedAt = :now",
        ConditionExpression: "attribute_exists(id)",
        ExpressionAttributeNames: { "#count": "count" },
        ExpressionAttributeValues: { ":q": args.quantity, ":now": now },
      }),
    );
  } else {
    await ddb.send(
      new PutCommand({
        TableName: table("STOCKITEM"),
        Item: {
          id: randomUUID(),
          pointId: args.pointId,
          itemType: args.itemType as ItemType,
          count: args.quantity,
          reserved: 0,
          distributed: 0,
          owner: point.owner,
          ...amplifyFields("StockItem"),
        },
      }),
    );
  }

  await writeAudit({
    actorId: sub,
    actorName: profile.displayName ?? donorName,
    action: "DONATION_RECORDED",
    entityType: "Donation",
    entityId: args.pointId,
    details: `Physical donation: ${args.quantity} ${args.itemType}`,
  });
  return ok({ message: `Thank you! ${args.quantity} ${args.itemType.toLowerCase()} added to ${point.name ?? "the point"}.` });
};
