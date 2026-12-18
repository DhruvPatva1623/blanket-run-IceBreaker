import type { ReactNode } from "react";
import { BrandMark } from "./Brand";
import { roleLabel, type Role } from "../lib/role";

type ShellProps = {
  role: Role;
  name?: string | null;
  onSignOut?: () => void;
  children: ReactNode;
};

export function Shell({ role, name, onSignOut, children }: ShellProps) {
  return (
    <div className="min-h-screen bg-stone-100">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-tight text-stone-900">Blanket Run</p>
              <p className="truncate text-[11px] text-stone-500">
                {roleLabel(role)}
                {name ? ` \u00b7 ${name}` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 sm:inline">
              {roleLabel(role)}
            </span>
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-stone-400 hover:bg-stone-50"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-8">{children}</main>

      <footer className="mx-auto max-w-4xl px-4 pb-8 pt-2 text-center text-[11px] text-stone-400 sm:px-6">
        Blanket Run · community logistics, coordinated
      </footer>
    </div>
  );
}
