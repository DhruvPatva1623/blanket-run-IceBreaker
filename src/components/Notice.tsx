type NoticeProps = {
  text: string;
  tone?: "info" | "error";
  onDismiss?: () => void;
};

export function Notice({ text, tone = "info", onDismiss }: NoticeProps) {
  const error = tone === "error";
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 border-l-2 py-2.5 pl-3.5 pr-3 text-[13px] leading-snug text-ink ${
        error ? "border-danger bg-danger/[0.07]" : "border-pine bg-pine/[0.07]"
      }`}
    >
      <span>{text}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted transition hover:text-ink"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
