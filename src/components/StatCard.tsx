export function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string | number;
  tone?: "default" | "teal" | "amber";
}) {
  const border = tone === "amber" ? "border-gold" : tone === "teal" ? "border-clay" : "border-ink/25";
  return (
    <div className={`border border-line border-l-2 ${border} bg-paper-2 px-4 py-3`}>
      <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.11em] text-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-[1.85rem] font-medium leading-none tracking-[-0.02em] text-ink">
        {value}
      </p>
    </div>
  );
}
