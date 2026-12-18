export function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string | number;
  tone?: "default" | "teal" | "amber";
}) {
  const tones = {
    default: "border-stone-200 bg-white",
    teal: "border-teal-200 bg-teal-50",
    amber: "border-amber-200 bg-amber-50",
  } as const;
  return (
    <div className={`rounded-2xl border p-3 shadow-sm ${tones[tone]}`}>
      <p className="text-[11px] font-medium text-stone-500">{label}</p>
      <p className="mt-0.5 text-xl font-bold tracking-tight text-stone-900">{value}</p>
    </div>
  );
}
