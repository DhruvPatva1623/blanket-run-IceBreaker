type NoticeProps = {
  text: string;
  tone?: "info" | "error";
  onDismiss?: () => void;
};

export function Notice({ text, tone = "info", onDismiss }: NoticeProps) {
  const classes =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-teal-200 bg-teal-50 text-teal-900";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm shadow-sm ${classes}`}
    >
      <span className="leading-snug">{text}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 text-xs font-semibold opacity-60 hover:opacity-100">
          Dismiss
        </button>
      )}
    </div>
  );
}
