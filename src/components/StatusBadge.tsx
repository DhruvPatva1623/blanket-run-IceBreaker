const STYLES: Record<string, string> = {
  OPEN: "border-pine/40 bg-pine/[0.08] text-pine-dark",
  CLAIMED: "border-gold/60 bg-gold/[0.16] text-gold-dark",
  DELIVERED: "border-navy/25 bg-navy/[0.07] text-navy",
  FILLED: "border-navy bg-navy text-paper-2",
  CANCELLED: "border-line-strong bg-paper-3 text-muted",
  PENDING: "border-gold/60 bg-gold/[0.16] text-gold-dark",
  VERIFIED: "border-pine/40 bg-pine/[0.08] text-pine-dark",
  REJECTED: "border-danger/40 bg-danger/[0.07] text-danger",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[2px] border px-1.5 py-[3px] font-mono text-[9.5px] font-semibold uppercase leading-none tracking-[0.1em] ${
        STYLES[status] ?? "border-line-strong bg-paper text-muted"
      }`}
    >
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}
