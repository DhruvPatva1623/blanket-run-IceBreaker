import type { ReactNode } from "react";
import { roleLabel, type Role } from "../lib/role";

type ShellProps = {
  role: Role;
  name?: string | null;
  onSignOut?: () => void;
  children: ReactNode;
};

export function Shell({ role, name, onSignOut, children }: ShellProps) {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-stone-100 pb-10">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="min-w-0">
          <p className="text-base font-bold tracking-tight text-teal-800">Blanket Run</p>
          <p className="truncate text-[11px] text-stone-500">
            {roleLabel(role)}
            {name ? ` · ${name}` : ""}
          </p>
        </div>
        {onSignOut && (
          <button
            onClick={onSignOut}
            className="shrink-0 rounded-full border border-stone-300 px-3 py-1 text-xs font-medium text-stone-600 hover:bg-stone-50"
          >
            Sign out
          </button>
        )}
      </header>
      <main className="space-y-4 p-4">{children}</main>
    </div>
  );
}
