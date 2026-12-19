import type { ReactNode } from "react";
import { StatusBadge } from "./StatusBadge";
import { itemLabel, type NeedRow, type PickupRow, type PointRow } from "../lib/types";

type PickupCardProps = {
  pickup: PickupRow;
  point?: PointRow;
  need?: NeedRow;
  children?: ReactNode;
};

/** Item, quantity, from, to, status; plus whatever buttons the caller passes. */
export function PickupCard({ pickup, point, need, children }: PickupCardProps) {
  const done = pickup.status === "DELIVERED";
  return (
    <article
      className={`flex h-full flex-col border border-line bg-paper-2 p-4 sm:p-5 ${
        done ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[1.5rem] font-medium leading-tight tracking-[-0.015em] text-ink">
            {pickup.quantity} {itemLabel(pickup.itemType).toLowerCase()}
          </p>
          {pickup.surveyId && (
            <span className="mt-2 inline-flex border border-clay/40 bg-clay/[0.06] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-clay-dark">
              Community allocation
            </span>
          )}
        </div>
        <StatusBadge status={pickup.status ?? "OPEN"} />
      </div>

      {pickup.status === "CLAIMED" && pickup.needChanged && (
        <div
          role="alert"
          className="mt-4 border-l-2 border-gold bg-gold/[0.13] px-3 py-2.5 text-[12.5px] leading-snug text-ink-2"
        >
          <strong className="font-semibold text-ink">Need changed.</strong>{" "}
          {need?.status === "CANCELLED"
            ? "The shelter cancelled this need. Release the pickup unless they told you otherwise."
            : `The shelter updated this need. Bring ${pickup.quantity}${
                pickup.quantity === 0 ? " (nothing needed now, release it)" : ""
              }.`}
        </div>
      )}

      {pickup.substituteFor && (
        <div className="mt-4 border-l-2 border-navy bg-navy/[0.05] px-3 py-2.5 text-[12px] leading-snug text-ink-2">
          Substitute allocation: requested {itemLabel(pickup.substituteFor).toLowerCase()}, allocated{" "}
          {itemLabel(pickup.itemType).toLowerCase()}.
        </div>
      )}

      <dl className="mt-4 grid grid-cols-[2.75rem_1fr] gap-y-2 border-t border-dashed border-line pt-3.5 text-[13px]">
        <dt className="pt-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.09em] text-muted">
          From
        </dt>
        <dd className="text-ink">
          {point?.name ?? "Unknown point"}
          {point?.locationText && (
            <span className="block text-[11.5px] text-muted">{point.locationText}</span>
          )}
        </dd>
        <dt className="pt-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.09em] text-muted">
          To
        </dt>
        <dd className="text-ink">{need?.shelterName ?? "Unknown shelter"}</dd>
        {pickup.status === "CLAIMED" && pickup.verificationCode && (
          <>
            <dt className="pt-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.09em] text-muted">
              Code
            </dt>
            <dd>
              <span className="inline-flex border border-ink/20 bg-paper px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-ink">
                {pickup.verificationCode}
              </span>
            </dd>
          </>
        )}
        {done && (pickup.recipientName || pickup.deliveredAt) && (
          <>
            <dt className="pt-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.09em] text-muted">
              Proof
            </dt>
            <dd className="text-[11.5px] leading-snug text-muted">
              {pickup.recipientName ? `Received by ${pickup.recipientName}` : "Delivered"}
              {pickup.deliveredAt ? ` · ${new Date(pickup.deliveredAt).toLocaleString()}` : ""}
            </dd>
          </>
        )}
      </dl>

      {children && <div className="mt-auto flex gap-2 pt-4">{children}</div>}
    </article>
  );
}
