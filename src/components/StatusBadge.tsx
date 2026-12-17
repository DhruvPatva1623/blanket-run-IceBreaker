const STYLES: Record<string, string> = {
  OPEN: "bg-emerald-100 text-emerald-800",
  CLAIMED: "bg-amber-100 text-amber-900",
  DELIVERED: "bg-stone-200 text-stone-600",
  FILLED: "bg-sky-100 text-sky-800",
  CANCELLED: "bg-stone-200 text-stone-500",
  PENDING: "bg-amber-100 text-amber-900",
  VERIFIED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        STYLES[status] ?? "bg-stone-200 text-stone-600"
      }`}
    >
      {status.toLowerCase()}
    </span>
  );
}
