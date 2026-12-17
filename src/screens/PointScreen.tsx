import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { isMine } from "../lib/owner";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { ITEM_TYPES, itemLabel, type ItemType, type PointRow } from "../lib/types";

type Props = { userId: string; displayName: string };

export function PointScreen({ userId, displayName }: Props) {
  const board = useBoard();
  const [notice, setNotice] = useState<Outcome | null>(null);
  const myPoint = useMemo(() => board.points.find((p) => isMine(p.owner, userId)), [board.points, userId]);

  if (board.loading) return <p className="text-center text-sm text-stone-500">Loading…</p>;

  return (
    <section className="space-y-4">
      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}
      {myPoint ? (
        <Stock point={myPoint} board={board} onResult={setNotice} />
      ) : (
        <CreatePoint defaultName={displayName} onCreated={board.refresh} onResult={setNotice} />
      )}
    </section>
  );
}

function CreatePoint({
  defaultName,
  onCreated,
  onResult,
}: {
  defaultName: string;
  onCreated: () => Promise<void>;
  onResult: (o: Outcome) => void;
}) {
  const [name, setName] = useState(defaultName);
  const [locationText, setLocationText] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const { errors } = await client.models.Point.create({ name: name.trim(), locationText: locationText.trim() });
    setBusy(false);
    if (errors?.length) onResult({ ok: false, message: errors[0].message });
    await onCreated();
  }

  return (
    <form onSubmit={create} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <h2 className="font-semibold text-stone-900">Set up your collection point</h2>
      <p className="text-sm text-stone-500">Volunteers see this name and address when they pick up.</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
      />
      <input
        value={locationText}
        onChange={(e) => setLocationText(e.target.value)}
        placeholder="Address or directions"
        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
      />
      <button
        disabled={busy || !name.trim()}
        className="w-full rounded-xl bg-teal-700 py-2 font-semibold text-white disabled:opacity-40"
      >
        {busy ? "Saving…" : "Save point"}
      </button>
    </form>
  );
}

function Stock({
  point,
  board,
  onResult,
}: {
  point: PointRow;
  board: ReturnType<typeof useBoard>;
  onResult: (o: Outcome) => void;
}) {
  const [itemType, setItemType] = useState<ItemType>("BLANKET");
  const [count, setCount] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const rows = board.stock.filter((s) => s.pointId === point.id).sort((a, b) => a.itemType!.localeCompare(b.itemType!));
  // How much of each item is already promised to open or claimed pickups.
  const promised = (type: string) =>
    board.pickups
      .filter((p) => p.pointId === point.id && p.itemType === type && (p.status === "OPEN" || p.status === "CLAIMED"))
      .reduce((s, p) => s + p.quantity, 0);

  async function adjust(stockItemId: string, delta: number) {
    setBusy(stockItemId);
    const o = await runAction(client.mutations.adjustStock({ stockItemId, delta }));
    setBusy(null);
    if (!o.ok) onResult(o);
    await board.refresh();
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(count);
    if (!Number.isInteger(n) || n < 1) return;
    setBusy("add");
    const existing = rows.find((r) => r.itemType === itemType);
    if (existing) {
      // Already listed: add to the count atomically.
      onResult(await runAction(client.mutations.adjustStock({ stockItemId: existing.id, delta: n })));
    } else {
      const { errors } = await client.models.StockItem.create({ pointId: point.id, itemType, count: n });
      onResult(errors?.length ? { ok: false, message: errors[0].message } : { ok: true, message: "Item added." });
    }
    setBusy(null);
    setCount("");
    await board.refresh();
  }

  return (
    <>
      <div>
        <h2 className="font-semibold text-stone-900">{point.name}</h2>
        {point.locationText && <p className="text-sm text-stone-500">{point.locationText}</p>}
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No items yet" hint="Add what you hold below. Shelters' needs will be matched to it." />
      ) : (
        rows.map((row) => {
          const out = promised(row.itemType!);
          return (
            <article
              key={row.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-semibold text-stone-900">{itemLabel(row.itemType)}</p>
                <p className={`text-xs ${out > row.count ? "font-semibold text-red-700" : "text-stone-500"}`}>
                  {out} promised to pickups
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  aria-label={`One less ${itemLabel(row.itemType)}`}
                  disabled={busy === row.id || row.count <= 0}
                  onClick={() => adjust(row.id, -1)}
                  className="h-10 w-10 rounded-full border border-stone-300 text-xl font-semibold text-stone-700 disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-12 text-center text-xl font-bold tabular-nums">{row.count}</span>
                <button
                  aria-label={`One more ${itemLabel(row.itemType)}`}
                  disabled={busy === row.id}
                  onClick={() => adjust(row.id, 1)}
                  className="h-10 w-10 rounded-full border border-stone-300 text-xl font-semibold text-stone-700 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </article>
          );
        })
      )}

      <form onSubmit={add} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-stone-900">Add items</h3>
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
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className="w-28 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          disabled={busy === "add" || !(Number(count) >= 1)}
          className="w-full rounded-xl bg-teal-700 py-2 font-semibold text-white disabled:opacity-40"
        >
          {busy === "add" ? "Adding…" : "Add"}
        </button>
      </form>
    </>
  );
}
