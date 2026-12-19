import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { isMine } from "../lib/owner";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatCard } from "../components/StatCard";
import { ITEM_TYPES, itemLabel, type ItemType, type PointRow } from "../lib/types";

type Props = { userId: string; displayName: string };

export function PointScreen({ userId, displayName }: Props) {
  const board = useBoard();
  const [notice, setNotice] = useState<Outcome | null>(null);
  const myPoint = useMemo(() => board.points.find((p) => isMine(p.owner, userId)), [board.points, userId]);

  if (board.loading) {
    return (
      <p className="py-10 text-center font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
        Loading…
      </p>
    );
  }

  return (
    <section className="space-y-5">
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
    <form onSubmit={create} className="card space-y-4 p-5 sm:p-6">
      <div>
        <p className="kicker">Collection point</p>
        <h2 className="mt-2 font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink">
          Set up your collection point
        </h2>
        <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
          Volunteers see this name and address when they pick up.
        </p>
      </div>
      <label className="block">
        <span className="field-label">Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Point name"
          className="field-input"
        />
      </label>
      <label className="block">
        <span className="field-label">Address or directions</span>
        <input
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          placeholder="How volunteers find you"
          className="field-input"
        />
      </label>
      <button type="submit" disabled={busy || !name.trim()} className="btn btn-primary w-full">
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

  const totalUnits = rows.reduce((sum, row) => sum + row.count, 0);
  const totalPromised = rows.reduce((sum, row) => sum + promised(row.itemType!), 0);
  const shortRows = rows.filter((row) => promised(row.itemType!) > row.count).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Collection point</p>
          <h2 className="mt-2 font-display text-[2rem] font-medium leading-none tracking-[-0.02em] text-ink">
            {point.name}
          </h2>
          {point.locationText && <p className="mt-2 text-[13.5px] text-muted">{point.locationText}</p>}
        </div>
        <span className="border border-ink/20 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink-2">
          Stock ledger
        </span>
      </div>

      <p className="border-l-2 border-clay/60 bg-paper-2 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-ink-2">
        <strong className="font-semibold text-ink">Rule:</strong> stock counts are visible to coordinators
        and volunteers, and every adjustment is logged. Do not enter personal details of donors or
        visitors.
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        <StatCard label="Units in stock" value={totalUnits} tone="teal" />
        <StatCard label="Promised to pickups" value={totalPromised} />
        <StatCard label="Short items" value={shortRows} tone={shortRows > 0 ? "amber" : "default"} />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No items yet"
          hint="Add what you hold below. Shelters' needs will be matched to it."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((row) => {
            const out = promised(row.itemType!);
            const short = out > row.count;
            const promisedPct = Math.min(100, Math.round((out / Math.max(1, row.count)) * 100));
            return (
              <article key={row.id} className="border border-line bg-paper-2 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[1.3rem] font-medium leading-tight tracking-[-0.012em] text-ink">
                      {itemLabel(row.itemType)}
                    </p>
                    <p className={`mt-0.5 text-[12px] ${short ? "font-semibold text-danger" : "text-muted"}`}>
                      {out} promised to pickups
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`One less ${itemLabel(row.itemType)}`}
                      disabled={busy === row.id || row.count <= 0}
                      onClick={() => adjust(row.id, -1)}
                      className="grid h-8 w-8 place-items-center border border-ink/25 text-[16px] font-medium leading-none text-ink transition hover:border-ink hover:bg-ink hover:text-paper-2 disabled:opacity-35"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-display text-[1.6rem] font-medium tabular-nums leading-none text-ink">
                      {row.count}
                    </span>
                    <button
                      type="button"
                      aria-label={`One more ${itemLabel(row.itemType)}`}
                      disabled={busy === row.id}
                      onClick={() => adjust(row.id, 1)}
                      className="grid h-8 w-8 place-items-center border border-ink/25 text-[16px] font-medium leading-none text-ink transition hover:border-ink hover:bg-ink hover:text-paper-2 disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 h-1.5 overflow-hidden bg-paper-3">
                  <div
                    className={`h-full ${short ? "bg-danger" : "bg-pine"}`}
                    style={{ width: `${promisedPct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-snug text-muted">
                  {row.distributed ? `${row.distributed} distributed so far · ` : ""}
                  {Math.max(0, row.count - out)} available for new pickups
                </p>
              </article>
            );
          })}
        </div>
      )}

      <form onSubmit={add} className="card space-y-4 p-5 sm:p-6">
        <div>
          <p className="kicker">Stock in</p>
          <h3 className="mt-2 font-display text-[1.55rem] font-medium leading-none tracking-[-0.015em] text-ink">
            Add items
          </h3>
          <p className="mt-2 text-[12px] text-muted">
            Record items you have received or counted. Fields marked{" "}
            <span className="font-semibold text-clay">*</span> are mandatory.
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
              value={count}
              onChange={(e) => setCount(e.target.value)}
              required
              className="field-input"
            />
          </label>
        </div>
        <button type="submit" disabled={busy === "add" || !(Number(count) >= 1)} className="btn btn-primary w-full">
          {busy === "add" ? "Adding…" : "Add"}
        </button>
      </form>
    </>
  );
}
