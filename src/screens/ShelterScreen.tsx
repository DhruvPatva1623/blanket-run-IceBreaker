import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { ITEM_TYPES, itemLabel, type ItemType, type NeedRow, type PickupRow } from "../lib/types";

type Props = { userId: string; displayName: string };

export function ShelterScreen({ userId, displayName }: Props) {
  const board = useBoard();
  const [itemType, setItemType] = useState<ItemType>("BLANKET");
  const [quantity, setQuantity] = useState("");
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState<Outcome | null>(null);

  const myNeeds = useMemo(
    () =>
      board.needs
        .filter((n) => n.shelterId === userId)
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [board.needs, userId],
  );

  const myNeedIds = new Set(myNeeds.map((n) => n.id));
  const myPickups = board.pickups.filter((p) => myNeedIds.has(p.needId));
  const openNeeds = myNeeds.filter((n) => n.status === "OPEN").length;
  const onTheWay = myPickups
    .filter((p) => p.status === "CLAIMED")
    .reduce((sum, p) => sum + p.quantity, 0);
  const deliveredTotal = myPickups
    .filter((p) => p.status === "DELIVERED")
    .reduce((sum, p) => sum + p.quantity, 0);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return;
    setPosting(true);
    const outcome = await runAction(client.mutations.saveNeed({ itemType, quantity: qty, shelterName: displayName }));
    setPosting(false);
    setNotice(outcome);
    if (outcome.ok) setQuantity("");
    await board.refresh();
  }

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-3 gap-2.5">
        <StatCard label="Open needs" value={openNeeds} tone="teal" />
        <StatCard label="On the way" value={onTheWay} tone={onTheWay > 0 ? "amber" : "default"} />
        <StatCard label="Delivered" value={deliveredTotal} />
      </div>

      <form onSubmit={post} className="card space-y-4 p-5 sm:p-6">
        <div>
          <p className="kicker">Shelter request</p>
          <h2 className="mt-2 font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink">
            Post a need
          </h2>
          <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
            Fields marked <span className="font-semibold text-clay">*</span> are mandatory. We match
            the need to stock at collection points and notify volunteers.
          </p>
        </div>
        <div className="flex gap-3">
          <label className="min-w-0 flex-1">
            <span className="field-label">
              Item type <span className="text-clay">*</span>
            </span>
            <select
              value={itemType}
              onChange={(e) => setItemType(e.target.value as ItemType)}
              aria-label="Item type"
              className="field-input"
            >
              {ITEM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {itemLabel(t)}
                </option>
              ))}
            </select>
          </label>
          <label className="w-28 shrink-0">
            <span className="field-label">
              Quantity <span className="text-clay">*</span>
            </span>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              placeholder="Qty"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="field-input"
            />
          </label>
        </div>
        <p className="border-l-2 border-clay/60 bg-paper px-3.5 py-2.5 text-[11.5px] leading-relaxed text-ink-2">
          <strong className="font-semibold text-ink">Privacy rule:</strong> needs are visible to
          coordinators and volunteers. Never include beneficiary names, phone numbers, ID numbers or
          medical details.
        </p>
        <button type="submit" disabled={posting || !(Number(quantity) >= 1)} className="btn btn-primary w-full">
          {posting ? "Posting…" : "Post need"}
        </button>
      </form>

      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.65rem] font-medium leading-none tracking-[-0.015em] text-ink">
            My needs
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            {myNeeds.length} total
          </span>
        </div>

        <div className="mt-4">
          {board.loading ? (
            <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              Loading…
            </p>
          ) : myNeeds.length === 0 ? (
            <EmptyState
              title="No needs posted yet"
              hint="Post what your shelter needs and volunteers will see it."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {myNeeds.map((need) => (
                <NeedCard
                  key={need.id}
                  need={need}
                  pickups={board.pickups.filter((p) => p.needId === need.id)}
                  displayName={displayName}
                  onResult={async (o) => {
                    setNotice(o);
                    await board.refresh();
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function NeedCard({
  need,
  pickups,
  displayName,
  onResult,
}: {
  need: NeedRow;
  pickups: PickupRow[];
  displayName: string;
  onResult: (o: Outcome) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [qty, setQty] = useState(String(need.quantity));
  const [busy, setBusy] = useState(false);

  const sum = (status: string) => pickups.filter((p) => p.status === status).reduce((s, p) => s + p.quantity, 0);
  const delivered = sum("DELIVERED");
  const onTheWay = sum("CLAIMED");
  const waiting = sum("OPEN");
  const unmatched = Math.max(0, need.quantity - delivered - onTheWay - waiting);

  const total = Math.max(1, need.quantity);
  const deliveredPct = Math.min(100, Math.round((delivered / total) * 100));
  const onTheWayPct = Math.min(100 - deliveredPct, Math.round((onTheWay / total) * 100));

  async function save() {
    const n = Number(qty);
    if (!Number.isInteger(n) || n < 1) return;
    setBusy(true);
    const o = await runAction(
      client.mutations.saveNeed({ id: need.id, itemType: need.itemType!, quantity: n, shelterName: displayName }),
    );
    setBusy(false);
    if (o.ok) setEditing(false);
    onResult(o);
  }

  async function cancel() {
    if (!window.confirm("Cancel this need? Volunteers on the way will be warned.")) return;
    setBusy(true);
    const o = await runAction(client.mutations.cancelNeed({ id: need.id }));
    setBusy(false);
    onResult(o);
  }

  return (
    <article className="border border-line bg-paper-2 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-[1.55rem] font-medium leading-tight tracking-[-0.015em] text-ink">
          {need.quantity} {itemLabel(need.itemType).toLowerCase()}
        </p>
        <StatusBadge status={need.status ?? "OPEN"} />
      </div>

      <div className="mt-4 flex h-1.5 overflow-hidden bg-paper-3">
        <div className="h-full bg-pine" style={{ width: `${deliveredPct}%` }} />
        <div className="h-full bg-gold" style={{ width: `${onTheWayPct}%` }} />
      </div>
      <p className="mt-2 text-[11.5px] leading-snug text-muted">
        {delivered} delivered · {onTheWay} on the way · {waiting} waiting for a volunteer
        {unmatched > 0 && need.status === "OPEN" && ` · ${unmatched} not in stock yet`}
      </p>

      {need.status === "OPEN" &&
        (editing ? (
          <div className="mt-4 flex gap-2 border-t border-dashed border-line pt-4">
            <input
              type="number"
              min={1}
              inputMode="numeric"
              aria-label="New quantity"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="field-input w-24"
            />
            <button type="button" disabled={busy} onClick={save} className="btn btn-primary btn-sm flex-1">
              {busy ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn btn-outline btn-sm">
              Back
            </button>
          </div>
        ) : (
          <div className="mt-4 flex gap-2 border-t border-dashed border-line pt-4">
            <button
              type="button"
              onClick={() => {
                setQty(String(need.quantity));
                setEditing(true);
              }}
              className="btn btn-outline btn-sm flex-1"
            >
              Change quantity
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={cancel}
              className="rounded-[3px] border border-danger/40 px-3.5 py-2 text-[12.5px] font-semibold text-danger transition hover:bg-danger hover:text-paper-2 disabled:opacity-40"
            >
              Cancel need
            </button>
          </div>
        ))}
    </article>
  );
}
