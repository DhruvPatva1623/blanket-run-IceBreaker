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
    <section className="space-y-7">
      {notice && (
        <Notice
          text={notice.message}
          tone={notice.ok ? "info" : "error"}
          onDismiss={() => setNotice(null)}
        />
      )}
      {board.error && <Notice text={board.error} tone="error" />}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatCard label="Pending surveys" value={pending.length} tone="amber" />
        <StatCard label="Verified communities" value={verified.length} />
        <StatCard label="Pickups in progress" value={inTransit} tone="teal" />
        <StatCard label="Delivered" value={delivered} />
      </div>

      {/* Survey verification */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.018em] text-ink">
            Survey verification
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            {pending.length} waiting
          </span>
        </div>
        <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-muted">
          Approval requires a verification confirmation; rejection requires a short reason. Only
          verified surveys can be allocated stock.
        </p>

        <div className="mt-4">
          {board.loading ? (
            <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              Loading…
            </p>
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
      </div>

      {/* Prioritized communities */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.018em] text-ink">
            Prioritized communities
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            Ranked by vulnerability
          </span>
        </div>

        <div className="mt-4">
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
                  <article key={survey.id} className="flex flex-col border border-line bg-paper-2 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-[1.4rem] font-medium leading-tight tracking-[-0.012em] text-ink">
                          {survey.communityName}
                        </p>
                        <p className="mt-0.5 text-[12px] text-muted">{survey.locationText}</p>
                      </div>
                      <span className="shrink-0 bg-navy px-2 py-1 font-mono text-[9.5px] font-semibold uppercase leading-none tracking-[0.08em] text-paper-2">
                        Priority {survey.priorityLevel ?? "—"}
                      </span>
                    </div>

                    <p className="mt-3.5 text-[13.5px] text-ink-2">
                      Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
                      <span className="text-muted"> · score {survey.priorityScore ?? 0}</span>
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                      {survey.households} households · {survey.children ?? 0} children ·{" "}
                      {survey.elderly ?? 0} elderly · {survey.women ?? 0} women
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
                        <span>
                          Allocated {allocated} of {survey.needQuantity}
                          {allocated > survey.needQuantity ? " (incl. substitutes)" : ""}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-ink">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden bg-paper-3">
                        <div className="h-full bg-clay" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="mt-4 pt-0.5">
                      <button
                        type="button"
                        disabled={done}
                        onClick={() =>
                          act(() => runAction(client.mutations.allocateSurvey({ surveyId: survey.id })))
                        }
                        className="btn btn-primary btn-sm w-full"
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
      </div>

      {/* Recent activity */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.018em] text-ink">
            Recent activity
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            Audit trail
          </span>
        </div>
        <div className="mt-4">
          {audits.length === 0 ? (
            <EmptyState
              title="No activity yet"
              hint="Claim, delivery, survey and allocation actions are logged here."
            />
          ) : (
            <div className="border border-line bg-paper-2 px-4 sm:px-5">
              <ol>
                {audits.map((log) => (
                  <li
                    key={log.id}
                    className="flex gap-3 border-b border-line py-3.5 last:border-b-0"
                  >
                    <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-clay" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-2">
                          {log.action.replaceAll("_", " ")}
                        </p>
                        <StatusBadge status={log.entityType} />
                      </div>
                      <p className="mt-1 text-[12.5px] leading-snug text-ink-2">
                        {log.actorName}
                        {log.details ? ` · ${log.details}` : ""}
                      </p>
                      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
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
    <article className="flex flex-col border border-line bg-paper-2 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-[1.4rem] font-medium leading-tight tracking-[-0.012em] text-ink">
            {survey.communityName}
          </p>
          <p className="mt-0.5 text-[12px] text-muted">{survey.locationText}</p>
        </div>
        <StatusBadge status={survey.status ?? "PENDING"} />
      </div>

      <p className="mt-3.5 text-[13.5px] font-medium text-ink">
        Needs {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
      </p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
        {survey.households} households · {survey.children ?? 0} children · {survey.elderly ?? 0}{" "}
        elderly · {survey.women ?? 0} women
      </p>
      {survey.livingConditions && (
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
          Conditions: {survey.livingConditions}
        </p>
      )}
      {flags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {flags.map((flag) => (
            <span
              key={String(flag)}
              className="border border-gold/60 bg-gold/[0.12] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-gold-dark"
            >
              {flag}
            </span>
          ))}
        </div>
      )}
      {survey.notes && (
        <p className="mt-2.5 border-l-2 border-line-strong pl-3 text-[12px] italic leading-relaxed text-muted">
          “{survey.notes}”
        </p>
      )}
      <p className="mt-3 font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.06em] text-muted">
        {survey.submittedByName}
        {survey.latitude && survey.longitude
          ? ` · GPS ${survey.latitude.toFixed(3)}, ${survey.longitude.toFixed(3)}`
          : ""}
      </p>

      <div className="mt-auto pt-4">
        <label className="flex items-start gap-2 border border-line bg-paper p-2.5">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => setVerified(e.target.checked)}
            required
            aria-required="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span className="text-[11.5px] leading-relaxed text-ink-2">
            <strong className="font-semibold text-ink">Mandatory verification.</strong> I reviewed this
            survey and confirm the details are accurate before it can drive allocation.
          </span>
        </label>
        <label className="mt-3 block">
          <span className="field-label">
            Review note <span className="normal-case tracking-normal text-muted">(required to reject, optional to approve)</span>
          </span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="Reason for rejection or verification note"
            className="field-input py-1.5 text-xs"
          />
        </label>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={!canApprove}
            onClick={() => review("APPROVE")}
            className="btn btn-primary btn-sm flex-1"
          >
            Approve &amp; prioritize
          </button>
          <button
            type="button"
            disabled={!canReject}
            onClick={() => review("REJECT")}
            className="rounded-[3px] border border-danger/40 px-3 py-2 text-[12.5px] font-semibold text-danger transition hover:bg-danger hover:text-paper-2 disabled:opacity-40"
          >
            Reject
          </button>
        </div>
        {(!verified || noteTrimmed.length < 3) && (
          <p className="mt-2 text-[11px] leading-snug text-muted">
            {!verified && "Tick the verification box to approve. "}
            {noteTrimmed.length < 3 && "Add a short reason (3+ characters) to enable rejecting."}
          </p>
        )}
      </div>
    </article>
  );
}
