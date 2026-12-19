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
import { Icon, PageHeader, container } from "../site/ui";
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
        <PageHeader
          crumbs={[{ label: "Home", to: "/" }, { label: "Open app" }]}
          kicker="Preview build"
          title={
            <>
              Open the <em className="italic text-clay">Blanket Run board.</em>
            </>
          }
          lead="This preview runs the real role screens on sample data in your browser. Choose a role below to explore its workspace. In production, this is where you would sign in with Amazon Cognito."
        />

        <section className={`${container} grid gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-16`}>
          {/* Consent and preview notes */}
          <div className="space-y-8">
            <div>
              <p className="kicker">Before you continue</p>
              <h2 className="mt-2.5 font-display text-[1.8rem] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
                Four things to know.
              </h2>
              <ul className="mt-5 space-y-3.5 border-t border-ink/25 pt-5">
                {PREVIEW_POINTS.map((point) => (
                  <li key={point} className="flex gap-3 text-[13.5px] leading-relaxed text-ink-2">
                    <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-clay" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-line bg-paper-2 p-4 sm:p-5">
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
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span className="text-[12.5px] leading-relaxed text-ink-2">
                  <strong className="font-semibold text-ink">Mandatory:</strong> I agree to the{" "}
                  <a href="/terms" target="_blank" rel="noreferrer" className="link-underline">
                    Terms of Use
                  </a>{" "}
                  and acknowledge the{" "}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="link-underline">
                    Privacy Policy
                  </a>
                  . I understand this preview uses sample data in my browser.
                </span>
              </label>
              <p
                id="preview-consent-help"
                className="mt-2.5 pl-7 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted"
              >
                Tick the box to unlock the role previews
              </p>
            </div>

            {error && (
              <Notice text={error} tone="error" onDismiss={() => setError(null)} />
            )}

            <div className="border-l-2 border-clay bg-paper-2/70 px-4 py-4 text-[12.5px] leading-relaxed text-ink-2">
              <strong className="font-semibold text-ink">What happens in production?</strong> You sign
              in with your email through Amazon Cognito, choose one permanent role, and then work on the
              live board backed by AWS AppSync, Lambda and DynamoDB. Read{" "}
              <a href="/how-it-works" className="link-underline">
                how it works
              </a>{" "}
              or the{" "}
              <a href="/roles" className="link-underline">
                role guide
              </a>
              .
            </div>
          </div>

          {/* Role previews */}
          <div>
            <div className="flex items-end justify-between gap-4 border-b border-ink/25 pb-4">
              <div>
                <p className="kicker">Workspaces</p>
                <h2 className="mt-2 font-display text-[1.8rem] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
                  Choose a role to explore
                </h2>
              </div>
              <span className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                05 roles
              </span>
            </div>
            <p className="mt-3 text-[13px] text-muted">
              {agreed
                ? "You're all set — pick any workspace to open it."
                : "Role workspaces unlock once you confirm the mandatory consent above."}
            </p>

            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((account, index) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => enter(account)}
                  aria-disabled={!agreed}
                  className={`group flex w-full items-center gap-4 border bg-paper-2 p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 ${
                    agreed
                      ? "border-line hover:border-clay hover:bg-paper"
                      : "border-line opacity-70 hover:border-line-strong"
                  }`}
                >
                  <RoleIcon role={account.role} className="h-11 w-11" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-[14.5px] font-semibold text-ink">{account.label}</span>
                      <span className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted">
                        Preview account · {String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="mt-1 block text-[12px] leading-snug text-muted">
                      {account.blurb}
                    </span>
                    <span className="mt-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-clay-dark">
                      Continue as {account.name}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-8 w-8 shrink-0 place-items-center border transition ${
                      agreed
                        ? "border-ink/20 text-ink-2 group-hover:border-clay group-hover:text-clay-dark"
                        : "border-ink/10 text-muted/60"
                    }`}
                  >
                    <Icon name={agreed ? "arrow-right" : "lock"} className="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-dashed border-line-strong px-4 py-3">
              <p className="max-w-md text-[11.5px] leading-relaxed text-muted">
                Preview data lives in this browser. Clearing it restores the initial sample board.
              </p>
              <button
                type="button"
                onClick={() => resetDemoData()}
                className="btn btn-outline btn-sm shrink-0"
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
      <div className="border-b border-gold/60 bg-gold/[0.16] text-ink">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.09em] sm:px-6">
          <span>
            <strong className="font-semibold text-gold-dark">Preview build</strong> · sample data stays
            in this browser
          </span>
          <button
            type="button"
            onClick={() => resetDemoData()}
            className="uppercase tracking-[0.09em] underline underline-offset-2 transition hover:text-clay-dark"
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
