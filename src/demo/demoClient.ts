/**
 * Temporary local backend for previewing the current features without AWS.
 *
 * It mirrors the real data model and the important business rules (matching,
 * conditional claim, need-change warning, delivery, release, stock adjust) on
 * top of localStorage. Changes are broadcast to other tabs with
 * BroadcastChannel, so the live board can still be demonstrated.
 *
 * This file is only used when __DEMO_MODE__ is true (no amplify_outputs.json
 * or `vite --mode demo`). The real app uses AppSync, Cognito and Lambda.
 */

type Role = "POINT" | "SHELTER" | "VOLUNTEER";
type ItemType = "BLANKET" | "JACKET";
type NeedStatus = "OPEN" | "FILLED" | "CANCELLED";
type PickupStatus = "OPEN" | "CLAIMED" | "DELIVERED";

type Timestamps = { createdAt: string; updatedAt: string };

type ProfileRow = Timestamps & {
  id: string;
  role: Role;
  displayName: string;
  owner: string;
};

type PointRow = Timestamps & {
  id: string;
  name: string;
  locationText: string | null;
  latitude: number | null;
  longitude: number | null;
  owner: string;
};

type StockRow = Timestamps & {
  id: string;
  pointId: string;
  itemType: ItemType;
  count: number;
  owner: string;
};

type NeedRow = Timestamps & {
  id: string;
  shelterId: string;
  shelterName: string;
  itemType: ItemType;
  quantity: number;
  status: NeedStatus;
};

type PickupRow = Timestamps & {
  id: string;
  pointId: string;
  needId: string;
  itemType: ItemType;
  quantity: number;
  status: PickupStatus;
  claimedBy: string | null;
  needChanged: boolean;
};

type Store = {
  version: number;
  profiles: ProfileRow[];
  points: PointRow[];
  stock: StockRow[];
  needs: NeedRow[];
  pickups: PickupRow[];
};

type ActionResult = {
  ok: boolean;
  code?: string;
  message?: string;
  pickupId?: string;
  needId?: string;
};

type Handlers = {
  next: (value: unknown) => void;
  error?: (err: unknown) => void;
};

const STORAGE_KEY = "blanket-run-demo-v1";
const CHANNEL_NAME = "blanket-run-demo";
const STORE_VERSION = 1;

export const DEMO_ACCOUNTS: { role: Role; userId: string; name: string; label: string; blurb: string }[] = [
  {
    role: "POINT",
    userId: "demo-point-1",
    name: "Hope Collection Point",
    label: "Collection point",
    blurb: "I hold donated blankets and jackets.",
  },
  {
    role: "SHELTER",
    userId: "demo-shelter-1",
    name: "Sunrise Shelter",
    label: "Shelter",
    blurb: "I need items for the people I serve.",
  },
  {
    role: "VOLUNTEER",
    userId: "demo-volunteer-1",
    name: "Aarav (Volunteer)",
    label: "Volunteer",
    blurb: "I move items from points to shelters.",
  },
];

let currentUser = "";
let channel: BroadcastChannel | null = null;
let storageListenerAdded = false;
const listeners = new Set<Handlers>();

export function setDemoUser(userId: string) {
  currentUser = userId;
}

function now() {
  return new Date().toISOString();
}

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function seedStore(): Store {
  const createdAt = "2026-12-17T09:00:00.000Z";
  const row = <T extends object>(value: T): T & Timestamps => ({ ...value, createdAt, updatedAt: createdAt });

  return {
    version: STORE_VERSION,
    profiles: [
      row({ id: "demo-point-1", role: "POINT" as Role, displayName: "Hope Collection Point", owner: "demo-point-1" }),
      row({ id: "demo-shelter-1", role: "SHELTER" as Role, displayName: "Sunrise Shelter", owner: "demo-shelter-1" }),
      row({ id: "demo-volunteer-1", role: "VOLUNTEER" as Role, displayName: "Aarav (Volunteer)", owner: "demo-volunteer-1" }),
    ],
    points: [
      row({
        id: "seed-point-1",
        name: "Hope Collection Point",
        locationText: "Community Hall, Vatva",
        latitude: 22.973,
        longitude: 72.601,
        owner: "demo-point-1",
      }),
      row({
        id: "seed-point-2",
        name: "Riverside Depot",
        locationText: "Riverfront Road, Ranip",
        latitude: null,
        longitude: null,
        owner: "demo-point-2",
      }),
    ],
    stock: [
      row({ id: "seed-stock-1", pointId: "seed-point-1", itemType: "BLANKET" as ItemType, count: 60, owner: "demo-point-1" }),
      row({ id: "seed-stock-2", pointId: "seed-point-1", itemType: "JACKET" as ItemType, count: 5, owner: "demo-point-1" }),
      row({ id: "seed-stock-3", pointId: "seed-point-2", itemType: "BLANKET" as ItemType, count: 25, owner: "demo-point-2" }),
      row({ id: "seed-stock-4", pointId: "seed-point-2", itemType: "JACKET" as ItemType, count: 20, owner: "demo-point-2" }),
    ],
    needs: [
      row({
        id: "seed-need-1",
        shelterId: "demo-shelter-1",
        shelterName: "Sunrise Shelter",
        itemType: "BLANKET" as ItemType,
        quantity: 50,
        status: "OPEN" as NeedStatus,
      }),
      row({
        id: "seed-need-2",
        shelterId: "demo-shelter-1",
        shelterName: "Sunrise Shelter",
        itemType: "JACKET" as ItemType,
        quantity: 22,
        status: "OPEN" as NeedStatus,
      }),
      row({
        id: "seed-need-3",
        shelterId: "demo-shelter-1",
        shelterName: "Sunrise Shelter",
        itemType: "BLANKET" as ItemType,
        quantity: 8,
        status: "OPEN" as NeedStatus,
      }),
      row({
        id: "seed-need-4",
        shelterId: "demo-shelter-1",
        shelterName: "Sunrise Shelter",
        itemType: "JACKET" as ItemType,
        quantity: 5,
        status: "FILLED" as NeedStatus,
      }),
    ],
    pickups: [
      row({
        id: "seed-pickup-1",
        pointId: "seed-point-1",
        needId: "seed-need-1",
        itemType: "BLANKET" as ItemType,
        quantity: 50,
        status: "OPEN" as PickupStatus,
        claimedBy: null,
        needChanged: false,
      }),
      row({
        id: "seed-pickup-2",
        pointId: "seed-point-2",
        needId: "seed-need-2",
        itemType: "JACKET" as ItemType,
        quantity: 20,
        status: "OPEN" as PickupStatus,
        claimedBy: null,
        needChanged: false,
      }),
      row({
        id: "seed-pickup-3",
        pointId: "seed-point-1",
        needId: "seed-need-2",
        itemType: "JACKET" as ItemType,
        quantity: 2,
        status: "OPEN" as PickupStatus,
        claimedBy: null,
        needChanged: false,
      }),
      row({
        id: "seed-pickup-4",
        pointId: "seed-point-1",
        needId: "seed-need-3",
        itemType: "BLANKET" as ItemType,
        quantity: 8,
        status: "CLAIMED" as PickupStatus,
        claimedBy: "demo-volunteer-1",
        needChanged: true,
      }),
      row({
        id: "seed-pickup-5",
        pointId: "seed-point-1",
        needId: "seed-need-4",
        itemType: "JACKET" as ItemType,
        quantity: 5,
        status: "DELIVERED" as PickupStatus,
        claimedBy: "demo-volunteer-1",
        needChanged: false,
      }),
    ],
  };
}

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (parsed.version === STORE_VERSION) return parsed;
    }
  } catch {
    // Fall through and reseed on corrupt or unavailable storage.
  }
  const fresh = seedStore();
  saveStore(fresh);
  return fresh;
}

function saveStore(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota/private-mode failures; the in-memory flow still works.
  }
}

function localNotify() {
  for (const handler of [...listeners]) {
    try {
      handler.next({});
    } catch (err) {
      handler.error?.(err);
    }
  }
}

function ensureChannel() {
  if (channel || storageListenerAdded || typeof window === "undefined") return;
  if (typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = () => localNotify();
  } else {
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) localNotify();
    });
    storageListenerAdded = true;
  }
}

function emitChange() {
  ensureChannel();
  localNotify();
  channel?.postMessage({ changed: true });
}

function subscribe(handlers: Handlers) {
  ensureChannel();
  listeners.add(handlers);
  return {
    unsubscribe: () => {
      listeners.delete(handlers);
    },
  };
}

function ok(extra: Partial<ActionResult> = {}): ActionResult {
  return { ok: true, ...extra };
}

function fail(code: string, message: string, extra: Partial<ActionResult> = {}): ActionResult {
  return { ok: false, code, message, ...extra };
}

function withStore<T>(fn: (store: Store) => { result: T; changed?: boolean }): T {
  const store = loadStore();
  const { result, changed } = fn(store);
  if (changed) {
    saveStore(store);
    emitChange();
  }
  return result;
}

function roleOf(store: Store, sub: string): Role | undefined {
  return store.profiles.find((profile) => profile.id === sub)?.role;
}

function isMine(owner: string | null | undefined, sub: string) {
  return !!owner && (owner === sub || owner.startsWith(`${sub}::`));
}

function availableAt(store: Store, pointId: string, itemType: ItemType, count: number) {
  const promised = store.pickups
    .filter((p) => p.pointId === pointId && p.itemType === itemType && (p.status === "OPEN" || p.status === "CLAIMED"))
    .reduce((sum, p) => sum + p.quantity, 0);
  return count - promised;
}

/** Demo version of amplify/functions/shared/matchNeeds.ts. */
function matchNeed(store: Store, need: NeedRow, quantity: number): PickupRow[] {
  if (quantity <= 0) return [];

  const stock = store.stock.filter((s) => s.itemType === need.itemType);
  const byPoint = new Map<string, number>();
  for (const s of stock) {
    const available = availableAt(store, s.pointId, s.itemType, s.count);
    if (available > 0) byPoint.set(s.pointId, (byPoint.get(s.pointId) ?? 0) + available);
  }
  const points = [...byPoint.entries()].sort((a, b) => b[1] - a[1]);

  const plan: { pointId: string; quantity: number }[] = [];
  const single = points.find(([, available]) => available >= quantity);
  if (single) {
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

  const createdAt = now();
  const created = plan.map<PickupRow>((step) => ({
    id: uid(),
    pointId: step.pointId,
    needId: need.id,
    itemType: need.itemType,
    quantity: step.quantity,
    status: "OPEN",
    claimedBy: null,
    needChanged: false,
    createdAt,
    updatedAt: createdAt,
  }));
  store.pickups.push(...created);
  return created;
}

function createNeed(store: Store, sub: string, args: SaveNeedArgs): ActionResult {
  if (!args.quantity || args.quantity < 1) return fail("BAD_INPUT", "Quantity must be at least 1.");
  const createdAt = now();
  const need: NeedRow = {
    id: uid(),
    shelterId: sub,
    shelterName: args.shelterName.trim(),
    itemType: args.itemType ?? "BLANKET",
    quantity: args.quantity,
    status: "OPEN",
    createdAt,
    updatedAt: createdAt,
  };
  store.needs.push(need);
  const pickups = matchNeed(store, need, need.quantity);
  const matched = pickups.reduce((sum, p) => sum + p.quantity, 0);
  return ok({
    needId: need.id,
    message:
      matched >= need.quantity
        ? "Need posted and matched."
        : `Need posted. ${matched} of ${need.quantity} matched so far.`,
  });
}

function splitPickups(store: Store, needId: string) {
  const claimed: PickupRow[] = [];
  let delivered = 0;
  store.pickups = store.pickups.filter((pickup) => {
    if (pickup.needId !== needId) return true;
    if (pickup.status === "DELIVERED") {
      delivered += pickup.quantity;
      return true;
    }
    if (pickup.status === "CLAIMED") {
      claimed.push(pickup);
      return true;
    }
    return false; // OPEN pickups are dropped.
  });
  return { claimed, delivered };
}

type SaveNeedArgs = { id?: string | null; itemType?: ItemType; quantity?: number; shelterName: string };

function editNeed(store: Store, sub: string, args: SaveNeedArgs): ActionResult {
  const need = store.needs.find((n) => n.id === args.id);
  if (!need) return fail("NOT_FOUND", "Need not found.", { needId: args.id ?? undefined });
  if (need.shelterId !== sub) return fail("FORBIDDEN", "You can only change your own needs.", { needId: need.id });
  if (need.status !== "OPEN") {
    return fail("NOT_OPEN", `This need is already ${need.status.toLowerCase()}.`, { needId: need.id });
  }
  if (!args.quantity || args.quantity < 1) return fail("BAD_INPUT", "Quantity must be at least 1.", { needId: need.id });
  if (args.itemType && args.itemType !== need.itemType) {
    return fail("BAD_INPUT", "To change the item type, cancel this need and post a new one.", { needId: need.id });
  }

  const oldQty = need.quantity;
  const newQty = args.quantity;
  need.quantity = newQty;
  need.shelterName = args.shelterName.trim();
  need.updatedAt = now();
  if (newQty === oldQty) return ok({ needId: need.id, message: "Need saved." });

  const { claimed, delivered } = splitPickups(store, need.id);
  let budget = newQty - delivered;
  for (const pickup of claimed) {
    const keep = Math.max(0, Math.min(pickup.quantity, budget));
    budget -= keep;
    pickup.needChanged = true;
    pickup.quantity = keep;
    pickup.updatedAt = now();
  }
  if (budget > 0) matchNeed(store, need, budget);
  return ok({ needId: need.id, message: "Need updated. Volunteers on the way have been warned." });
}

function cancelNeed(store: Store, sub: string, id: string): ActionResult {
  const need = store.needs.find((n) => n.id === id);
  if (!need) return fail("NOT_FOUND", "Need not found.", { needId: id });
  if (need.shelterId !== sub) return fail("FORBIDDEN", "You can only change your own needs.", { needId: id });
  if (need.status !== "OPEN") return fail("NOT_OPEN", `This need is already ${need.status.toLowerCase()}.`, { needId: id });

  need.status = "CANCELLED";
  need.updatedAt = now();
  const { claimed } = splitPickups(store, need.id);
  for (const pickup of claimed) {
    pickup.needChanged = true;
    pickup.updatedAt = now();
  }
  return ok({ needId: id, message: "Need cancelled." });
}

function withdrawOverPromised(store: Store, pointId: string, itemType: ItemType, count: number) {
  let shortBy = -availableAt(store, pointId, itemType, count);
  if (shortBy <= 0) return;

  const open = store.pickups
    .filter((p) => p.pointId === pointId && p.itemType === itemType && p.status === "OPEN")
    .sort((a, b) => b.quantity - a.quantity);

  for (const pickup of open) {
    if (shortBy <= 0) break;
    store.pickups = store.pickups.filter((p) => p.id !== pickup.id);
    shortBy -= pickup.quantity;
    const need = store.needs.find((n) => n.id === pickup.needId);
    if (need?.status === "OPEN") matchNeed(store, need, pickup.quantity);
  }
}

function modelSubscription() {
  return () => ({ subscribe });
}

function modelList<T>(getRows: (store: Store) => T[]) {
  return async (_options?: { nextToken?: string | null; limit?: number }) => {
    const data = getRows(loadStore()).map((row) => ({ ...row }));
    return { data, nextToken: null as string | null, errors: [] as { message: string }[] };
  };
}

export function resetDemoData() {
  saveStore(seedStore());
  emitChange();
}

export function createDemoClient() {
  return {
    models: {
      UserProfile: {
        get: async ({ id }: { id: string }) => {
          const data = loadStore().profiles.find((profile) => profile.id === id);
          return { data: data ? { ...data } : null, errors: [] as { message: string }[] };
        },
        create: async (input: { id: string; role: Role; displayName: string }) => {
          const store = loadStore();
          if (store.profiles.some((profile) => profile.id === input.id)) {
            return { data: null, errors: [{ message: "Profile already exists." }] };
          }
          const createdAt = now();
          const profile: ProfileRow = {
            id: input.id,
            role: input.role,
            displayName: input.displayName,
            owner: currentUser || input.id,
            createdAt,
            updatedAt: createdAt,
          };
          store.profiles.push(profile);
          saveStore(store);
          emitChange();
          return { data: { ...profile }, errors: [] as { message: string }[] };
        },
      },
      Point: {
        list: modelList((store) => store.points),
        create: async (input: { name: string; locationText?: string | null }) => {
          const store = loadStore();
          const createdAt = now();
          const point: PointRow = {
            id: uid(),
            name: input.name,
            locationText: input.locationText?.trim() || null,
            latitude: null,
            longitude: null,
            owner: currentUser,
            createdAt,
            updatedAt: createdAt,
          };
          store.points.push(point);
          saveStore(store);
          emitChange();
          return { data: { ...point }, errors: [] as { message: string }[] };
        },
        onCreate: modelSubscription,
        onUpdate: modelSubscription,
        onDelete: modelSubscription,
      },
      StockItem: {
        list: modelList((store) => store.stock),
        create: async (input: { pointId: string; itemType: ItemType; count: number }) => {
          const store = loadStore();
          const createdAt = now();
          const row: StockRow = {
            id: uid(),
            pointId: input.pointId,
            itemType: input.itemType,
            count: input.count,
            owner: currentUser,
            createdAt,
            updatedAt: createdAt,
          };
          store.stock.push(row);
          saveStore(store);
          emitChange();
          return { data: { ...row }, errors: [] as { message: string }[] };
        },
        onCreate: modelSubscription,
        onDelete: modelSubscription,
      },
      Need: {
        list: modelList((store) => store.needs),
      },
      Pickup: {
        list: modelList((store) => store.pickups),
      },
    },

    subscriptions: {
      onBoardChange: modelSubscription,
    },

    mutations: {
      claimPickup: async ({ pickupId }: { pickupId: string }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "VOLUNTEER") {
            return {
              result: { data: fail("FORBIDDEN", "Only volunteers can claim pickups.", { pickupId }), errors: [] },
            };
          }
          const pickup = store.pickups.find((p) => p.id === pickupId);
          // The real Lambda is a single conditional DynamoDB UpdateItem.
          if (!pickup || pickup.status !== "OPEN") {
            return {
              result: {
                data: fail("ALREADY_TAKEN", "Another volunteer already took this pickup.", { pickupId }),
                errors: [],
              },
            };
          }
          pickup.status = "CLAIMED";
          pickup.claimedBy = currentUser;
          pickup.needChanged = false;
          pickup.updatedAt = now();
          return { result: { data: ok({ pickupId, message: "Pickup claimed." }), errors: [] }, changed: true };
        }),

      releasePickup: async ({ pickupId }: { pickupId: string }) =>
        withStore((store) => {
          const pickup = store.pickups.find((p) => p.id === pickupId);
          if (!pickup || pickup.status !== "CLAIMED" || pickup.claimedBy !== currentUser) {
            return {
              result: { data: fail("NOT_YOURS", "This pickup is not claimed by you.", { pickupId }), errors: [] },
            };
          }
          pickup.status = "OPEN";
          pickup.claimedBy = null;
          pickup.needChanged = false;
          pickup.updatedAt = now();

          const need = store.needs.find((n) => n.id === pickup.needId);
          if (need?.status !== "OPEN") {
            store.pickups = store.pickups.filter((p) => p.id !== pickupId);
            return {
              result: {
                data: ok({
                  pickupId,
                  needId: pickup.needId,
                  message: "Released. The need was closed, so this pickup was removed.",
                }),
                errors: [],
              },
              changed: true,
            };
          }
          return {
            result: { data: ok({ pickupId, needId: pickup.needId, message: "Pickup released." }), errors: [] },
            changed: true,
          };
        }),

      markDelivered: async ({ pickupId }: { pickupId: string }) =>
        withStore((store) => {
          const pickup = store.pickups.find((p) => p.id === pickupId);
          if (!pickup) {
            return { result: { data: fail("NOT_FOUND", "Pickup not found.", { pickupId }), errors: [] } };
          }
          if (pickup.status !== "CLAIMED" || pickup.claimedBy !== currentUser) {
            return {
              result: { data: fail("NOT_YOURS", "This pickup is not claimed by you.", { pickupId }), errors: [] },
            };
          }
          const stock = store.stock
            .filter((s) => s.pointId === pickup.pointId && s.itemType === pickup.itemType)
            .sort((a, b) => b.count - a.count)[0];
          if (!stock) {
            return {
              result: {
                data: fail("STOCK_SHORT", "The collection point no longer lists this item.", { pickupId }),
                errors: [],
              },
            };
          }
          if (stock.count < pickup.quantity) {
            return {
              result: {
                data: fail("STOCK_SHORT", "The collection point does not have enough stock left.", { pickupId }),
                errors: [],
              },
            };
          }

          const stamp = now();
          stock.count -= pickup.quantity;
          stock.updatedAt = stamp;
          pickup.status = "DELIVERED";
          pickup.updatedAt = stamp;

          const need = store.needs.find((n) => n.id === pickup.needId);
          if (need?.status === "OPEN") {
            const needPickups = store.pickups.filter((p) => p.needId === need.id);
            const allDelivered = needPickups.every((p) => p.status === "DELIVERED");
            const delivered = needPickups.reduce((sum, p) => sum + (p.status === "DELIVERED" ? p.quantity : 0), 0);
            if (allDelivered && delivered >= need.quantity) {
              need.status = "FILLED";
              need.updatedAt = stamp;
            }
          }
          return {
            result: {
              data: ok({ pickupId, needId: pickup.needId, message: "Delivered. Thank you!" }),
              errors: [],
            },
            changed: true,
          };
        }),

      saveNeed: async (args: SaveNeedArgs) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "SHELTER") {
            return {
              result: { data: fail("FORBIDDEN", "Only shelters can post or change needs."), errors: [] },
            };
          }
          const result = args.id ? editNeed(store, currentUser, args) : createNeed(store, currentUser, args);
          return { result: { data: result, errors: [] }, changed: result.ok };
        }),

      cancelNeed: async ({ id }: { id: string }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "SHELTER") {
            return {
              result: { data: fail("FORBIDDEN", "Only shelters can post or change needs."), errors: [] },
            };
          }
          const result = cancelNeed(store, currentUser, id);
          return { result: { data: result, errors: [] }, changed: result.ok };
        }),

      adjustStock: async ({ stockItemId, delta }: { stockItemId: string; delta: number }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "POINT") {
            return {
              result: { data: fail("FORBIDDEN", "Only collection points can change stock."), errors: [] },
            };
          }
          if (!Number.isInteger(delta) || delta === 0) {
            return {
              result: { data: fail("BAD_INPUT", "Change must be a whole number other than 0."), errors: [] },
            };
          }
          const item = store.stock.find((s) => s.id === stockItemId);
          if (!item) {
            return { result: { data: fail("NOT_FOUND", "Item not found."), errors: [] } };
          }
          if (!isMine(item.owner, currentUser)) {
            return {
              result: { data: fail("FORBIDDEN", "You can only change your own stock."), errors: [] },
            };
          }
          if (item.count + delta < 0) {
            return { result: { data: fail("BAD_INPUT", "Stock can't go below zero."), errors: [] } };
          }

          item.count += delta;
          item.updatedAt = now();
          if (delta < 0) withdrawOverPromised(store, item.pointId, item.itemType, item.count);
          return {
            result: { data: ok({ message: `Stock is now ${item.count}.` }), errors: [] },
            changed: true,
          };
        }),
    },
  };
}
