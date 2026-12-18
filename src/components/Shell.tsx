import type { ReactNode } from "react";
import { BrandMark } from "./Brand";
import { Link } from "../router";
import { roleLabel, type Role } from "../lib/role";

type ShellProps = {
  role: Role;
  name?: string | null;
  onSignOut?: () => void;
  children: ReactNode;
};

export function Shell({ role, name, onSignOut, children }: ShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-stone-100">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            aria-label="Blanket Run home"
            className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <BrandMark className="h-10 w-10" />
            <span className="min-w-0 leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-stone-900">
                Blanket Run
              </span>
              <span className="block truncate text-[11px] text-stone-500">
                {roleLabel(role)}
                {name ? ` · ${name}` : ""}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 md:inline">
              {roleLabel(role)}
            </span>
            <Link
              to="/how-it-works#faq"
              className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              Help
            </Link>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-stone-400 hover:bg-stone-50"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="app-main" className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-stone-200 bg-white/70">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 py-4 text-[11px] text-stone-500 sm:flex-row sm:px-6">
          <p>Blanket Run · community logistics, coordinated</p>
          <nav aria-label="Help and legal" className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link to="/how-it-works" className="transition hover:text-teal-700">
              How it works
            </Link>
            <Link to="/privacy" className="transition hover:text-teal-700">
              Privacy
            </Link>
            <Link to="/terms" className="transition hover:text-teal-700">
              Terms
            </Link>
            <Link to="/cookies" className="transition hover:text-teal-700">
              Cookies
            </Link>
            <Link to="/contact" className="transition hover:text-teal-700">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
