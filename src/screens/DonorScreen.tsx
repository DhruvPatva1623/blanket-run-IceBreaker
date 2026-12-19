import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import {
  categoryLabel,
  DONATION_CATEGORIES,
  ITEM_TYPES,
  itemLabel,
  type DonationCategory,
  type ItemType,
} from "../lib/types";

type Props = { userId: string; displayName: string };

type BudgetLine = { category: DonationCategory; amount: string };

export function DonorScreen({ userId, displayName }: Props) {
  const board = useBoard();
  const [notice, setNotice] = useState<Outcome | null>(null);
  const [donationType, setDonationType] = useState<"MONETARY" | "PHYSICAL">("MONETARY");
  const [donorName, setDonorName] = useState(displayName);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<DonationCategory>("FOOD_ESSENTIALS");
  const [note, setNote] = useState("");
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [itemType, setItemType] = useState<ItemType>("BLANKET");
  const [quantity, setQuantity] = useState("");
  const [pointId, setPointId] = useState("");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);

  const myDonations = useMemo(
    () =>
      board.donations
        .filter((d) => d.donorId === userId)
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [board.donations, userId],
  );
  const myBudgets = useMemo(
    () => board.budgets.filter((b) => b.donorId === userId).sort((a, b) => a.priority - b.priority),
    [board.budgets, userId],
  );

  const totalMonetary = myDonations
    .filter((d) => d.donationType === "MONETARY")
    .reduce((sum, d) => sum + (d.amount ?? 0), 0);
  const utilized = myDonations.reduce((sum, d) => sum + (d.utilizedAmount ?? 0), 0);
  const remaining = Math.max(0, totalMonetary - utilized);
  const physicalItems = myDonations
    .filter((d) => d.donationType === "PHYSICAL")
    .reduce((sum, d) => sum + (d.quantity ?? 0), 0);

  const deliveries = useMemo(
    () =>
      board.pickups
        .filter((p) => p.status === "DELIVERED")
        .sort((a, b) => (b.deliveredAt ?? b.updatedAt ?? "").localeCompare(a.deliveredAt ?? a.updatedAt ?? "")),
    [board.pickups],
  );
  const communities = new Set(
    deliveries.map((p) => board.needById.get(p.needId)?.shelterName).filter(Boolean),
  );
  const pendingDeliveries = board.pickups.filter((p) => p.status === "OPEN" || p.status === "CLAIMED").length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setNotice({
        ok: false,
        message: "Please confirm the mandatory contribution declaration before submitting.",
      });
      return;
    }
    setBusy(true);

    const budgets = budgetLines
      .filter((line) => Number(line.amount) > 0)
      .map((line, index) => ({
        category: line.category,
        priority: index + 1,
        budgetAmount: Number(line.amount),
      }));

    const result =
      donationType === "MONETARY"
        ? await runAction(
            client.mutations.recordDonation({
              donorName: donorName.trim(),
              donationType,
              amount: Number(amount),
              category,
              note: note.trim() || undefined,
              budgets: budgets.length ? budgets : undefined,
            }),
          )
        : await runAction(
            client.mutations.recordDonation({
              donorName: donorName.trim(),
              donationType,
              itemType,
              quantity: Number(quantity),
              pointId: pointId || board.points[0]?.id,
              note: note.trim() || undefined,
            }),
          );

    setBusy(false);
    setNotice(result);
    if (result.ok) {
      setAmount("");
      setQuantity("");
      setNote("");
      setBudgetLines([]);
      setConsent(false);
    }
    await board.refresh();
  }

  const valid =
    consent &&
    donorName.trim().length > 0 &&
    (donationType === "MONETARY"
      ? Number(amount) > 0
      : Number(quantity) >= 1 && (!!pointId || board.points.length > 0));

  return (
    <section className="space-y-7">
      <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
        <div>
          <p className="kicker">Contribution</p>
          <h2 className="mt-2 font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink">
            Make a contribution
          </h2>
          <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
            Fields marked <span className="font-semibold text-clay">*</span> are mandatory.
            Contributions are recorded for transparency; the platform does not process payments or issue
            tax receipts.
          </p>
        </div>

        <div className="grid grid-cols-2 border border-line bg-paper p-1 text-[12.5px] font-semibold">
          {(["MONETARY", "PHYSICAL"] as const).map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => setDonationType(type)}
              className={`rounded-[2px] py-2 transition ${
                donationType === type ? "bg-ink text-paper-2" : "text-muted hover:text-ink"
              }`}
            >
              {type === "MONETARY" ? "Money" : "Physical items"}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="field-label">
            Donor / organisation name <span className="text-clay">*</span>
          </span>
          <input
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            required
            placeholder="How you want to be listed"
            className="field-input"
          />
        </label>

        {donationType === "MONETARY" ? (
          <>
            <div className="flex gap-3">
              <label className="min-w-0 flex-1">
                <span className="field-label">
                  Amount (₹) <span className="text-clay">*</span>
                </span>
                <input
                  type="number"
                  min={1}
                  inputMode="decimal"
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="field-input"
                />
              </label>
              <label className="min-w-0 flex-1">
                <span className="field-label">
                  Category <span className="text-clay">*</span>
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DonationCategory)}
                  aria-label="Contribution category"
                  className="field-input"
                >
                  {DONATION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="border border-line bg-paper p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="kicker-muted">Budget preferences (optional)</p>
                <button
                  type="button"
                  onClick={() =>
                    setBudgetLines((lines) => [
                      ...lines,
                      { category: "FOOD_ESSENTIALS", amount: "" },
                    ])
                  }
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-clay-dark transition hover:text-ink"
                >
                  + Add priority
                </button>
              </div>
              {budgetLines.map((line, index) => (
                <div key={index} className="mt-2.5 flex gap-2">
                  <select
                    value={line.category}
                    aria-label={`Priority ${index + 1} category`}
                    onChange={(e) =>
                      setBudgetLines((lines) =>
                        lines.map((l, i) =>
                          i === index ? { ...l, category: e.target.value as DonationCategory } : l,
                        ),
                      )
                    }
                    className="field-input min-w-0 flex-1 py-1.5 text-xs"
                  >
                    {DONATION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        P{index + 1} · {categoryLabel(c)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder="₹"
                    aria-label={`Priority ${index + 1} amount`}
                    value={line.amount}
                    onChange={(e) =>
                      setBudgetLines((lines) =>
                        lines.map((l, i) => (i === index ? { ...l, amount: e.target.value } : l)),
                      )
                    }
                    className="field-input w-24 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    aria-label={`Remove priority ${index + 1}`}
                    onClick={() => setBudgetLines((lines) => lines.filter((_, i) => i !== index))}
                    className="border border-line px-2.5 text-[12px] text-muted transition hover:border-ink hover:text-ink"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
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
              <label className="w-24 shrink-0">
                <span className="field-label">
                  Qty <span className="text-clay">*</span>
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
            <label className="block">
              <span className="field-label">
                Drop-off collection point <span className="text-clay">*</span>
              </span>
              <select
                value={pointId || board.points[0]?.id || ""}
                onChange={(e) => setPointId(e.target.value)}
                aria-label="Drop-off collection point"
                className="field-input"
              >
                {board.points.length === 0 && <option value="">No collection points yet</option>}
                {board.points.map((p) => (
                  <option key={p.id} value={p.id}>
                    Drop at {p.name}
                    {p.locationText ? ` — ${p.locationText}` : ""}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        <label className="block">
          <span className="field-label">Note (optional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="Anything the team should know"
            className="field-input"
          />
        </label>

        <label className="flex items-start gap-2.5 border border-line bg-paper p-3.5">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            aria-required="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span className="text-[12px] leading-relaxed text-ink-2">
            <strong className="font-semibold text-ink">Mandatory declaration.</strong> I confirm this
            contribution record is accurate. I understand my donor name, contribution type and
            utilisation may appear in transparency records visible to signed-in users, while my email
            stays private. See the{" "}
            <a href="/privacy" target="_blank" rel="noreferrer" className="link-underline">
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button type="submit" disabled={busy || !valid} className="btn btn-primary w-full">
          {busy ? "Recording…" : donationType === "MONETARY" ? "Record money contribution" : "Record item donation"}
        </button>
        {!consent && (
          <p className="text-center text-[11.5px] text-muted">
            Confirm the mandatory declaration to enable recording.
          </p>
        )}
      </form>

      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.018em] text-ink">
            Your impact
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            Live totals
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <StatCard label="Total contributed" value={`₹${totalMonetary.toLocaleString("en-IN")}`} />
          <StatCard label="Utilized" value={`₹${utilized.toLocaleString("en-IN")}`} tone="teal" />
          <StatCard label="Remaining balance" value={`₹${remaining.toLocaleString("en-IN")}`} />
          <StatCard label="Physical items donated" value={String(physicalItems)} />
          <StatCard label="Communities supported" value={String(communities.size)} tone="teal" />
          <StatCard label="Pending deliveries" value={String(pendingDeliveries)} />
        </div>
      </div>

      <div className="border border-line bg-paper-2 p-4 sm:p-5">
        <h3 className="kicker">Your preferences</h3>
        {myBudgets.length === 0 ? (
          <p className="mt-2.5 text-[12.5px] text-muted">No category budgets set.</p>
        ) : (
          <ul className="mt-3 space-y-0">
            {myBudgets.map((b) => (
              <li
                key={b.id}
                className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-[13px] last:border-b-0 last:pb-0 first:pt-0"
              >
                <span className="text-ink-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                    Priority {b.priority}
                  </span>{" "}
                  · {categoryLabel(b.category)}
                </span>
                <span className="font-mono text-[13px] font-semibold text-ink">
                  ₹{b.budgetAmount.toLocaleString("en-IN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <div>
          <div className="flex items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
            <h2 className="font-display text-[1.55rem] font-medium leading-none tracking-[-0.015em] text-ink">
              Verified delivery records
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">Proof</span>
          </div>
          <div className="mt-4 space-y-3">
            {board.loading ? (
              <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Loading…
              </p>
            ) : deliveries.length === 0 ? (
              <EmptyState
                title="No deliveries yet"
                hint="Completed deliveries will appear here with verification details."
              />
            ) : (
              deliveries.slice(0, 8).map((pickup) => {
                const need = board.needById.get(pickup.needId);
                return (
                  <article key={pickup.id} className="border border-line bg-paper-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-[1.3rem] font-medium leading-tight tracking-[-0.012em] text-ink">
                        {pickup.quantity} {itemLabel(pickup.itemType).toLowerCase()}
                      </p>
                      <StatusBadge status={pickup.status ?? "DELIVERED"} />
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-muted">
                      {board.pointById.get(pickup.pointId)?.name ?? "Collection point"}
                      <span aria-hidden="true" className="mx-1.5 text-clay">
                        →
                      </span>
                      {need?.shelterName ?? "Community"}
                    </p>
                    <p className="mt-2 border-t border-dashed border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                      {pickup.verificationCode ? `Code ${pickup.verificationCode} · ` : ""}
                      {pickup.recipientName ? `${pickup.recipientName} · ` : ""}
                      {pickup.deliveredAt ? new Date(pickup.deliveredAt).toLocaleString() : "Delivered"}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
            <h2 className="font-display text-[1.55rem] font-medium leading-none tracking-[-0.015em] text-ink">
              Your contributions
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">Ledger</span>
          </div>
          <div className="mt-4 space-y-3">
            {myDonations.length === 0 ? (
              <EmptyState
                title="No contributions yet"
                hint="Contribute money or items above to start tracking your impact."
              />
            ) : (
              myDonations.map((d) => (
                <article key={d.id} className="border border-line bg-paper-2 p-4">
                  <p className="text-[13.5px] font-semibold text-ink">
                    {d.donationType === "MONETARY"
                      ? `₹${(d.amount ?? 0).toLocaleString("en-IN")} · ${categoryLabel(d.category)}`
                      : `${d.quantity ?? 0} ${itemLabel(d.itemType).toLowerCase()}`}
                  </p>
                  {d.note && <p className="mt-1 text-[12px] leading-snug text-muted">{d.note}</p>}
                  <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.07em] text-muted">
                    {d.createdAt ? new Date(d.createdAt).toLocaleString() : "Just now"}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
