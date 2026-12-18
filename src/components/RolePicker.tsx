import { useState } from "react";
import { ROLE_OPTIONS, type Role } from "../lib/role";
import { Notice } from "./Notice";
import { BrandMark, RoleIcon } from "./Brand";

type RolePickerProps = {
  onPick: (role: Role, displayName: string) => void;
  onSignOut?: () => void;
  busy?: boolean;
  error?: string | null;
  defaultName?: string;
};

/** Shown once, on first sign-in. The role can't be changed afterwards. */
export function RolePicker({ onPick, onSignOut, busy, error, defaultName = "" }: RolePickerProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState(defaultName);
  const ready = !!role && name.trim().length > 0 && !busy;

  return (
    <div className="min-h-screen bg-stone-50 bg-[radial-gradient(900px_480px_at_10%_-10%,#ccfbf1_0%,transparent_60%)] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11" />
            <div>
              <p className="text-lg font-extrabold tracking-tight text-stone-900">Blanket Run</p>
              <p className="text-[11px] text-stone-500">Community logistics, coordinated</p>
            </div>
          </div>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600"
            >
              Sign out
            </button>
          )}
        </div>

        <div className="mt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            One-time setup
          </p>
          <h1 className="mt-1.5 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
            Choose your role
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            You pick once. It decides which board you see.
          </p>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value;
            return (
              <button
                key={option.value}
                disabled={busy}
                onClick={() => setRole(option.value)}
                aria-pressed={selected}
                className={`flex items-start gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition disabled:opacity-50 ${
                  selected
                    ? "border-teal-600 ring-2 ring-teal-100"
                    : "border-stone-200 hover:border-teal-300"
                }`}
              >
                <RoleIcon role={option.value} className="h-10 w-10" />
                <span>
                  <span className="block text-sm font-semibold text-stone-900">{option.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-stone-500">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">
              {role === "SHELTER"
                ? "Shelter name"
                : role === "POINT"
                  ? "Collection point name"
                  : role === "DONOR"
                    ? "Donor / organisation name"
                    : "Your name"}
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="How others will see you"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </label>

          {error && (
            <div className="mt-3">
              <Notice text={error} tone="error" />
            </div>
          )}

          <button
            disabled={!ready}
            onClick={() => role && onPick(role, name.trim())}
            className="mt-4 w-full rounded-xl bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-40"
          >
            {busy ? "Saving…" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
