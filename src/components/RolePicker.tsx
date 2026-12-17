import { useState } from "react";
import { ROLE_OPTIONS, type Role } from "../lib/role";
import { Notice } from "./Notice";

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
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-3 bg-stone-100 p-6">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">Choose your role</h1>
      <p className="mb-2 text-sm text-stone-500">You pick once. It decides which board you see.</p>

      {ROLE_OPTIONS.map((option) => (
        <button
          key={option.value}
          disabled={busy}
          onClick={() => setRole(option.value)}
          aria-pressed={role === option.value}
          className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition disabled:opacity-50 ${
            role === option.value ? "border-teal-600 ring-2 ring-teal-100" : "border-stone-200 hover:border-stone-300"
          }`}
        >
          <span className="block font-semibold text-stone-900">{option.title}</span>
          <span className="mt-0.5 block text-sm text-stone-500">{option.description}</span>
        </button>
      ))}

      <label className="mt-2 block">
        <span className="text-sm font-medium text-stone-700">
          {role === "SHELTER" ? "Shelter name" : role === "POINT" ? "Collection point name" : "Your name"}
        </span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
        />
      </label>

      {error && <Notice text={error} tone="error" />}

      <button
        disabled={!ready}
        onClick={() => role && onPick(role, name.trim())}
        className="rounded-xl bg-teal-700 px-4 py-2.5 font-semibold text-white disabled:opacity-40"
      >
        {busy ? "Saving…" : "Continue"}
      </button>
      {onSignOut && (
        <button onClick={onSignOut} className="text-sm text-stone-500 underline">
          Sign out
        </button>
      )}
    </div>
  );
}
