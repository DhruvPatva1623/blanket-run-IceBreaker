import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatCard } from "../components/StatCard";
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
    () =>
      [...board.auditLogs]
        .sort((a, b) => (b.timestamp ?? "").localeCompare(a.timestamp ?? ""))
        .slice(0, 12),
    [board.auditLogs],
  );

  const inTransit = board.pickups.filter(
    (p) => p.status === "OPEN" || p.status === "CLAIMED",
  ).length;
  const delivered = board.pickups.filter((p) => p.status === "DELIVERED").length;

  async function act(run: () => Promise<Outcome>) {
    const outcome = await run();
    setNotice(outcome);
    await board.refresh();
  }

  return (
    <section className="space-y-5">
      {notice && (
        <Notice
          text={notice.message}
          tone={notice.ok ? "info" : "error"}
          onDismiss={() => setNotice(null)}
        />
      )}
      {board.error && <Notice text={board.error} tone="error" />}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="Pending surveys" value={pending.length} tone="amber" />
        <StatCard label="Verified communities" value={verified.length} />
        <StatCard label="Pickups in progress" value={inTransit} tone="teal" />
        <StatCard label="Delivered" value={delivered} />
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-stone-900">Survey verification</h2>
          <span className="text-[11px] text-stone-400">{pending.length} waiting</span>
        </div>
        <p className="text-xs leading-relaxed text-stone-500">
          Approval requires a verification confirmation; rejection requires a short reason. Only
          verified surveys can be allocated stock.
        </p>
        {board.loading ? (
          <p className="text-center text-sm text-stone-500">Loading…</p>
        ) : pending.length === 0 ? (
          <EmptyState
            title="No surveys waiting"
            hint="New volunteer submissions appear here for approval."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {pending.map((survey) => (
              <PendingCard
                key={survey.id}
                survey={survey}
                onReview={(decision, reviewNote) =>
                  act(() =>
                    runAction(
                      client.mutations.reviewSurvey({
                        id: survey.id,
                        decision,
                        reviewNote: reviewNote || undefined,
                      }),
                    ),
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-stone-900">Prioritized communities</h2>
          <span className="text-[11px] text-stone-400">Ranked by vulnerability</span>
        </div>
        {verified.length === 0 ? (
          <EmptyState
            title="No verified communities yet"
            hint="Approve a survey to calculate its priority."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {verified.map((survey) => {
              const allocated = board.pickups
                .filter((p) => p.surveyId === survey.id)
                .reduce((sum, p) => sum + p.quantity, 0);
              const done = allocated >= survey.needQuantity;
              const pct = Math.min(100, Math.round((allocated / survey.needQuantity) * 100));
              return (
                <article
                  key={survey.id}
                  className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900">{survey.communityName}</p>
                      <p className="text-xs text-stone-500">{survey.locationText}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Priority {survey.priorityLevel ?? "—"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-stone-700">
                    Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
                    <span className="text-stone-400"> · score {survey.priorityScore ?? 0}</span>
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {survey.households} households · {survey.children ?? 0} children ·{" "}
                    {survey.elderly ?? 0} elderly · {survey.women ?? 0} women
                  </p>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>
                        Allocated {allocated} of {survey.needQuantity}
                        {allocated > survey.needQuantity ? " (incl. substitutes)" : ""}
                      </span>
                      <span className="font-semibold text-stone-700">{pct}%</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-teal-600 transition-[width]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 pt-0.5">
                    <button
                      disabled={done}
                      onClick={() =>
                        act(() => runAction(client.mutations.allocateSurvey({ surveyId: survey.id })))
                      }
                      className="flex-1 rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
                    >
                      {done
                        ? "Fully allocated"
                        : allocated > 0
                          ? "Allocate remaining"
                          : "Allocate resources"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-bold text-stone-900">Recent activity</h2>
        {audits.length === 0 ? (
          <EmptyState
            title="No activity yet"
            hint="Claim, delivery, survey and allocation actions are logged here."
          />
        ) : (
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <ol className="space-y-3">
              {audits.map((log) => (
                <li
                  key={log.id}
                  className="flex gap-3 border-b border-stone-100 pb-3 last:border-0 last:pb-0"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-500" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold tracking-wide text-stone-800">
                        {log.action.replaceAll("_", " ")}
                      </p>
                      <StatusBadge status={log.entityType} />
                    </div>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {log.actorName}
                      {log.details ? ` · ${log.details}` : ""}
                    </p>
                    <p className="mt-0.5 text-[10px] text-stone-400">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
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
  const [verified, setVerified] = useState(false);

  const noteTrimmed = note.trim();
  const canApprove = verified && !busy;
  const canReject = noteTrimmed.length >= 3 && !busy;

  async function review(decision: "APPROVE" | "REJECT") {
    if (decision === "APPROVE" && !verified) return;
    if (decision === "REJECT" && noteTrimmed.length < 3) return;
    setBusy(true);
    await onReview(decision, noteTrimmed);
    setBusy(false);
  }

  const flags = [
    survey.foodNeed && "food",
    survey.educationNeed && "education",
    survey.healthcareNeed && "healthcare",
    survey.hygieneNeed && "hygiene",
  ].filter(Boolean);

  return (
    <article className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-stone-900">{survey.communityName}</p>
          <p className="text-xs text-stone-500">{survey.locationText}</p>
        </div>
        <StatusBadge status={survey.status ?? "PENDING"} />
      </div>

      <p className="mt-3 text-sm font-medium text-stone-800">
        Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
      </p>
      <p className="mt-1 text-xs text-stone-500">
        {survey.households} households · {survey.children ?? 0} children · {survey.elderly ?? 0}{" "}
        elderly · {survey.women ?? 0} women
      </p>
      {survey.livingConditions && (
        <p className="mt-1 text-xs text-stone-500">Conditions: {survey.livingConditions}</p>
      )}
      {flags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {flags.map((flag) => (
            <span
              key={String(flag)}
              className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900"
            >
              {flag}
            </span>
          ))}
        </div>
      )}
      {survey.notes && <p className="mt-2 text-xs italic text-stone-500">“{survey.notes}”</p>}
      <p className="mt-2 text-[11px] text-stone-400">
        Submitted by {survey.submittedByName}
        {survey.latitude && survey.longitude
          ? ` · GPS ${survey.latitude.toFixed(3)}, ${survey.longitude.toFixed(3)}`
          : ""}
      </p>

      <div className="mt-auto pt-3">
        <label className="flex items-start gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2.5">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => setVerified(e.target.checked)}
            required
            aria-required="true"
            className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700"
          />
          <span className="text-[11px] leading-relaxed text-stone-600">
            <strong className="font-semibold text-stone-800">Mandatory verification.</strong> I reviewed
            this survey and confirm the details are accurate before it can drive allocation.
          </span>
        </label>
        <label className="mt-2 block">
          <span className="text-[11px] font-medium text-stone-600">
            Review note <span className="text-stone-400">(required to reject, optional to approve)</span>
          </span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="Reason for rejection or verification note"
            className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          />
        </label>
        <div className="mt-2 flex gap-2">
          <button
            disabled={!canApprove}
            onClick={() => review("APPROVE")}
            className="flex-1 rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Approve &amp; prioritize
          </button>
          <button
            disabled={!canReject}
            onClick={() => review("REJECT")}
            className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reject
          </button>
        </div>
        {(!verified || noteTrimmed.length < 3) && (
          <p className="mt-1.5 text-[11px] leading-snug text-stone-500">
            {!verified && "Tick the verification box to approve. "}
            {noteTrimmed.length < 3 && "Add a short reason (3+ characters) to enable rejecting."}
          </p>
        )}
      </div>
    </article>
  );
}
