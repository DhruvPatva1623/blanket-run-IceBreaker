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
      className={`flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm ${
        done ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold tracking-tight text-stone-900">
            {pickup.quantity} {itemLabel(pickup.itemType).toLowerCase()}
          </p>
          {pickup.surveyId && (
            <span className="mt-1 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
              Community allocation
            </span>
          )}
        </div>
        <StatusBadge status={pickup.status ?? "OPEN"} />
      </div>

      {pickup.status === "CLAIMED" && pickup.needChanged && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-amber-300 bg-amber-100 px-3 py-2 text-sm text-amber-900"
        >
          <strong>Need changed.</strong>{" "}
          {need?.status === "CANCELLED"
            ? "The shelter cancelled this need. Release the pickup unless they told you otherwise."
            : `The shelter updated this need. Bring ${pickup.quantity}${
                pickup.quantity === 0 ? " (nothing needed now, release it)" : ""
              }.`}
        </div>
      )}

      {pickup.substituteFor && (
        <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-snug text-sky-900">
          Substitute allocation: requested {itemLabel(pickup.substituteFor).toLowerCase()},
          allocated {itemLabel(pickup.itemType).toLowerCase()}.
        </div>
      )}

      <dl className="mt-3 grid grid-cols-[3rem_1fr] gap-y-1.5 text-sm">
        <dt className="text-stone-500">From</dt>
        <dd className="text-stone-800">
          {point?.name ?? "Unknown point"}
          {point?.locationText && <span className="block text-xs text-stone-500">{point.locationText}</span>}
        </dd>
        <dt className="text-stone-500">To</dt>
        <dd className="text-stone-800">{need?.shelterName ?? "Unknown shelter"}</dd>
        {pickup.status === "CLAIMED" && pickup.verificationCode && (
          <>
            <dt className="text-stone-500">Code</dt>
            <dd>
              <span className="inline-flex rounded-lg border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-xs font-bold tracking-widest text-stone-800">
                {pickup.verificationCode}
              </span>
            </dd>
          </>
        )}
        {done && (pickup.recipientName || pickup.deliveredAt) && (
          <>
            <dt className="text-stone-500">Proof</dt>
            <dd className="text-xs leading-snug text-stone-500">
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
