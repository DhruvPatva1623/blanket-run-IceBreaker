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
    <div className="paper-weave min-h-screen px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Blanket Run home" className="flex items-center gap-3 rounded-[3px]">
            <BrandMark className="h-10 w-10" />
            <span className="leading-none">
              <span className="block font-display text-[22px] font-semibold tracking-[-0.015em] text-ink">
                Blanket Run
              </span>
              <span className="mt-1 hidden font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted sm:block">
                Community logistics, coordinated
              </span>
            </span>
          </Link>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="btn btn-outline btn-sm"
            >
              Sign out
            </button>
          )}
        </div>

        <div className="mt-10">
          <p className="kicker">One-time setup</p>
          <h1 className="mt-3 font-display text-[2.2rem] font-medium leading-[1.02] tracking-[-0.025em] text-ink sm:text-[2.6rem]">
            Choose your role
          </h1>
          <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-ink-2">
            You pick once. It decides which board you see and cannot be changed later.
          </p>
        </div>

        <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={busy}
                onClick={() => setRole(option.value)}
                aria-pressed={selected}
                className={`flex items-start gap-3 border bg-paper-2 p-4 text-left transition disabled:opacity-50 ${
                  selected
                    ? "border-clay ring-2 ring-clay/15"
                    : "border-line hover:border-clay/50"
                }`}
              >
                <RoleIcon role={option.value} className="h-10 w-10" />
                <span>
                  <span className="block text-[14px] font-semibold text-ink">{option.title}</span>
                  <span className="mt-1 block text-[12px] leading-snug text-muted">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="card mt-5 p-5">
          <label className="block">
            <span className="field-label">
              {role === "SHELTER"
                ? "Shelter name"
                : role === "POINT"
                  ? "Collection point name"
                  : role === "DONOR"
                    ? "Donor / organisation name"
                    : "Your name"}
              <span aria-hidden="true" className="text-clay">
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
              className="field-input"
            />
            <span className="mt-1.5 block text-[11.5px] text-muted">
              This display name appears on records you create. Your email stays private.
            </span>
          </label>

          <label className="mt-4 flex items-start gap-2.5 border border-line bg-paper p-3.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={busy}
              required
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <span className="text-[12px] leading-relaxed text-ink-2">
              <strong className="font-semibold text-ink">Mandatory:</strong> I agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noreferrer"
                className="link-underline"
              >
                Terms of Use
              </a>{" "}
              and acknowledge the{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noreferrer"
                className="link-underline"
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
            type="button"
            disabled={!ready}
            onClick={() => role && onPick(role, name.trim())}
            className="btn btn-primary mt-4 w-full"
          >
            {busy ? "Saving…" : "Continue"}
          </button>
          {!agreed && (
            <p className="mt-2 text-center text-[11.5px] text-muted">
              Confirm the agreement above to enable Continue.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
