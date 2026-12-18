import { useState } from "react";
import { ROLE_OPTIONS, type Role } from "../lib/role";
import { Notice } from "./Notice";
import { BrandMark, RoleIcon } from "./Brand";
import { Link } from "../router";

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
  const [agreed, setAgreed] = useState(false);
  const ready = !!role && name.trim().length > 0 && agreed && !busy;

  return (
    <div className="min-h-screen bg-stone-50 bg-[radial-gradient(900px_480px_at_10%_-10%,#ccfbf1_0%,transparent_60%)] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Blanket Run home"
            className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <BrandMark className="h-11 w-11" />
            <span className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-stone-900">
                Blanket Run
              </span>
              <span className="block text-[11px] text-stone-500">Community logistics, coordinated</span>
            </span>
          </Link>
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
            You pick once. It decides which board you see and cannot be changed later.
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
              <span aria-hidden="true" className="text-red-600">
                {" "}
                *
              </span>
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              required
              placeholder="How others will see you"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <span className="mt-1 block text-[11px] text-stone-500">
              This display name appears on records you create. Your email stays private.
            </span>
          </label>

          <label className="mt-4 flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={busy}
              required
              className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700"
            />
            <span className="text-xs leading-relaxed text-stone-600">
              <strong className="font-semibold text-stone-800">Mandatory:</strong> I agree to the{" "}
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
              . I understand my role is permanent for this account.
            </span>
          </label>

          {error && (
            <div className="mt-3">
              <Notice text={error} tone="error" />
            </div>
          )}

          <button
            disabled={!ready}
            onClick={() => role && onPick(role, name.trim())}
            className="mt-4 w-full rounded-xl bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Saving…" : "Continue"}
          </button>
          {!agreed && (
            <p className="mt-2 text-center text-[11px] text-stone-500">
              Confirm the agreement above to enable Continue.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
