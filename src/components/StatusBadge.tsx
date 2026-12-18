const STYLES: Record<string, string> = {
  OPEN: "bg-emerald-100 text-emerald-800 ring-emerald-600/10",
  CLAIMED: "bg-amber-100 text-amber-900 ring-amber-600/10",
  DELIVERED: "bg-stone-200 text-stone-600 ring-stone-500/10",
  FILLED: "bg-sky-100 text-sky-800 ring-sky-600/10",
  CANCELLED: "bg-stone-200 text-stone-500 ring-stone-500/10",
  PENDING: "bg-amber-100 text-amber-900 ring-amber-600/10",
  VERIFIED: "bg-emerald-100 text-emerald-800 ring-emerald-600/10",
  REJECTED: "bg-red-100 text-red-800 ring-red-600/10",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${
        STYLES[status] ?? "bg-stone-200 text-stone-600 ring-stone-500/10"
      }`}
    >
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}
