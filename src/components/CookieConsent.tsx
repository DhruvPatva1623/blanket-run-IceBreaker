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
        className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white/98 p-4 shadow-2xl shadow-stone-900/15 backdrop-blur sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
              <path d="M12 3.5a8.5 8.5 0 1 0 8.4 9.8 3.2 3.2 0 0 1-4.2-4.2A3.2 3.2 0 0 1 12 3.5Z" strokeLinejoin="round" />
              <circle cx="9" cy="10" r="0.9" fill="currentColor" stroke="none" />
              <circle cx="12.5" cy="14.5" r="0.9" fill="currentColor" stroke="none" />
              <circle cx="8" cy="15" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">Cookies &amp; local storage</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-[13px]">
              We use essential browser storage to keep you signed in, run the live board and remember
              this choice. Optional analytics help us understand which pages are useful and are only
              enabled with your consent. We do not use advertising cookies. Read our{" "}
              <Link to="/cookies" className="font-semibold text-teal-700 underline underline-offset-2">
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="font-semibold text-teal-700 underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <label className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2">
                <input type="checkbox" checked disabled className="mt-0.5 h-4 w-4 accent-teal-700" />
                <span className="text-xs leading-snug text-stone-600">
                  <span className="block font-semibold text-stone-800">Essential (always on)</span>
                  Sign-in, security and your cookie choice.
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-stone-200 bg-white px-3 py-2 transition hover:border-teal-300">
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(event) => setAnalytics(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-teal-700"
                />
                <span className="text-xs leading-snug text-stone-600">
                  <span className="block font-semibold text-stone-800">Analytics (optional)</span>
                  Aggregate page usage. Off unless you allow it.
                </span>
              </label>
            </div>

            <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-stone-500">
                {reopened ? "You can change this choice at any time from the footer." : "Choose what you're comfortable with."}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => choose(false)}
                  className="flex-1 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 sm:flex-none"
                >
                  Essential only
                </button>
                <button
                  type="button"
                  onClick={() => choose(analytics)}
                  className="flex-1 rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 sm:flex-none"
                >
                  Save preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
