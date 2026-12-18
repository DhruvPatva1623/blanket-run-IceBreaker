import { useRef, useState } from "react";
import { Shell } from "../components/Shell";
import { Notice } from "../components/Notice";
import { RoleIcon } from "../components/Brand";
import { PointScreen } from "../screens/PointScreen";
import { ShelterScreen } from "../screens/ShelterScreen";
import { VolunteerScreen } from "../screens/VolunteerScreen";
import { DonorScreen } from "../screens/DonorScreen";
import { CoordinatorScreen } from "../screens/CoordinatorScreen";
import { SiteLayout } from "../site/SiteLayout";
import { Breadcrumbs, Icon, container } from "../site/ui";
import { DEMO_ACCOUNTS, resetDemoData, setDemoUser } from "./demoClient";

type Role = "POINT" | "SHELTER" | "VOLUNTEER" | "DONOR" | "COORDINATOR";

type DemoSession = {
  role: Role;
  userId: string;
  name: string;
};

const SESSION_KEY = "blanket-run-demo-session";

function loadSession(): DemoSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as DemoSession;
    if (!DEMO_ACCOUNTS.some((account) => account.userId === session.userId)) return null;
    return session;
  } catch {
    return null;
  }
}

const PREVIEW_POINTS = [
  "Pick any role — no AWS account or sign-up needed.",
  "Sample data is stored in this browser only and is never sent to a server.",
  "Open the page in a second tab and pick another role to watch the board update live.",
  "Reset to the original sample data at any time from the preview banner.",
];

/**
 * Preview build entry (/app when no real backend is configured).
 * Signed-out visitors see the official site chrome and must accept the Terms
 * and Privacy Policy before exploring a preview role.
 */
export function DemoApp() {
  const [session, setSession] = useState<DemoSession | null>(() => {
    const stored = loadSession();
    if (stored) setDemoUser(stored.userId);
    return stored;
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  function enter(account: (typeof DEMO_ACCOUNTS)[number]) {
    if (!agreed) {
      setError("Please confirm that you agree to the Terms of Use and Privacy Policy before continuing.");
      consentRef.current?.focus();
      return;
    }
    setError(null);
    setDemoUser(account.userId);
    const next: DemoSession = { role: account.role, userId: account.userId, name: account.name };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // Session persistence is optional.
    }
    setSession(next);
    window.scrollTo({ top: 0 });
  }

  function signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage failures.
    }
    setAgreed(false);
    setSession(null);
    window.scrollTo({ top: 0 });
  }

  if (!session) {
    return (
      <SiteLayout>
        <section className="border-b border-stone-200 bg-stone-50 bg-[radial-gradient(900px_420px_at_15%_-20%,#ccfbf1_0%,transparent_60%)]">
          <div className={`${container} py-10 sm:py-14`}>
            <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Open app" }]} />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-900">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Preview build
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
                Open the <span className="text-teal-700">Blanket Run board.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
                This preview runs the real role screens on sample data in your browser. Choose a role
                below to explore its workspace. In production, this is where you would sign in with
                Amazon Cognito.
              </p>
            </div>
          </div>
        </section>

        <section className={`${container} grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-14`}>
          {/* Consent and preview notes */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-stone-900">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon name="lock" className="h-4 w-4" />
                </span>
                Before you continue
              </h2>

              <ul className="mt-4 space-y-2.5">
                {PREVIEW_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-600">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <label className="flex items-start gap-3">
                  <input
                    ref={consentRef}
                    type="checkbox"
                    checked={agreed}
                    onChange={(event) => {
                      setAgreed(event.target.checked);
                      if (event.target.checked) setError(null);
                    }}
                    aria-required="true"
                    aria-describedby="preview-consent-help"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700"
                  />
                  <span className="text-xs leading-relaxed text-stone-700">
                    <strong className="font-semibold text-stone-900">Mandatory:</strong> I agree to the{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-teal-700 underline underline-offset-2"
                    >
                      Terms of Use
                    </a>{" "}
                    and acknowledge the{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-teal-700 underline underline-offset-2"
                    >
                      Privacy Policy
                    </a>
                    . I understand this preview uses sample data in my browser.
                  </span>
                </label>
                <p id="preview-consent-help" className="mt-2 text-[11px] text-stone-500">
                  Tick the box to unlock the role previews.
                </p>
              </div>

              {error && (
                <div className="mt-3">
                  <Notice text={error} tone="error" onDismiss={() => setError(null)} />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-900">
              <strong className="font-semibold">What happens in production?</strong> You sign in with
              your email through Amazon Cognito, choose one permanent role, and then work on the live
              board backed by AWS AppSync, Lambda and DynamoDB. Read{" "}
              <a href="/how-it-works" className="font-semibold underline underline-offset-2">
                how it works
              </a>{" "}
              or the{" "}
              <a href="/roles" className="font-semibold underline underline-offset-2">
                role guide
              </a>
              .
            </div>
          </div>

          {/* Role previews */}
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-black tracking-tight text-stone-900">
                Choose a role to explore
              </h2>
              <span className="text-[11px] text-stone-500">5 preview workspaces</span>
            </div>
            <p className="mt-1 text-sm text-stone-600">
              {agreed
                ? "You're all set — pick any workspace to open it."
                : "Role workspaces unlock once you confirm the mandatory consent above."}
            </p>

            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => enter(account)}
                  aria-disabled={!agreed}
                  className={`group flex w-full items-center gap-3.5 rounded-2xl border bg-white p-4 text-left shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
                    agreed
                      ? "border-stone-200 hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
                      : "border-stone-200 opacity-70 hover:border-stone-300"
                  }`}
                >
                  <RoleIcon role={account.role} className="h-12 w-12" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-stone-900">{account.label}</span>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
                        Preview account
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-stone-600">{account.blurb}</span>
                    <span className="mt-1.5 block text-[11px] font-semibold text-teal-700">
                      Continue as {account.name}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition ${
                      agreed
                        ? "border-stone-200 text-stone-400 group-hover:border-teal-300 group-hover:text-teal-700"
                        : "border-stone-200 text-stone-300"
                    }`}
                  >
                    <Icon name={agreed ? "arrow-right" : "lock"} className="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
              <p className="text-[11px] leading-relaxed text-stone-600">
                Preview data lives in this browser. Clearing it restores the initial sample board.
              </p>
              <button
                type="button"
                onClick={() => resetDemoData()}
                className="shrink-0 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:border-stone-400"
              >
                Reset preview data
              </button>
            </div>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <>
      <div className="border-b border-amber-200 bg-amber-100 text-amber-900">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
          <span>
            <strong className="font-semibold">Preview build</strong> · sample data stays in this
            browser.
          </span>
          <button
            type="button"
            onClick={() => resetDemoData()}
            className="font-semibold underline underline-offset-2"
          >
            Reset preview data
          </button>
        </div>
      </div>
      <Shell role={session.role} name={session.name} onSignOut={signOut}>
        {session.role === "POINT" && <PointScreen userId={session.userId} displayName={session.name} />}
        {session.role === "SHELTER" && (
          <ShelterScreen userId={session.userId} displayName={session.name} />
        )}
        {session.role === "VOLUNTEER" && <VolunteerScreen userId={session.userId} />}
        {session.role === "DONOR" && <DonorScreen userId={session.userId} displayName={session.name} />}
        {session.role === "COORDINATOR" && <CoordinatorScreen />}
      </Shell>
    </>
  );
}
