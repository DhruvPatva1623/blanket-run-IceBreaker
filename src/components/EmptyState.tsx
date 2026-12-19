export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="border border-dashed border-line-strong bg-paper-2/70 px-6 py-9 text-center">
      <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-9 bg-clay/70" />
      <p className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em] text-ink">
        {title}
      </p>
      {hint && (
        <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-muted">{hint}</p>
      )}
    </div>
  );
}
