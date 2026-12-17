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
    <article className={`rounded-2xl border border-stone-200 bg-white p-4 shadow-sm ${done ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg font-semibold text-stone-900">
          {pickup.quantity} {itemLabel(pickup.itemType).toLowerCase()}
        </p>
        <StatusBadge status={pickup.status ?? "OPEN"} />
      </div>

      {pickup.status === "CLAIMED" && pickup.needChanged && (
        <div role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-100 px-3 py-2 text-sm text-amber-900">
          <strong>Need changed.</strong>{" "}
          {need?.status === "CANCELLED"
            ? "The shelter cancelled this need. Release the pickup unless they told you otherwise."
            : `The shelter updated this need. Bring ${pickup.quantity}${pickup.quantity === 0 ? " (nothing needed now, release it)" : ""}.`}
        </div>
      )}

      {pickup.substituteFor && (
        <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
          Substitute allocation: requested {itemLabel(pickup.substituteFor).toLowerCase()}, allocated{" "}
          {itemLabel(pickup.itemType).toLowerCase()}.
        </div>
      )}

      <dl className="mt-3 grid grid-cols-[3rem_1fr] gap-y-1 text-sm">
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
            <dd className="font-mono text-xs font-semibold tracking-wider text-stone-700">{pickup.verificationCode}</dd>
          </>
        )}
        {done && (pickup.recipientName || pickup.deliveredAt) && (
          <>
            <dt className="text-stone-500">Proof</dt>
            <dd className="text-xs text-stone-500">
              {pickup.recipientName ? `Received by ${pickup.recipientName}` : "Delivered"}
              {pickup.deliveredAt ? ` · ${new Date(pickup.deliveredAt).toLocaleString()}` : ""}
            </dd>
          </>
        )}
      </dl>

      {children && <div className="mt-3 flex gap-2">{children}</div>}
    </article>
  );
}
