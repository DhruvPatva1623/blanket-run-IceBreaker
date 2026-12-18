export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-8 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-stone-100 text-stone-400">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M5 8.5c2.8-2 4.8-2 7 0s4.2 2 7 0M5 12.5c2.8-2 4.8-2 7 0s4.2 2 7 0M5 16.5c2.8-2 4.8-2 7 0s4.2 2 7 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="mt-2 text-sm font-semibold text-stone-700">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-stone-500">{hint}</p>}
    </div>
  );
}
