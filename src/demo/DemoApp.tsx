import { useState } from "react";
import { Shell } from "../components/Shell";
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
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-3 bg-stone-100 p-6">
        <div className="rounded-xl border border-amber-300 bg-amber-100 px-3 py-2 text-xs text-amber-900">
          Temporary preview mode — runs on local browser data, no AWS backend needed.
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Blanket Run</h1>
        <p className="-mt-1 mb-2 text-sm text-stone-500">Choose who you want to be to explore the current screens.</p>

        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.role}
            onClick={() => enter(account)}
            className="rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-600 hover:ring-2 hover:ring-teal-100"
          >
            <span className="block font-semibold text-stone-900">{account.label}</span>
            <span className="mt-0.5 block text-sm text-stone-500">{account.blurb}</span>
            <span className="mt-1.5 block text-xs font-medium text-teal-700">Continue as {account.name}</span>
          </button>
        ))}

        <p className="mt-2 text-xs text-stone-500">
          Tip: open this page in a second tab and pick another role. Changes appear live in both tabs.
        </p>
        <button
          onClick={() => resetDemoData()}
          className="mt-1 text-sm font-medium text-stone-500 underline"
        >
          Reset preview data
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto flex max-w-md items-center justify-between gap-2 bg-amber-100 px-4 py-1.5 text-[11px] text-amber-900">
        <span>Preview mode · local demo data</span>
        <button onClick={() => resetDemoData()} className="font-semibold underline">
          Reset data
        </button>
      </div>
      <Shell role={session.role} name={session.name} onSignOut={signOut}>
        {session.role === "POINT" && <PointScreen userId={session.userId} displayName={session.name} />}
        {session.role === "SHELTER" && <ShelterScreen userId={session.userId} displayName={session.name} />}
        {session.role === "VOLUNTEER" && <VolunteerScreen userId={session.userId} />}
        {session.role === "DONOR" && <DonorScreen userId={session.userId} displayName={session.name} />}
        {session.role === "COORDINATOR" && <CoordinatorScreen />}
      </Shell>
    </>
  );
}
