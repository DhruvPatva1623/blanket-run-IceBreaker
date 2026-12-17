import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatusBadge } from "../components/StatusBadge";
import { itemLabel, type SurveyRow } from "../lib/types";

export function CoordinatorScreen() {
  const board = useBoard();
  const [notice, setNotice] = useState<Outcome | null>(null);

  const pending = useMemo(
    () =>
      board.surveys
        .filter((s) => s.status === "PENDING")
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [board.surveys],
  );
  const verified = useMemo(
    () =>
      board.surveys
        .filter((s) => s.status === "VERIFIED")
        .sort(
          (a, b) =>
            (a.priorityLevel ?? 999) - (b.priorityLevel ?? 999) ||
            (b.priorityScore ?? 0) - (a.priorityScore ?? 0),
        ),
    [board.surveys],
  );
  const audits = useMemo(
    () => [...board.auditLogs].sort((a, b) => (b.timestamp ?? "").localeCompare(a.timestamp ?? "")).slice(0, 12),
    [board.auditLogs],
  );

  async function act(run: () => Promise<Outcome>) {
    const outcome = await run();
    setNotice(outcome);
    await board.refresh();
  }

  return (
    <section className="space-y-4">
      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}
      {board.error && <Notice text={board.error} tone="error" />}

      <h2 className="font-semibold text-stone-900">Pending survey verification ({pending.length})</h2>
      {board.loading ? (
        <p className="text-center text-sm text-stone-500">Loading…</p>
      ) : pending.length === 0 ? (
        <EmptyState title="No surveys waiting" hint="New volunteer submissions appear here for approval." />
      ) : (
        pending.map((survey) => (
          <PendingCard
            key={survey.id}
            survey={survey}
            onReview={(decision, reviewNote) =>
              act(() =>
                runAction(client.mutations.reviewSurvey({ id: survey.id, decision, reviewNote: reviewNote || undefined })),
              )
            }
          />
        ))
      )}

      <h2 className="font-semibold text-stone-900">Prioritized communities</h2>
      {verified.length === 0 ? (
        <EmptyState title="No verified communities yet" hint="Approve a survey to calculate its priority." />
      ) : (
        verified.map((survey) => {
          const allocated = board.pickups
            .filter((p) => p.surveyId === survey.id)
            .reduce((sum, p) => sum + p.quantity, 0);
          const done = allocated >= survey.needQuantity;
          return (
            <article key={survey.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-stone-900">{survey.communityName}</p>
                  <p className="text-xs text-stone-500">{survey.locationText}</p>
                </div>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                  Priority {survey.priorityLevel ?? "—"}
                </span>
              </div>
              <p className="mt-2 text-sm text-stone-700">
                Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()} · score{" "}
                {survey.priorityScore ?? 0}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {survey.households} households · {survey.children ?? 0} children · {survey.elderly ?? 0} elderly ·{" "}
                {survey.women ?? 0} women
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Allocated {allocated} of {survey.needQuantity}
                {allocated > survey.needQuantity ? " (includes substitutes)" : ""}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  disabled={done}
                  onClick={() =>
                    act(() => runAction(client.mutations.allocateSurvey({ surveyId: survey.id })))
                  }
                  className="flex-1 rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {done ? "Fully allocated" : allocated > 0 ? "Allocate remaining" : "Allocate resources"}
                </button>
              </div>
            </article>
          );
        })
      )}

      <h2 className="font-semibold text-stone-900">Recent activity</h2>
      {audits.length === 0 ? (
        <EmptyState title="No activity yet" hint="Claim, delivery, survey and allocation actions are logged here." />
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
          <ul className="space-y-2">
            {audits.map((log) => (
              <li key={log.id} className="border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-800">{log.action.replaceAll("_", " ")}</p>
                  <StatusBadge status={log.entityType} />
                </div>
                <p className="text-xs text-stone-500">
                  {log.actorName}
                  {log.details ? ` · ${log.details}` : ""}
                </p>
                <p className="text-[10px] text-stone-400">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function PendingCard({
  survey,
  onReview,
}: {
  survey: SurveyRow;
  onReview: (decision: "APPROVE" | "REJECT", reviewNote: string) => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function review(decision: "APPROVE" | "REJECT") {
    setBusy(true);
    await onReview(decision, note.trim());
    setBusy(false);
  }

  const flags = [
    survey.foodNeed && "food",
    survey.educationNeed && "education",
    survey.healthcareNeed && "healthcare",
    survey.hygieneNeed && "hygiene",
  ].filter(Boolean);

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-stone-900">{survey.communityName}</p>
          <p className="text-xs text-stone-500">{survey.locationText}</p>
        </div>
        <StatusBadge status={survey.status ?? "PENDING"} />
      </div>
      <p className="mt-2 text-sm text-stone-700">
        Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
      </p>
      <p className="mt-1 text-xs text-stone-500">
        {survey.households} households · {survey.children ?? 0} children · {survey.elderly ?? 0} elderly ·{" "}
        {survey.women ?? 0} women
      </p>
      {survey.livingConditions && (
        <p className="mt-1 text-xs text-stone-500">Conditions: {survey.livingConditions}</p>
      )}
      {flags.length > 0 && <p className="mt-1 text-xs text-amber-700">Flags: {flags.join(", ")}</p>}
      {survey.notes && <p className="mt-1 text-xs text-stone-500">Notes: {survey.notes}</p>}
      <p className="mt-1 text-[11px] text-stone-400">
        Submitted by {survey.submittedByName}
        {survey.latitude && survey.longitude ? ` · GPS ${survey.latitude.toFixed(3)}, ${survey.longitude.toFixed(3)}` : ""}
      </p>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
      />
      <div className="mt-2 flex gap-2">
        <button
          disabled={busy}
          onClick={() => review("APPROVE")}
          className="flex-1 rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Approve & prioritize
        </button>
        <button
          disabled={busy}
          onClick={() => review("REJECT")}
          className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
        >
          Reject
        </button>
      </div>
    </article>
  );
}
