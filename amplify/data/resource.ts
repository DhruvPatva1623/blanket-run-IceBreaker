import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { claimPickup } from "../functions/claimPickup/resource";
import { releasePickup } from "../functions/releasePickup/resource";
import { markDelivered } from "../functions/markDelivered/resource";
import { saveNeed } from "../functions/saveNeed/resource";
import { adjustStock } from "../functions/adjustStock/resource";

/**
 * Field-level rule for `owner`: the owner can't hand the record to someone
 * else (Amplify otherwise allows reassigning it). Other signed-in users can
 * still read the field.
 */
const lockedOwner = () =>
  a.string().authorization((allow) => [allow.owner().to(["read", "delete"]), allow.authenticated().to(["read"])]);

const schema = a.schema({
  Role: a.enum(["POINT", "SHELTER", "VOLUNTEER"]),
  ItemType: a.enum(["BLANKET", "JACKET"]),
  NeedStatus: a.enum(["OPEN", "FILLED", "CANCELLED"]),
  PickupStatus: a.enum(["OPEN", "CLAIMED", "DELIVERED"]),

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

  /** One row per item type held at a point. */
  StockItem: a
    .model({
      pointId: a.id().required(),
      itemType: a.ref("ItemType").required(),
      count: a.integer().required(),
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
    })
    .secondaryIndexes((index) => [index("needId").name("byNeed"), index("pointId").name("byPoint")])
    // Read-only for clients. Every write goes through a Lambda,
    // which is what makes the conditional claim safe.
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
    .arguments({ pickupId: a.id().required() })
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
    ])
    .handler(a.handler.custom({ entry: "./onBoardChange.js" }))
    .authorization((allow) => [allow.authenticated()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
