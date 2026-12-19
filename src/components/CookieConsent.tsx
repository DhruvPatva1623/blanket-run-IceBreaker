import { useEffect, useState } from "react";
import { Link } from "../router";

/**
 * Essential storage is always on (sign-in session, security, remembering this
 * choice). Optional analytics are off until the visitor explicitly opts in.
 */
const STORAGE_KEY = "blanket-run-cookie-consent";
const OPEN_EVENT = "blanket-run:open-cookie-settings";

type ConsentRecord = {
  version: 1;
  essential: true;
  analytics: boolean;
  updatedAt: string;
};

export function readConsent(): ConsentRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentRecord;
    if (parsed?.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveConsent(analytics: boolean) {
  const record: ConsentRecord = {
    version: 1,
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Private browsing or blocked storage: the choice simply lasts for this page view.
  }
  return record;
}

/** Lets any page (for example the footer's "Cookie settings") reopen the panel. */
export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const stored = readConsent();
    if (!stored) {
      setOpen(true);
    } else {
      setAnalytics(stored.analytics);
    }

    function handleOpen() {
      const current = readConsent();
      setAnalytics(current?.analytics ?? false);
      setReopened(Boolean(current));
      setOpen(true);
    }

    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, []);

  if (!open) return null;

  function choose(value: boolean) {
    saveConsent(value);
    setAnalytics(value);
    setOpen(false);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5">
      <div
        role="region"
        aria-label="Cookie and storage preferences"
        className="pointer-events-auto mx-auto max-w-3xl overflow-hidden border border-ink/25 bg-paper-2 shadow-[6px_6px_0_0_rgba(28,27,24,0.85)]"
      >
        <div aria-hidden="true" className="weave" />
        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="kicker">Privacy choices</p>
              <h2 className="mt-1.5 font-display text-[1.5rem] font-medium leading-none tracking-[-0.015em] text-ink">
                Cookies &amp; local storage
              </h2>
            </div>
            <span
              aria-hidden="true"
              className="hidden h-8 w-8 shrink-0 items-center justify-center border border-line text-clay-dark sm:flex"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
                <path d="M12 3.5a8.5 8.5 0 1 0 8.4 9.8 3.2 3.2 0 0 1-4.2-4.2A3.2 3.2 0 0 1 12 3.5Z" strokeLinejoin="round" />
                <circle cx="9" cy="10" r="0.9" fill="currentColor" stroke="none" />
                <circle cx="12.5" cy="14.5" r="0.9" fill="currentColor" stroke="none" />
                <circle cx="8" cy="15" r="0.9" fill="currentColor" stroke="none" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed text-ink-2">
            We use essential browser storage to keep you signed in, run the live board and remember this
            choice. Optional analytics help us understand which pages are useful and are only enabled
            with your consent. We do not use advertising cookies. Read our{" "}
            <Link to="/cookies" className="link-underline">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="link-underline">
              Privacy Policy
            </Link>
            .
          </p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <label className="flex items-start gap-2.5 border border-line bg-paper px-3.5 py-3">
              <input type="checkbox" checked disabled className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="text-[12px] leading-snug text-muted">
                <span className="block font-semibold text-ink">Essential (always on)</span>
                Sign-in, security and your cookie choice.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2.5 border border-line bg-paper-2 px-3.5 py-3 transition hover:border-clay/60">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span className="text-[12px] leading-snug text-muted">
                <span className="block font-semibold text-ink">Analytics (optional)</span>
                Aggregate page usage. Off unless you allow it.
              </span>
            </label>
          </div>

          <div className="mt-4 flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              {reopened ? "Change this anytime from the footer" : "Choose what you're comfortable with"}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={() => choose(false)} className="btn btn-outline btn-sm flex-1 sm:flex-none">
                Essential only
              </button>
              <button type="button" onClick={() => choose(analytics)} className="btn btn-primary btn-sm flex-1 sm:flex-none">
                Save preferences
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
