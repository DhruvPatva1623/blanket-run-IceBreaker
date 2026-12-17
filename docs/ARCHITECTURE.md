# Blanket Run: Backend architecture

## 1. Overview

```mermaid
flowchart LR
  subgraph Browser
    UI[React + Vite + Tailwind]
  end
  UI -- sign in --> COG[Amazon Cognito<br/>email + password]
  UI -- GraphQL queries,<br/>custom mutations,<br/>onBoardChange subscription --> API[AWS AppSync<br/>Amplify Data]
  API -- model CRUD<br/>(owner rules) --> DDB[(Amazon DynamoDB)]
  API -- custom mutations --> L1[claimPickup]
  API --> L2[releasePickup]
  API --> L3[markDelivered]
  API --> L4[saveNeed / cancelNeed<br/>+ matchNeeds]
  API --> L5[adjustStock<br/>+ matchNeeds]
  L1 & L2 & L3 & L4 & L5 -- conditional writes,<br/>transactions --> DDB
```

All of it is defined in TypeScript under `amplify/` and deployed by Amplify Gen 2
(`npx ampx sandbox` for development, Amplify Hosting for production).

| Path | What it is |
| --- | --- |
| `amplify/auth/resource.ts` | Cognito user pool, email + password |
| `amplify/data/resource.ts` | Data models, auth rules, custom mutations, live subscription |
| `amplify/data/onBoardChange.js` | Pass-through subscription resolver |
| `amplify/backend.ts` | Wires everything up and grants each Lambda only the tables it needs |
| `amplify/functions/shared/db.ts` | DynamoDB client, types, role lookup, result helpers |
| `amplify/functions/shared/matchNeeds.ts` | Matching logic (PRD section 8) |
| `amplify/functions/*/handler.ts` | One Lambda per action |

## 2. Data model (DynamoDB, one table per model)

| Model | Fields | Indexes | Who can write |
| --- | --- | --- | --- |
| **UserProfile** | `id` (= Cognito sub), `role` POINT/SHELTER/VOLUNTEER, `displayName`, `owner` | — | Owner creates once. No update, so the role is locked. |
| **Point** | `id`, `name`, `locationText`, `latitude?`, `longitude?`, `owner` | — | Owner (create/update/delete) |
| **StockItem** | `id`, `pointId`, `itemType` BLANKET/JACKET, `count`, `owner` | `byPoint`, `byItemType` | Owner creates and deletes rows. `count` changes only through `adjustStock`. |
| **Need** | `id`, `shelterId` (= sub), `shelterName`, `itemType`, `quantity`, `status` OPEN/FILLED/CANCELLED | — | Only through `saveNeed` / `cancelNeed` |
| **Pickup** | `id`, `pointId`, `needId`, `itemType`, `quantity`, `status` OPEN/CLAIMED/DELIVERED, `claimedBy?`, `needChanged?` | `byNeed`, `byPoint` | Only through Lambdas. Clients can read only. |

All signed-in users can read every model except UserProfile, which only its owner can read.
That covers "only logged-in users can see data" and "users edit only their own points or needs".

```mermaid
erDiagram
  UserProfile ||--o{ Point : owns
  Point ||--o{ StockItem : holds
  UserProfile ||--o{ Need : "posts (shelterId)"
  Need ||--o{ Pickup : "is covered by"
  Point ||--o{ Pickup : "is picked up from"
  UserProfile ||--o{ Pickup : "claims (claimedBy)"
```

## 3. Custom mutations

Every one returns `ActionResult { ok, code, message, pickupId, needId }`. Expected
failures come back as `ok: false` with a code, not as a GraphQL error, so the UI can
show `message` directly.

| Mutation | Role | What it does | Error codes |
| --- | --- | --- | --- |
| `claimPickup(pickupId)` | Volunteer | One conditional `UpdateItem`: `status = OPEN` becomes CLAIMED by the caller | `ALREADY_TAKEN`, `FORBIDDEN` |
| `releasePickup(pickupId)` | Claim holder | CLAIMED by the caller goes back to OPEN | `NOT_YOURS` |
| `markDelivered(pickupId)` | Claim holder | One transaction: pickup becomes DELIVERED and point stock drops by the quantity (only if enough is left). Then the need becomes FILLED once all its pickups are delivered. | `NOT_YOURS`, `STOCK_SHORT` |
| `saveNeed(id?, itemType, quantity, shelterName)` | Shelter (owner) | Create: write the need and run matching. Edit: see section 4. | `BAD_INPUT`, `NOT_OPEN`, `FORBIDDEN` |
| `cancelNeed(id)` | Shelter (owner) | Need becomes CANCELLED, OPEN pickups are removed, claimed ones get `needChanged` | `NOT_OPEN`, `FORBIDDEN` |
| `adjustStock(stockItemId, delta)` | Point (owner) | Atomic `count = count + delta`, never below 0. If OPEN pickups now promise more than is left, they are withdrawn and their needs re-matched. | `BAD_INPUT`, `FORBIDDEN` |

## 4. How the hard parts work

**Double claims.** `claimPickup` never reads and then writes. It sends one `UpdateItem`
with `ConditionExpression: status = OPEN`. DynamoDB checks the condition and writes in
one atomic step, so exactly one volunteer wins and the other gets `ALREADY_TAKEN`.
`releasePickup`, `markDelivered` and every status change use the same pattern.

**Matching (`matchNeeds`).** For a need of N items of one type:
1. Load the StockItems of that type (`byItemType`).
2. For each point, compute *available* = count minus the quantities of its OPEN and
   CLAIMED pickups. This stops two needs from being promised the same blankets.
3. If one point has at least N available, create one pickup from the point with the
   most stock. Otherwise split the need across points, largest first.
4. If total stock is short, create what's possible. The rest stays unmatched.

**Need changes.** When a shelter edits the quantity or cancels:
- OPEN pickups are deleted, with a condition that they are still OPEN. If a volunteer
  claimed one at that moment, the delete fails and the pickup is treated as claimed.
- CLAIMED pickups get `needChanged = true`, which shows the yellow warning. If the new
  total is smaller than what is already claimed, their quantity is reduced.
- Any amount still needed is matched again.

**Stock drops below an open pickup.** `adjustStock` withdraws OPEN pickups from that
point until promises fit the new count, then re-matches those needs elsewhere. CLAIMED
pickups are left alone. If the stock really is gone, delivery fails with `STOCK_SHORT`
and the volunteer can release the pickup.

**Live board.** The Lambdas write to DynamoDB directly, and those writes do **not**
trigger AppSync's model subscriptions (`onCreate`/`onUpdate`). Instead, the custom
subscription `onBoardChange` fires whenever any custom mutation returns. Clients:
- subscribe to `onBoardChange` and refetch their lists when it fires;
- also subscribe to `Point` and `StockItem` model events, because those rows are
  created and deleted directly by the owner.

## 5. Database and ORM: why not Drizzle or Prisma

Drizzle and Prisma are ORMs for **SQL** databases (Postgres, MySQL, SQLite, and for
Prisma also MongoDB). Neither supports DynamoDB, and the PRD fixes the stack as
Amplify + AppSync + Lambda + DynamoDB ("do not swap services").

In this stack, **Amplify Data's `a.model()` schema plays the ORM role**. From one
TypeScript file it creates:
- the DynamoDB tables and indexes;
- the GraphQL API and its resolvers;
- auth rules;
- live subscriptions;
- a fully typed client (`generateClient<Schema>()`).

Inside the Lambdas we use the AWS SDK's `DynamoDBDocumentClient` directly, because the
key feature (conditional writes and transactions) is a DynamoDB primitive that an ORM
would hide.

**Recommendation: stay on Amplify Data + DynamoDB.** Adding Drizzle or Prisma would mean
replacing DynamoDB with a relational database (for example Aurora Serverless or RDS
Postgres), plus a VPC, connection pooling and migrations. It would also drop the
built-in live subscriptions, all for a hackathon demo.

If the team later moves to Postgres anyway (for example for reporting), choose
**Drizzle**:
- it's a small, pure-TypeScript bundle, which suits Lambda cold starts;
- it gives SQL-level control over `UPDATE ... WHERE status = 'OPEN'` for the claim;
- it works with RDS Data API and serverless drivers.

Prisma's query engine is heavier in Lambda, and its main strengths (Studio, migrations
workflow) matter less here.

## 6. Known limits (acceptable for the demo)

- **Matching race (accepted).** Two needs saved at the same instant can both see the
  same stock as available. A `reserved` counter on StockItem would close this, but
  every pickup path (delete, release, shrink, deliver, withdraw) would then have to
  give reserved stock back correctly, which is a bigger bug surface than the race it
  fixes at demo scale. If it ever matters, add `reserved` and reserve with a
  conditional `UpdateItem` in `matchNeeds`.
- **Ownership transfer (fixed).** The `owner` field on Point, StockItem and UserProfile
  has a field-level rule, so an owner can't hand a record to someone else.
- **Release after cancel (fixed).** Releasing a pickup whose need is no longer OPEN
  deletes it, so it doesn't show up as an open pickup for a dead need.
- **New stock doesn't trigger matching.** Unmatched needs are re-matched only when the
  need is edited (PRD: matching runs "when a Need is created or edited").
- **No seed data yet.** Seed data needs a deployed backend; it will be added with
  credentials.

## Data model additions (expanded features)

| Model | Purpose |
| --- | --- |
| `Donation` / `DonorBudget` | Monetary and physical contributions, plus optional category-level budget priorities. |
| `CommunitySurvey` | Ground-level survey with demographics, needs, verification status and computed priority. |
| `AuditLog` | Record of survey, donation, allocation, claim and delivery actions. |

New custom mutations: `recordDonation`, `submitSurvey`, `reviewSurvey`, `allocateSurvey`.
New roles: `DONOR` and `COORDINATOR` (alongside `POINT`, `SHELTER`, `VOLUNTEER`).

## 7. Verifying without AWS credentials

```bash
npx tsc -p amplify/tsconfig.json --noEmit
npx cdk synth --app "npx tsx amplify/backend.ts" \
  -c amplify-backend-namespace=blanketrun -c amplify-backend-name=local \
  -c amplify-backend-type=sandbox -o .synth -q
```

Both pass. The synth validates the schema and auth rules, and builds all Lambdas.
