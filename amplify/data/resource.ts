import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { claimPickup } from "../functions/claimPickup/resource";
import { releasePickup } from "../functions/releasePickup/resource";
import { markDelivered } from "../functions/markDelivered/resource";
import { saveNeed } from "../functions/saveNeed/resource";
import { adjustStock } from "../functions/adjustStock/resource";
import { recordDonation } from "../functions/recordDonation/resource";
import { submitSurvey } from "../functions/submitSurvey/resource";
import { reviewSurvey } from "../functions/reviewSurvey/resource";
import { allocateSurvey } from "../functions/allocateSurvey/resource";

/**
 * Field-level rule for `owner`: the owner can't hand the record to someone
 * else (Amplify otherwise allows reassigning it). Other signed-in users can
 * still read the field.
 */
const lockedOwner = () =>
  a.string().authorization((allow) => [allow.owner().to(["read", "delete"]), allow.authenticated().to(["read"])]);

const schema = a.schema({
  Role: a.enum(["POINT", "SHELTER", "VOLUNTEER", "DONOR", "COORDINATOR"]),
  ItemType: a.enum([
    "BLANKET",
    "JACKET",
    "WHEAT",
    "RICE",
    "FRUITS",
    "NOTEBOOKS",
    "SANITARY",
    "MEDICINES",
    "CLOTHES",
  ]),
  NeedStatus: a.enum(["OPEN", "FILLED", "CANCELLED"]),
  PickupStatus: a.enum(["OPEN", "CLAIMED", "DELIVERED"]),
  DonationType: a.enum(["MONETARY", "PHYSICAL"]),
  DonationCategory: a.enum(["FOOD_ESSENTIALS", "WINTER_CLOTHING", "EDUCATION", "HYGIENE", "HEALTHCARE"]),
  SurveyStatus: a.enum(["PENDING", "VERIFIED", "REJECTED"]),
  SurveyDecision: a.enum(["APPROVE", "REJECT"]),

  /**
   * Returned by every custom mutation. Also the payload of `onBoardChange`,
   * so every open board learns that something changed and refetches.
   */
  ActionResult: a.customType({
    ok: a.boolean().required(),
    code: a.string(),
    message: a.string(),
    pickupId: a.id(),
    needId: a.id(),
    surveyId: a.id(),
  }),

  BudgetInput: a.customType({
    category: a.ref("DonationCategory").required(),
    priority: a.integer().required(),
    budgetAmount: a.float().required(),
  }),

  /**
   * One profile per user. The id is the user's Cognito sub, so a second
   * create for the same user fails. Owners can create and read but not
   * update, so the role is locked once picked.
   */
  UserProfile: a
    .model({
      role: a.ref("Role").required(),
      displayName: a.string().required(),
      owner: a.string().authorization((allow) => [allow.owner().to(["read"])]),
    })
    .authorization((allow) => [allow.owner().to(["create", "read"])]),

  Point: a
    .model({
      name: a.string().required(),
      locationText: a.string(),
      latitude: a.float(),
      longitude: a.float(),
      owner: lockedOwner(),
    })
    .authorization((allow) => [
      // Only the collection point that created it can edit it.
      allow.owner(),
      // Everyone logged in can read points to show "from where".
      allow.authenticated().to(["read"]),
    ]),

  /** One row per item type held at a point / shelter inventory. */
  StockItem: a
    .model({
      pointId: a.id().required(),
      itemType: a.ref("ItemType").required(),
      count: a.integer().required(),
      description: a.string(),
      condition: a.string(),
      expiryDate: a.string(),
      targetBeneficiary: a.string(),
      reserved: a.integer(),
      distributed: a.integer(),
      owner: lockedOwner(),
    })
    .secondaryIndexes((index) => [
      index("pointId").name("byPoint"),
      index("itemType").name("byItemType"),
    ])
    .authorization((allow) => [
      // Owner adds and removes rows directly. Count changes go through
      // adjustStock (atomic, and it re-matches pickups when stock drops).
      allow.owner().to(["create", "read", "delete"]),
      allow.authenticated().to(["read"]),
    ]),

  /** Needs are written only through saveNeed / cancelNeed so matching always runs. */
  Need: a
    .model({
      shelterId: a.string().required(),
      shelterName: a.string().required(),
      itemType: a.ref("ItemType").required(),
      quantity: a.integer().required(),
      status: a.ref("NeedStatus").required(),
    })
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  Pickup: a
    .model({
      pointId: a.id().required(),
      needId: a.id().required(),
      itemType: a.ref("ItemType").required(),
      quantity: a.integer().required(),
      status: a.ref("PickupStatus").required(),
      claimedBy: a.string(),
      needChanged: a.boolean(),
      surveyId: a.id(),
      substituteFor: a.ref("ItemType"),
      verificationCode: a.string(),
      recipientName: a.string(),
      deliveredAt: a.string(),
    })
    .secondaryIndexes((index) => [
      index("needId").name("byNeed"),
      index("pointId").name("byPoint"),
      index("surveyId").name("bySurvey"),
    ])
    // Read-only for clients. Every write goes through a Lambda,
    // which is what makes the conditional claim safe.
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  /** Monetary or physical contribution by a donor. Read-only for clients; written via recordDonation. */
  Donation: a
    .model({
      donorId: a.string().required(),
      donorName: a.string().required(),
      donationType: a.ref("DonationType").required(),
      amount: a.float(),
      category: a.ref("DonationCategory"),
      itemType: a.ref("ItemType"),
      quantity: a.integer(),
      pointId: a.id(),
      note: a.string(),
      utilizedAmount: a.float(),
    })
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  /** Optional category-level budget preferences for a donor. */
  DonorBudget: a
    .model({
      donorId: a.string().required(),
      donorName: a.string().required(),
      category: a.ref("DonationCategory").required(),
      priority: a.integer().required(),
      budgetAmount: a.float().required(),
    })
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  /** Ground-level community survey submitted by a verified volunteer. */
  CommunitySurvey: a
    .model({
      communityName: a.string().required(),
      locationText: a.string().required(),
      latitude: a.float(),
      longitude: a.float(),
      households: a.integer().required(),
      children: a.integer(),
      elderly: a.integer(),
      women: a.integer(),
      livingConditions: a.string(),
      foodNeed: a.boolean(),
      educationNeed: a.boolean(),
      healthcareNeed: a.boolean(),
      hygieneNeed: a.boolean(),
      needItemType: a.ref("ItemType").required(),
      needQuantity: a.integer().required(),
      notes: a.string(),
      submittedBy: a.string().required(),
      submittedByName: a.string().required(),
      status: a.ref("SurveyStatus").required(),
      priorityScore: a.integer(),
      priorityLevel: a.integer(),
      reviewedBy: a.string(),
      reviewedAt: a.string(),
      reviewNote: a.string(),
    })
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  /** Audit log of important volunteer / coordinator / inventory actions. */
  AuditLog: a
    .model({
      actorId: a.string().required(),
      actorName: a.string().required(),
      action: a.string().required(),
      entityType: a.string().required(),
      entityId: a.string(),
      details: a.string(),
      timestamp: a.string().required(),
    })
    .authorization((allow) => [allow.authenticated().to(["read"])]),

  claimPickup: a
    .mutation()
    .arguments({ pickupId: a.id().required() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(claimPickup)),

  releasePickup: a
    .mutation()
    .arguments({ pickupId: a.id().required() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(releasePickup)),

  markDelivered: a
    .mutation()
    .arguments({ pickupId: a.id().required(), recipientName: a.string() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(markDelivered)),

  saveNeed: a
    .mutation()
    .arguments({
      id: a.id(),
      itemType: a.ref("ItemType").required(),
      quantity: a.integer().required(),
      shelterName: a.string().required(),
    })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(saveNeed)),

  cancelNeed: a
    .mutation()
    .arguments({ id: a.id().required() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(saveNeed)),

  adjustStock: a
    .mutation()
    .arguments({ stockItemId: a.id().required(), delta: a.integer().required() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(adjustStock)),

  recordDonation: a
    .mutation()
    .arguments({
      donorName: a.string().required(),
      donationType: a.ref("DonationType").required(),
      amount: a.float(),
      category: a.ref("DonationCategory"),
      itemType: a.ref("ItemType"),
      quantity: a.integer(),
      pointId: a.id(),
      note: a.string(),
      budgets: a.ref("BudgetInput").array(),
    })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(recordDonation)),

  submitSurvey: a
    .mutation()
    .arguments({
      communityName: a.string().required(),
      locationText: a.string().required(),
      latitude: a.float(),
      longitude: a.float(),
      households: a.integer().required(),
      children: a.integer(),
      elderly: a.integer(),
      women: a.integer(),
      livingConditions: a.string(),
      foodNeed: a.boolean(),
      educationNeed: a.boolean(),
      healthcareNeed: a.boolean(),
      hygieneNeed: a.boolean(),
      needItemType: a.ref("ItemType").required(),
      needQuantity: a.integer().required(),
      notes: a.string(),
    })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(submitSurvey)),

  reviewSurvey: a
    .mutation()
    .arguments({
      id: a.id().required(),
      decision: a.ref("SurveyDecision").required(),
      reviewNote: a.string(),
    })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(reviewSurvey)),

  allocateSurvey: a
    .mutation()
    .arguments({ surveyId: a.id().required() })
    .returns(a.ref("ActionResult"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(allocateSurvey)),

  /**
   * Live board. The Lambdas write to DynamoDB directly, which does NOT fire
   * the model subscriptions (onCreate/onUpdate). This fires whenever any of
   * these mutations returns, and clients refetch their lists.
   */
  onBoardChange: a
    .subscription()
    .for([
      a.ref("claimPickup"),
      a.ref("releasePickup"),
      a.ref("markDelivered"),
      a.ref("saveNeed"),
      a.ref("cancelNeed"),
      a.ref("adjustStock"),
      a.ref("recordDonation"),
      a.ref("submitSurvey"),
      a.ref("reviewSurvey"),
      a.ref("allocateSurvey"),
    ])
    .handler(a.handler.custom({ entry: "./onBoardChange.js" }))
    .authorization((allow) => [allow.authenticated()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
