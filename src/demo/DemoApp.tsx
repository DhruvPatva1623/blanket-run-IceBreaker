import { useState } from "react";
import { Shell } from "../components/Shell";
import { BrandMark, RoleIcon } from "../components/Brand";
import { PointScreen } from "../screens/PointScreen";
import { ShelterScreen } from "../screens/ShelterScreen";
import { VolunteerScreen } from "../screens/VolunteerScreen";
import { DonorScreen } from "../screens/DonorScreen";
import { CoordinatorScreen } from "../screens/CoordinatorScreen";
import { DEMO_ACCOUNTS, resetDemoData, setDemoUser } from "./demoClient";

type Role = "POINT" | "SHELTER" | "VOLUNTEER" | "DONOR" | "COORDINATOR";

type DemoSession = {
  role: Role;
  userId: string;
  name: string;
};

const SESSION_KEY = "blanket-run-demo-session";

const HIGHLIGHTS = [
  { title: "Live board", text: "Stock, needs and pickups update across tabs." },
  { title: "Verified surveys", text: "Field data checked before it drives priority." },
  { title: "Delivery proof", text: "Codes, recipient names and timestamps." },
];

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

/** Temporary preview mode: pick a role and use the real screens on local data. */
export function DemoApp() {
  const [session, setSession] = useState<DemoSession | null>(() => {
    const stored = loadSession();
    if (stored) setDemoUser(stored.userId);
    return stored;
  });

  function enter(account: (typeof DEMO_ACCOUNTS)[number]) {
    setDemoUser(account.userId);
    const next: DemoSession = { role: account.role, userId: account.userId, name: account.name };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // Session persistence is optional.
    }
    setSession(next);
  }

  function signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage failures.
    }
    setSession(null);
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-stone-50 bg-[radial-gradient(1100px_520px_at_15%_-10%,#ccfbf1_0%,transparent_60%),radial-gradient(900px_480px_at_100%_0%,#fef3c7_0%,transparent_55%)]">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div>
              <p className="text-lg font-extrabold tracking-tight text-stone-900">Blanket Run</p>
              <p className="text-[11px] text-stone-500">Community logistics, coordinated</p>
            </div>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900">
            Preview mode
          </span>
        </header>

        <main className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-12">
          <section className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
              Donor to doorstep
            </p>
            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight text-stone-900 sm:text-5xl">
              Every blanket.
              <span className="block text-teal-700">Tracked end to end.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-stone-600">
              Blanket Run connects donors, collection points, shelters and volunteers. Inventory is
              live, community needs are verified, and every delivery leaves a record.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {["Live board", "Priority allocation", "Verified delivery", "Donor transparency"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-stone-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm"
                  >
                    {chip}
                  </span>
                ),
              )}
            </div>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-3">
              {[
                ["5", "roles"],
                ["9", "item types"],
                ["1", "shared board"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-stone-200 bg-white/70 p-3">
                  <dt className="text-[11px] text-stone-500">{label}</dt>
                  <dd className="mt-0.5 text-2xl font-black text-stone-900">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 grid gap-2 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} className="rounded-2xl border border-stone-200 bg-white/60 p-3">
                  <p className="text-xs font-bold text-stone-900">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-500">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:pt-2">
            <div className="rounded-3xl border border-stone-200 bg-white/90 p-4 shadow-xl shadow-stone-200/60 sm:p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-bold text-stone-900">Explore the interface</h2>
                <span className="text-[11px] text-stone-400">Pick any role</span>
              </div>

              <div className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.role}
                    onClick={() => enter(account)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 text-left transition hover:border-teal-500 hover:bg-teal-50/40 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
                  >
                    <RoleIcon role={account.role} className="h-11 w-11" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-stone-900">{account.label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-stone-500">
                        {account.blurb}
                      </span>
                      <span className="mt-1 block text-[11px] font-medium text-teal-700">
                        Continue as {account.name}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-stone-200 text-stone-400 transition group-hover:border-teal-300 group-hover:text-teal-700"
                    >
                      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                        <path
                          d="m9 6 6 6-6 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-3 text-[11px] leading-relaxed text-teal-900">
              <strong>Tip:</strong> open this page in a second tab and pick another role. Claims,
              stock changes, surveys and deliveries appear live in both tabs.
            </div>
          </section>
        </main>

        <footer className="border-t border-stone-200/80 bg-white/50">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-4 text-[11px] text-stone-500 sm:flex-row sm:px-8">
            <p>
              Temporary preview mode · runs on local browser data, no AWS backend needed.
            </p>
            <button
              onClick={() => resetDemoData()}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-600 transition hover:border-stone-400"
            >
              Reset preview data
            </button>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 bg-amber-100 px-4 py-1.5 text-[11px] text-amber-900 sm:px-6">
        <span>Preview mode · local demo data</span>
        <button onClick={() => resetDemoData()} className="font-semibold underline">
          Reset data
        </button>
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
