import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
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
    <section className="space-y-4">
      <form onSubmit={post} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-stone-900">Post a need</h2>
        <div className="flex gap-2">
          <select
            value={itemType}
            onChange={(e) => setItemType(e.target.value as ItemType)}
            className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            {ITEM_TYPES.map((t) => (
              <option key={t} value={t}>
                {itemLabel(t)}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="How many"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-28 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          disabled={posting || !(Number(quantity) >= 1)}
          className="w-full rounded-xl bg-teal-700 py-2 font-semibold text-white disabled:opacity-40"
        >
          {posting ? "Posting…" : "Post need"}
        </button>
      </form>

      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}

      <h2 className="font-semibold text-stone-900">My needs</h2>
      {board.loading ? (
        <p className="text-center text-sm text-stone-500">Loading…</p>
      ) : myNeeds.length === 0 ? (
        <EmptyState title="No needs posted yet" hint="Post what your shelter needs and volunteers will see it." />
      ) : (
        myNeeds.map((need) => (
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
        ))
      )}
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
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg font-semibold text-stone-900">
          {need.quantity} {itemLabel(need.itemType).toLowerCase()}
        </p>
        <StatusBadge status={need.status ?? "OPEN"} />
      </div>

      <p className="mt-1 text-sm text-stone-500">
        {delivered} delivered · {onTheWay} on the way · {waiting} waiting for a volunteer
        {unmatched > 0 && need.status === "OPEN" && ` · ${unmatched} not in stock yet`}
      </p>

      {need.status === "OPEN" &&
        (editing ? (
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-24 rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <button
              disabled={busy}
              onClick={save}
              className="flex-1 rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save"}
            </button>
            <button onClick={() => setEditing(false)} className="rounded-xl px-3 text-sm text-stone-500">
              Back
            </button>
          </div>
        ) : (
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setQty(String(need.quantity));
                setEditing(true);
              }}
              className="flex-1 rounded-xl border border-stone-300 py-2 text-sm font-medium text-stone-700"
            >
              Change quantity
            </button>
            <button
              disabled={busy}
              onClick={cancel}
              className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
            >
              Cancel need
            </button>
          </div>
        ))}
    </article>
  );
}
