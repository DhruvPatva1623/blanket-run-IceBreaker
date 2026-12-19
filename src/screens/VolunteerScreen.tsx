import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard } from "../hooks/useBoard";
import { PickupCard } from "../components/PickupCard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatCard } from "../components/StatCard";
import { SurveyPanel } from "../components/SurveyPanel";

type Tab = "open" | "mine" | "surveys";

export function VolunteerScreen({ userId }: { userId: string }) {
  const board = useBoard();
  const [tab, setTab] = useState<Tab>("open");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Outcome | null>(null);

  const open = useMemo(
    () =>
      board.pickups.filter((p) => p.status === "OPEN" && board.needById.get(p.needId)?.status === "OPEN"),
    [board.pickups, board.needById],
  );
  const mine = useMemo(
    () =>
      board.pickups
        .filter((p) => p.claimedBy === userId && (p.status === "CLAIMED" || p.status === "DELIVERED"))
        // Active first, then delivered.
        .sort((a, b) => Number(a.status === "DELIVERED") - Number(b.status === "DELIVERED")),
    [board.pickups, userId],
  );
  const activeMine = mine.filter((p) => p.status === "CLAIMED").length;
  const deliveredMine = mine.filter((p) => p.status === "DELIVERED").length;
  const mySurveys = board.surveys.filter((survey) => survey.submittedBy === userId).length;

  async function act(pickupId: string, run: () => Promise<Outcome>) {
    setBusyId(pickupId);
    const outcome = await run();
    setBusyId(null);
    setNotice(outcome);
    // ALREADY_TAKEN and friends: show the message, then reload the list.
    await board.refresh();
    if (outcome.ok && tab === "open") setTab("mine");
  }

  const claim = (id: string) => act(id, () => runAction(client.mutations.claimPickup({ pickupId: id })));
  const release = (id: string) => act(id, () => runAction(client.mutations.releasePickup({ pickupId: id })));
  const deliver = (id: string) => {
    const recipientName = window.prompt("Recipient / community representative name (for delivery acknowledgement):");
    if (recipientName === null) return;
    act(id, () =>
      runAction(client.mutations.markDelivered({ pickupId: id, recipientName: recipientName.trim() || undefined })),
    );
  };

  const list = tab === "open" ? open : mine;

  const tabs: [Tab, string][] = [
    ["open", `Open (${open.length})`],
    ["mine", `My pickups (${activeMine})`],
    ["surveys", `Surveys (${mySurveys})`],
  ];

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatCard label="Open pickups" value={open.length} tone="teal" />
        <StatCard label="Active claims" value={activeMine} tone={activeMine > 0 ? "amber" : "default"} />
        <StatCard label="Delivered" value={deliveredMine} />
        <StatCard label="Your surveys" value={mySurveys} />
      </div>

      <div role="tablist" aria-label="Volunteer workspace" className="grid grid-cols-3 border-b border-ink/25">
        {tabs.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`relative -mb-px py-3 text-[12.5px] font-semibold transition ${
              tab === value
                ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-clay"
                : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />
      )}
      {board.error && <Notice text={board.error} tone="error" />}

      {tab === "surveys" ? (
        <SurveyPanel userId={userId} />
      ) : board.loading ? (
        <p className="py-8 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          Loading…
        </p>
      ) : list.length === 0 ? (
        tab === "open" ? (
          <EmptyState title="Nothing to pick up right now" hint="New pickups appear here as soon as a need is matched." />
        ) : (
          <EmptyState title="You haven't claimed anything yet" hint="Claim a pickup from the Open tab." />
        )
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((pickup) => {
            const busy = busyId === pickup.id;
            return (
              <PickupCard
                key={pickup.id}
                pickup={pickup}
                point={board.pointById.get(pickup.pointId)}
                need={board.needById.get(pickup.needId)}
              >
                {pickup.status === "OPEN" && (
                  <button type="button" disabled={busy} onClick={() => claim(pickup.id)} className="btn btn-primary btn-sm flex-1">
                    {busy ? "Claiming…" : "Claim"}
                  </button>
                )}
                {pickup.status === "CLAIMED" && (
                  <>
                    <button type="button" disabled={busy} onClick={() => deliver(pickup.id)} className="btn btn-ink btn-sm flex-1">
                      {busy ? "Saving…" : "Delivered"}
                    </button>
                    <button type="button" disabled={busy} onClick={() => release(pickup.id)} className="btn btn-outline btn-sm">
                      Release
                    </button>
                  </>
                )}
              </PickupCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
