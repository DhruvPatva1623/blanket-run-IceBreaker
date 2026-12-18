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
    <section className="space-y-4">
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="font-semibold text-stone-900">Make a contribution</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
            Fields marked <span className="font-semibold text-red-600">*</span> are mandatory.
            Contributions are recorded for transparency; the platform does not process payments or
            issue tax receipts.
          </p>
        </div>
        <div className="grid grid-cols-2 rounded-xl bg-stone-200 p-1 text-sm font-semibold">
          {(["MONETARY", "PHYSICAL"] as const).map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => setDonationType(type)}
              className={`rounded-lg py-1.5 transition ${
                donationType === type ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
              }`}
            >
              {type === "MONETARY" ? "Money" : "Physical items"}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-[11px] font-medium text-stone-600">
            Donor / organisation name <span className="text-red-600">*</span>
          </span>
          <input
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            required
            placeholder="How you want to be listed"
            className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </label>

        {donationType === "MONETARY" ? (
          <>
            <div className="flex gap-2">
              <label className="min-w-0 flex-1">
                <span className="text-[11px] font-medium text-stone-600">
                  Amount (₹) <span className="text-red-600">*</span>
                </span>
                <input
                  type="number"
                  min={1}
                  inputMode="decimal"
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </label>
              <label className="min-w-0 flex-1">
                <span className="text-[11px] font-medium text-stone-600">
                  Category <span className="text-red-600">*</span>
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DonationCategory)}
                  aria-label="Contribution category"
                  className="mt-0.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {DONATION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-stone-600">Budget preferences (optional)</p>
                <button
                  type="button"
                  onClick={() =>
                    setBudgetLines((lines) => [
                      ...lines,
                      { category: "FOOD_ESSENTIALS", amount: "" },
                    ])
                  }
                  className="text-xs font-semibold text-teal-700"
                >
                  + Add priority
                </button>
              </div>
              {budgetLines.map((line, index) => (
                <div key={index} className="mt-2 flex gap-2">
                  <select
                    value={line.category}
                    onChange={(e) =>
                      setBudgetLines((lines) =>
                        lines.map((l, i) =>
                          i === index ? { ...l, category: e.target.value as DonationCategory } : l,
                        ),
                      )
                    }
                    className="flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs"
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
                    value={line.amount}
                    onChange={(e) =>
                      setBudgetLines((lines) =>
                        lines.map((l, i) => (i === index ? { ...l, amount: e.target.value } : l)),
                      )
                    }
                    className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setBudgetLines((lines) => lines.filter((_, i) => i !== index))}
                    className="px-2 text-xs text-stone-500"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex gap-2">
              <label className="min-w-0 flex-1">
                <span className="text-[11px] font-medium text-stone-600">
                  Item type <span className="text-red-600">*</span>
                </span>
                <select
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value as ItemType)}
                  aria-label="Item type"
                  className="mt-0.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {ITEM_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {itemLabel(t)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="w-24 shrink-0">
                <span className="text-[11px] font-medium text-stone-600">
                  Qty <span className="text-red-600">*</span>
                </span>
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  placeholder="Qty"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-medium text-stone-600">
                Drop-off collection point <span className="text-red-600">*</span>
              </span>
              <select
                value={pointId || board.points[0]?.id || ""}
                onChange={(e) => setPointId(e.target.value)}
                aria-label="Drop-off collection point"
                className="mt-0.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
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
          <span className="text-[11px] font-medium text-stone-600">Note (optional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="Anything the team should know"
            className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </label>

        <label className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            aria-required="true"
            className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700"
          />
          <span className="text-xs leading-relaxed text-stone-600">
            <strong className="font-semibold text-stone-800">Mandatory declaration.</strong> I confirm
            this contribution record is accurate. I understand my donor name, contribution type and
            utilisation may appear in transparency records visible to signed-in users, while my email
            stays private. See the{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-teal-700 underline underline-offset-2"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button
          disabled={busy || !valid}
          className="w-full rounded-xl bg-teal-700 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Recording…" : donationType === "MONETARY" ? "Record money contribution" : "Record item donation"}
        </button>
        {!consent && (
          <p className="text-center text-[11px] text-stone-500">
            Confirm the mandatory declaration to enable recording.
          </p>
        )}
      </form>

      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}

      <div className="flex items-baseline justify-between gap-2 pt-1">
        <h2 className="text-base font-bold text-stone-900">Your impact</h2>
        <span className="text-[11px] text-stone-400">Live totals</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatCard label="Total contributed" value={`₹${totalMonetary.toLocaleString("en-IN")}`} />
        <StatCard label="Utilized" value={`₹${utilized.toLocaleString("en-IN")}`} tone="teal" />
        <StatCard label="Remaining balance" value={`₹${remaining.toLocaleString("en-IN")}`} />
        <StatCard label="Physical items donated" value={String(physicalItems)} />
        <StatCard label="Communities supported" value={String(communities.size)} tone="teal" />
        <StatCard label="Pending deliveries" value={String(pendingDeliveries)} />
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-stone-900">Your preferences</h3>
        {myBudgets.length === 0 ? (
          <p className="mt-1 text-xs text-stone-500">No category budgets set.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {myBudgets.map((b) => (
              <li key={b.id} className="flex justify-between gap-2">
                <span className="text-stone-600">
                  Priority {b.priority} · {categoryLabel(b.category)}
                </span>
                <span className="font-medium text-stone-900">₹{b.budgetAmount.toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-base font-bold text-stone-900">Verified delivery records</h2>
          {board.loading ? (
            <p className="text-center text-sm text-stone-500">Loading…</p>
          ) : deliveries.length === 0 ? (
            <EmptyState
              title="No deliveries yet"
              hint="Completed deliveries will appear here with verification details."
            />
          ) : (
            deliveries.slice(0, 8).map((pickup) => {
              const need = board.needById.get(pickup.needId);
              return (
                <article
                  key={pickup.id}
                  className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-stone-900">
                      {pickup.quantity} {itemLabel(pickup.itemType).toLowerCase()}
                    </p>
                    <StatusBadge status={pickup.status ?? "DELIVERED"} />
                  </div>
                  <p className="mt-1 text-xs text-stone-500">
                    {board.pointById.get(pickup.pointId)?.name ?? "Collection point"} →
                    {" "}
                    {need?.shelterName ?? "Community"}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {pickup.verificationCode ? `Code ${pickup.verificationCode} · ` : ""}
                    {pickup.recipientName ? `Received by ${pickup.recipientName} · ` : ""}
                    {pickup.deliveredAt
                      ? new Date(pickup.deliveredAt).toLocaleString()
                      : "Delivered"}
                  </p>
                </article>
              );
            })
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-bold text-stone-900">Your contributions</h2>
          {myDonations.length === 0 ? (
            <EmptyState
              title="No contributions yet"
              hint="Contribute money or items above to start tracking your impact."
            />
          ) : (
            myDonations.map((d) => (
              <article
                key={d.id}
                className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm"
              >
                <p className="text-sm font-semibold text-stone-900">
                  {d.donationType === "MONETARY"
                    ? `₹${(d.amount ?? 0).toLocaleString("en-IN")} · ${categoryLabel(d.category)}`
                    : `${d.quantity ?? 0} ${itemLabel(d.itemType).toLowerCase()}`}
                </p>
                {d.note && <p className="mt-1 text-xs text-stone-500">{d.note}</p>}
                <p className="mt-1 text-[11px] text-stone-400">
                  {d.createdAt ? new Date(d.createdAt).toLocaleString() : "Just now"}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
