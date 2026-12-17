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

type Role = "POINT" | "SHELTER" | "VOLUNTEER" | "DONOR" | "COORDINATOR";
type ItemType =
  | "BLANKET"
  | "JACKET"
  | "WHEAT"
  | "RICE"
  | "FRUITS"
  | "NOTEBOOKS"
  | "SANITARY"
  | "MEDICINES"
  | "CLOTHES";
type NeedStatus = "OPEN" | "FILLED" | "CANCELLED";
type PickupStatus = "OPEN" | "CLAIMED" | "DELIVERED";
type DonationCategory = "FOOD_ESSENTIALS" | "WINTER_CLOTHING" | "EDUCATION" | "HYGIENE" | "HEALTHCARE";
type SurveyStatus = "PENDING" | "VERIFIED" | "REJECTED";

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
  description?: string | null;
  condition?: string | null;
  expiryDate?: string | null;
  targetBeneficiary?: string | null;
  reserved?: number | null;
  distributed?: number | null;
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
  surveyId?: string | null;
  substituteFor?: ItemType | null;
  verificationCode?: string | null;
  recipientName?: string | null;
  deliveredAt?: string | null;
};

type DonationRow = Timestamps & {
  id: string;
  donorId: string;
  donorName: string;
  donationType: "MONETARY" | "PHYSICAL";
  amount?: number | null;
  category?: DonationCategory | null;
  itemType?: ItemType | null;
  quantity?: number | null;
  pointId?: string | null;
  note?: string | null;
  utilizedAmount?: number | null;
};

type DonorBudgetRow = Timestamps & {
  id: string;
  donorId: string;
  donorName: string;
  category: DonationCategory;
  priority: number;
  budgetAmount: number;
};

type SurveyRow = Timestamps & {
  id: string;
  communityName: string;
  locationText: string;
  latitude?: number | null;
  longitude?: number | null;
  households: number;
  children?: number | null;
  elderly?: number | null;
  women?: number | null;
  livingConditions?: string | null;
  foodNeed?: boolean | null;
  educationNeed?: boolean | null;
  healthcareNeed?: boolean | null;
  hygieneNeed?: boolean | null;
  needItemType: ItemType;
  needQuantity: number;
  notes?: string | null;
  submittedBy: string;
  submittedByName: string;
  status: SurveyStatus;
  priorityScore?: number | null;
  priorityLevel?: number | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
};

type AuditLogRow = Timestamps & {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
  timestamp: string;
};

type Store = {
  version: number;
  profiles: ProfileRow[];
  points: PointRow[];
  stock: StockRow[];
  needs: NeedRow[];
  pickups: PickupRow[];
  donations: DonationRow[];
  donorBudgets: DonorBudgetRow[];
  surveys: SurveyRow[];
  auditLogs: AuditLogRow[];
};

type ActionResult = {
  ok: boolean;
  code?: string;
  message?: string;
  pickupId?: string;
  needId?: string;
  surveyId?: string;
};

type Handlers = {
  next: (value: unknown) => void;
  error?: (err: unknown) => void;
};

const STORAGE_KEY = "blanket-run-demo-v1";
const CHANNEL_NAME = "blanket-run-demo";
const STORE_VERSION = 2;

export const DEMO_ACCOUNTS: { role: Role; userId: string; name: string; label: string; blurb: string }[] = [
  {
    role: "POINT",
    userId: "demo-point-1",
    name: "Hope Collection Point",
    label: "Collection point",
    blurb: "Manage inventory held at a collection point.",
  },
  {
    role: "SHELTER",
    userId: "demo-shelter-1",
    name: "Sunrise Shelter",
    label: "Shelter",
    blurb: "Post, edit and cancel item needs.",
  },
  {
    role: "VOLUNTEER",
    userId: "demo-volunteer-1",
    name: "Aarav (Volunteer)",
    label: "Volunteer",
    blurb: "Survey communities and deliver allocated items.",
  },
  {
    role: "DONOR",
    userId: "demo-donor-1",
    name: "Meera (Donor)",
    label: "Donor",
    blurb: "Contribute money or items and track your impact.",
  },
  {
    role: "COORDINATOR",
    userId: "demo-coordinator-1",
    name: "Priya (Coordinator)",
    label: "Coordinator",
    blurb: "Verify surveys, prioritize communities and allocate stock.",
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
      row({ id: "demo-donor-1", role: "DONOR" as Role, displayName: "Meera (Donor)", owner: "demo-donor-1" }),
      row({ id: "demo-coordinator-1", role: "COORDINATOR" as Role, displayName: "Priya (Coordinator)", owner: "demo-coordinator-1" }),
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
      row({ id: "seed-stock-1", pointId: "seed-point-1", itemType: "BLANKET" as ItemType, count: 60, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-2", pointId: "seed-point-1", itemType: "JACKET" as ItemType, count: 5, reserved: 0, distributed: 5, owner: "demo-point-1" }),
      row({ id: "seed-stock-3", pointId: "seed-point-2", itemType: "BLANKET" as ItemType, count: 25, reserved: 0, distributed: 0, owner: "demo-point-2" }),
      row({ id: "seed-stock-4", pointId: "seed-point-2", itemType: "JACKET" as ItemType, count: 20, reserved: 0, distributed: 0, owner: "demo-point-2" }),
      row({ id: "seed-stock-5", pointId: "seed-point-1", itemType: "WHEAT" as ItemType, count: 5, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-6", pointId: "seed-point-1", itemType: "RICE" as ItemType, count: 30, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-7", pointId: "seed-point-1", itemType: "FRUITS" as ItemType, count: 20, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-8", pointId: "seed-point-1", itemType: "NOTEBOOKS" as ItemType, count: 100, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-9", pointId: "seed-point-1", itemType: "SANITARY" as ItemType, count: 50, reserved: 0, distributed: 0, owner: "demo-point-1" }),
      row({ id: "seed-stock-10", pointId: "seed-point-1", itemType: "MEDICINES" as ItemType, count: 20, reserved: 0, distributed: 0, owner: "demo-point-1" }),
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
        verificationCode: "BRK001",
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
        verificationCode: "BRK002",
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
        verificationCode: "BRK003",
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
        verificationCode: "BRK004",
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
        verificationCode: "BRK005",
        recipientName: "Sunrise Shelter representative",
        deliveredAt: "2026-12-16T15:30:00.000Z",
      }),
    ],
    donations: [
      row({
        id: "seed-donation-1",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        donationType: "MONETARY" as const,
        amount: 100000,
        category: "FOOD_ESSENTIALS" as DonationCategory,
        utilizedAmount: 75000,
        note: "Winter drive contribution",
      }),
      row({
        id: "seed-donation-2",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        donationType: "MONETARY" as const,
        amount: 50000,
        category: "WINTER_CLOTHING" as DonationCategory,
        utilizedAmount: 0,
        note: "Blanket and winter clothing budget",
      }),
      row({
        id: "seed-donation-3",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        donationType: "PHYSICAL" as const,
        itemType: "BLANKET" as ItemType,
        quantity: 10,
        pointId: "seed-point-1",
        utilizedAmount: 0,
        note: "Dropped at Hope Collection Point",
      }),
    ],
    donorBudgets: [
      row({
        id: "seed-budget-1",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        category: "FOOD_ESSENTIALS" as DonationCategory,
        priority: 1,
        budgetAmount: 100000,
      }),
      row({
        id: "seed-budget-2",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        category: "WINTER_CLOTHING" as DonationCategory,
        priority: 2,
        budgetAmount: 50000,
      }),
      row({
        id: "seed-budget-3",
        donorId: "demo-donor-1",
        donorName: "Meera (Donor)",
        category: "EDUCATION" as DonationCategory,
        priority: 3,
        budgetAmount: 25000,
      }),
    ],
    surveys: [
      row({
        id: "seed-survey-1",
        communityName: "Vatva Slum Colony",
        locationText: "Near Vatva railway crossing",
        latitude: 22.97,
        longitude: 72.6,
        households: 120,
        children: 60,
        elderly: 25,
        women: 55,
        livingConditions: "poor drainage, no clean water supply",
        foodNeed: true,
        educationNeed: true,
        healthcareNeed: true,
        hygieneNeed: false,
        needItemType: "WHEAT" as ItemType,
        needQuantity: 10,
        notes: "Families need food essentials; children need notebooks.",
        submittedBy: "demo-volunteer-1",
        submittedByName: "Aarav (Volunteer)",
        status: "VERIFIED" as SurveyStatus,
        priorityScore: 560,
        priorityLevel: 1,
        reviewedBy: "demo-coordinator-1",
        reviewedAt: "2026-12-16T12:00:00.000Z",
        reviewNote: "Verified during field visit.",
      }),
      row({
        id: "seed-survey-2",
        communityName: "Ranip East Basti",
        locationText: "Behind Ranip bus stand",
        latitude: 23.05,
        longitude: 72.58,
        households: 80,
        children: 35,
        elderly: 10,
        women: 40,
        livingConditions: "temporary shelters, shared toilets",
        foodNeed: true,
        educationNeed: false,
        healthcareNeed: false,
        hygieneNeed: true,
        needItemType: "BLANKET" as ItemType,
        needQuantity: 10,
        submittedBy: "demo-volunteer-1",
        submittedByName: "Aarav (Volunteer)",
        status: "VERIFIED" as SurveyStatus,
        priorityScore: 420,
        priorityLevel: 2,
        reviewedBy: "demo-coordinator-1",
        reviewedAt: "2026-12-16T12:05:00.000Z",
      }),
      row({
        id: "seed-survey-3",
        communityName: "Odhav Riverside Settlement",
        locationText: "Near Odhav canal",
        latitude: 23.02,
        longitude: 72.64,
        households: 60,
        children: 20,
        elderly: 8,
        women: 25,
        livingConditions: "unsafe tents near river",
        foodNeed: false,
        educationNeed: false,
        healthcareNeed: true,
        hygieneNeed: false,
        needItemType: "MEDICINES" as ItemType,
        needQuantity: 15,
        notes: "Fever and cold cases reported.",
        submittedBy: "demo-volunteer-1",
        submittedByName: "Aarav (Volunteer)",
        status: "PENDING" as SurveyStatus,
      }),
      row({
        id: "seed-survey-4",
        communityName: "Duplicate entry",
        locationText: "Vatva",
        households: 10,
        children: 0,
        elderly: 0,
        women: 0,
        livingConditions: "",
        foodNeed: false,
        educationNeed: false,
        healthcareNeed: false,
        hygieneNeed: false,
        needItemType: "BLANKET" as ItemType,
        needQuantity: 2,
        submittedBy: "demo-volunteer-1",
        submittedByName: "Aarav (Volunteer)",
        status: "REJECTED" as SurveyStatus,
        reviewedBy: "demo-coordinator-1",
        reviewedAt: "2026-12-16T12:10:00.000Z",
        reviewNote: "Duplicate of an existing survey.",
      }),
    ],
    auditLogs: [
      row({
        id: "seed-audit-1",
        actorId: "demo-donor-1",
        actorName: "Meera (Donor)",
        action: "DONATION_RECORDED",
        entityType: "Donation",
        details: "Monetary donation of 100000",
        timestamp: "2026-12-16T10:00:00.000Z",
      }),
      row({
        id: "seed-audit-2",
        actorId: "demo-volunteer-1",
        actorName: "Aarav (Volunteer)",
        action: "SURVEY_SUBMITTED",
        entityType: "CommunitySurvey",
        entityId: "seed-survey-1",
        details: "Survey for Vatva Slum Colony",
        timestamp: "2026-12-16T11:00:00.000Z",
      }),
      row({
        id: "seed-audit-3",
        actorId: "demo-coordinator-1",
        actorName: "Priya (Coordinator)",
        action: "SURVEY_VERIFIED",
        entityType: "CommunitySurvey",
        entityId: "seed-survey-1",
        details: "Vatva Slum Colony verified with priority score 560",
        timestamp: "2026-12-16T12:00:00.000Z",
      }),
      row({
        id: "seed-audit-4",
        actorId: "demo-volunteer-1",
        actorName: "Aarav (Volunteer)",
        action: "PICKUP_DELIVERED",
        entityType: "Pickup",
        entityId: "seed-pickup-5",
        details: "5 jackets delivered to Sunrise Shelter representative",
        timestamp: "2026-12-16T15:30:00.000Z",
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

const SUBSTITUTES: Record<string, ItemType[]> = {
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

function newVerificationCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

function profileOf(store: Store, sub: string) {
  return store.profiles.find((profile) => profile.id === sub);
}

function addAudit(
  store: Store,
  actorId: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: string,
) {
  const timestamp = now();
  store.auditLogs.push({
    id: uid(),
    actorId,
    actorName: profileOf(store, actorId)?.displayName ?? actorId,
    action,
    entityType,
    entityId: entityId ?? null,
    details: details ?? null,
    timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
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
    verificationCode: newVerificationCode(),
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

function priorityScore(survey: SurveyRow): number {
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

function modelSubscription() {
  return { subscribe };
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
            reserved: 0,
            distributed: 0,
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
      CommunitySurvey: {
        list: modelList((store) => store.surveys),
      },
      Donation: {
        list: modelList((store) => store.donations),
      },
      DonorBudget: {
        list: modelList((store) => store.donorBudgets),
      },
      AuditLog: {
        list: modelList((store) => store.auditLogs),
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
          pickup.verificationCode = pickup.verificationCode || newVerificationCode();
          pickup.updatedAt = now();
          addAudit(store, currentUser, "PICKUP_CLAIMED", "Pickup", pickupId);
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
          addAudit(store, currentUser, "PICKUP_RELEASED", "Pickup", pickupId);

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

      markDelivered: async ({ pickupId, recipientName }: { pickupId: string; recipientName?: string }) =>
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
          stock.distributed = (stock.distributed ?? 0) + pickup.quantity;
          stock.updatedAt = stamp;
          pickup.status = "DELIVERED";
          pickup.deliveredAt = stamp;
          pickup.recipientName = recipientName?.trim() || null;
          pickup.updatedAt = stamp;
          addAudit(
            store,
            currentUser,
            "PICKUP_DELIVERED",
            "Pickup",
            pickupId,
            `${pickup.quantity} ${pickup.itemType.toLowerCase()} delivered${pickup.recipientName ? ` to ${pickup.recipientName}` : ""}`,
          );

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

      recordDonation: async (args: {
        donorName: string;
        donationType: "MONETARY" | "PHYSICAL";
        amount?: number | null;
        category?: DonationCategory | null;
        itemType?: ItemType | null;
        quantity?: number | null;
        pointId?: string | null;
        note?: string | null;
        budgets?: { category: DonationCategory; priority: number; budgetAmount: number }[] | null;
      }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "DONOR") {
            return { result: { data: fail("FORBIDDEN", "Only donors can record donations."), errors: [] } };
          }
          const donorName = args.donorName.trim();
          if (!donorName) {
            return { result: { data: fail("BAD_INPUT", "Please enter your name."), errors: [] } };
          }
          const createdAt = now();

          if (args.donationType === "MONETARY") {
            if (!args.amount || args.amount <= 0) {
              return {
                result: { data: fail("BAD_INPUT", "Amount must be greater than zero."), errors: [] },
              };
            }
            store.donations.push({
              id: uid(),
              donorId: currentUser,
              donorName,
              donationType: "MONETARY",
              amount: args.amount,
              category: args.category ?? null,
              note: args.note?.trim() || null,
              utilizedAmount: 0,
              createdAt,
              updatedAt: createdAt,
            });
            for (const budget of args.budgets ?? []) {
              if (!budget.category || !budget.budgetAmount || budget.budgetAmount <= 0) continue;
              store.donorBudgets.push({
                id: uid(),
                donorId: currentUser,
                donorName,
                category: budget.category,
                priority: budget.priority ?? 1,
                budgetAmount: budget.budgetAmount,
                createdAt,
                updatedAt: createdAt,
              });
            }
            addAudit(store, currentUser, "DONATION_RECORDED", "Donation", undefined, `Monetary donation of ${args.amount}`);
            return {
              result: { data: ok({ message: `Thank you! ₹${args.amount} recorded.` }), errors: [] },
              changed: true,
            };
          }

          if (!args.itemType || !args.quantity || args.quantity < 1) {
            return {
              result: { data: fail("BAD_INPUT", "Choose an item and quantity of at least 1."), errors: [] },
            };
          }
          if (!args.pointId) {
            return {
              result: { data: fail("BAD_INPUT", "Choose a collection point to receive the items."), errors: [] },
            };
          }
          const point = store.points.find((p) => p.id === args.pointId);
          if (!point) return { result: { data: fail("NOT_FOUND", "Collection point not found."), errors: [] } };

          store.donations.push({
            id: uid(),
            donorId: currentUser,
            donorName,
            donationType: "PHYSICAL",
            itemType: args.itemType,
            quantity: args.quantity,
            pointId: args.pointId,
            note: args.note?.trim() || null,
            utilizedAmount: 0,
            createdAt,
            updatedAt: createdAt,
          });

          const existing = store.stock.find(
            (s) => s.pointId === args.pointId && s.itemType === args.itemType,
          );
          if (existing) {
            existing.count += args.quantity;
            existing.updatedAt = createdAt;
          } else {
            store.stock.push({
              id: uid(),
              pointId: args.pointId,
              itemType: args.itemType,
              count: args.quantity,
              reserved: 0,
              distributed: 0,
              owner: point.owner,
              createdAt,
              updatedAt: createdAt,
            });
          }
          addAudit(
            store,
            currentUser,
            "DONATION_RECORDED",
            "Donation",
            args.pointId,
            `Physical donation: ${args.quantity} ${args.itemType}`,
          );
          return {
            result: {
              data: ok({
                message: `Thank you! ${args.quantity} ${args.itemType.toLowerCase()} added to ${point.name}.`,
              }),
              errors: [],
            },
            changed: true,
          };
        }),

      submitSurvey: async (args: {
        communityName: string;
        locationText: string;
        latitude?: number | null;
        longitude?: number | null;
        households: number;
        children?: number | null;
        elderly?: number | null;
        women?: number | null;
        livingConditions?: string | null;
        foodNeed?: boolean | null;
        educationNeed?: boolean | null;
        healthcareNeed?: boolean | null;
        hygieneNeed?: boolean | null;
        needItemType: ItemType;
        needQuantity: number;
        notes?: string | null;
      }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "VOLUNTEER") {
            return {
              result: { data: fail("FORBIDDEN", "Only volunteers can submit community surveys."), errors: [] },
            };
          }
          if (!args.communityName.trim() || !args.locationText.trim()) {
            return {
              result: { data: fail("BAD_INPUT", "Community name and location are required."), errors: [] },
            };
          }
          if (!args.needQuantity || args.needQuantity < 1) {
            return { result: { data: fail("BAD_INPUT", "Needed quantity must be at least 1."), errors: [] } };
          }
          if (!args.households || args.households < 1) {
            return { result: { data: fail("BAD_INPUT", "Household estimate must be at least 1."), errors: [] } };
          }
          const createdAt = now();
          const id = uid();
          store.surveys.push({
            id,
            communityName: args.communityName.trim(),
            locationText: args.locationText.trim(),
            latitude: args.latitude ?? null,
            longitude: args.longitude ?? null,
            households: args.households,
            children: args.children ?? 0,
            elderly: args.elderly ?? 0,
            women: args.women ?? 0,
            livingConditions: args.livingConditions?.trim() || null,
            foodNeed: !!args.foodNeed,
            educationNeed: !!args.educationNeed,
            healthcareNeed: !!args.healthcareNeed,
            hygieneNeed: !!args.hygieneNeed,
            needItemType: args.needItemType,
            needQuantity: args.needQuantity,
            notes: args.notes?.trim() || null,
            submittedBy: currentUser,
            submittedByName: profileOf(store, currentUser)?.displayName ?? "Volunteer",
            status: "PENDING",
            createdAt,
            updatedAt: createdAt,
          });
          addAudit(
            store,
            currentUser,
            "SURVEY_SUBMITTED",
            "CommunitySurvey",
            id,
            `Survey for ${args.communityName.trim()}`,
          );
          return {
            result: {
              data: ok({ surveyId: id, message: "Survey submitted. It will appear for coordinator verification." }),
              errors: [],
            },
            changed: true,
          };
        }),

      reviewSurvey: async (args: { id: string; decision: "APPROVE" | "REJECT"; reviewNote?: string | null }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "COORDINATOR") {
            return { result: { data: fail("FORBIDDEN", "Only coordinators can verify surveys."), errors: [] } };
          }
          const survey = store.surveys.find((s) => s.id === args.id);
          if (!survey) {
            return { result: { data: fail("NOT_FOUND", "Survey not found.", { surveyId: args.id }), errors: [] } };
          }
          if (survey.status !== "PENDING") {
            return {
              result: {
                data: fail("ALREADY_REVIEWED", `This survey is already ${survey.status.toLowerCase()}.`, {
                  surveyId: args.id,
                }),
                errors: [],
              },
            };
          }
          const stamp = now();
          survey.reviewedBy = currentUser;
          survey.reviewedAt = stamp;
          survey.reviewNote = args.reviewNote?.trim() || null;
          survey.updatedAt = stamp;

          if (args.decision === "REJECT") {
            survey.status = "REJECTED";
            addAudit(
              store,
              currentUser,
              "SURVEY_REJECTED",
              "CommunitySurvey",
              survey.id,
              survey.reviewNote || `Rejected survey for ${survey.communityName}`,
            );
            return {
              result: { data: ok({ surveyId: survey.id, message: "Survey rejected." }), errors: [] },
              changed: true,
            };
          }

          const score = priorityScore(survey);
          survey.status = "VERIFIED";
          survey.priorityScore = score;
          const verified = store.surveys
            .filter((s) => s.status === "VERIFIED")
            .sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0) || a.id.localeCompare(b.id));
          verified.forEach((s, index) => {
            s.priorityLevel = index + 1;
            s.updatedAt = stamp;
          });
          addAudit(
            store,
            currentUser,
            "SURVEY_VERIFIED",
            "CommunitySurvey",
            survey.id,
            `${survey.communityName} verified with priority score ${score}`,
          );
          return {
            result: {
              data: ok({
                surveyId: survey.id,
                message: `Survey verified. Priority assigned from score ${score}.`,
              }),
              errors: [],
            },
            changed: true,
          };
        }),

      allocateSurvey: async ({ surveyId }: { surveyId: string }) =>
        withStore((store) => {
          if (roleOf(store, currentUser) !== "COORDINATOR") {
            return { result: { data: fail("FORBIDDEN", "Only coordinators can allocate resources."), errors: [] } };
          }
          const survey = store.surveys.find((s) => s.id === surveyId);
          if (!survey) {
            return { result: { data: fail("NOT_FOUND", "Survey not found.", { surveyId }), errors: [] } };
          }
          if (survey.status !== "VERIFIED") {
            return {
              result: { data: fail("NOT_VERIFIED", "Only verified surveys can be allocated.", { surveyId }), errors: [] },
            };
          }

          const existingPickups = store.pickups.filter((p) => p.surveyId === surveyId);
          const allocatedQty = existingPickups.reduce((sum, p) => sum + p.quantity, 0);
          const remaining = survey.needQuantity - allocatedQty;
          if (remaining <= 0) {
            return {
              result: {
                data: ok({ surveyId, message: "This survey is already fully allocated." }),
                errors: [],
              },
            };
          }

          const stamp = now();
          const needId = `survey-${survey.id}`;
          let changed = false;
          if (!store.needs.some((n) => n.id === needId)) {
            store.needs.push({
              id: needId,
              shelterId: `community:${survey.id}`,
              shelterName: survey.communityName,
              itemType: survey.needItemType,
              quantity: survey.needQuantity,
              status: "OPEN",
              createdAt: stamp,
              updatedAt: stamp,
            });
            changed = true;
          }

          const availableByPoint = (itemType: ItemType): [string, number][] => {
            const byPoint = new Map<string, number>();
            for (const row of store.stock.filter((s) => s.itemType === itemType)) {
              const available = availableAt(store, row.pointId, itemType, row.count);
              if (available > 0) byPoint.set(row.pointId, (byPoint.get(row.pointId) ?? 0) + available);
            }
            return [...byPoint.entries()].sort((a, b) => b[1] - a[1]);
          };

          const allocateType = (itemType: ItemType, needed: number, substituteFor?: ItemType): number => {
            let left = needed;
            let created = 0;
            for (const [pointId, available] of availableByPoint(itemType)) {
              if (left <= 0) break;
              const take = Math.min(available, left);
              if (take <= 0) continue;
              store.pickups.push({
                id: uid(),
                pointId,
                needId,
                itemType,
                quantity: take,
                status: "OPEN",
                claimedBy: null,
                needChanged: false,
                surveyId: survey.id,
                substituteFor: substituteFor ?? null,
                verificationCode: newVerificationCode(),
                createdAt: stamp,
                updatedAt: stamp,
              });
              created += take;
              left -= take;
            }
            return created;
          };

          let left = remaining;
          const direct = allocateType(survey.needItemType, left);
          let allocated = direct;
          left -= direct;
          if (left > 0) {
            for (const substitute of SUBSTITUTES[survey.needItemType] ?? []) {
              if (left <= 0) break;
              const qty = allocateType(substitute, left, survey.needItemType);
              allocated += qty;
              left -= qty;
            }
          }
          if (allocated > 0) changed = true;

          const message =
            allocated <= 0
              ? "No matching stock is available right now."
              : left > 0
                ? `Allocated ${allocated} of ${remaining} needed; ${left} still unallocated (stock short).`
                : `Allocated ${allocated} of ${survey.needItemType.toLowerCase()} to ${survey.communityName}.`;
          addAudit(store, currentUser, "RESOURCES_ALLOCATED", "CommunitySurvey", survey.id, message);
          return {
            result: { data: ok({ surveyId: survey.id, needId, message }), errors: [] },
            changed: changed || allocated > 0,
          };
        }),
    },
  };
}
