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
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[3px] focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper-2"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-20 border-b border-line bg-paper-2/95 backdrop-blur">
        <div aria-hidden="true" className="weave" />
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            aria-label="Blanket Run home"
            className="flex min-w-0 items-center gap-3 rounded-[3px]"
          >
            <BrandMark className="h-9 w-9" />
            <span className="min-w-0 leading-none">
              <span className="block font-display text-[20px] font-semibold tracking-[-0.015em] text-ink">
                Blanket Run
              </span>
              <span className="mt-1 block truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted">
                {roleLabel(role)}
                {name ? ` · ${name}` : ""}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/how-it-works#faq"
              className="hidden px-1 text-[12.5px] font-medium text-ink-2 transition hover:text-clay-dark sm:inline"
            >
              Help
            </Link>
            {onSignOut && (
              <button type="button" onClick={onSignOut} className="btn btn-outline btn-sm">
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="app-main" className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-9">
        {children}
      </main>

      <footer className="border-t border-line bg-paper-2/70">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 py-4 sm:flex-row sm:px-6">
          <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted">
            Blanket Run · Community logistics, coordinated
          </p>
          <nav aria-label="Help and legal" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <Link to="/how-it-works" className="text-[11.5px] text-muted transition hover:text-clay-dark">
              How it works
            </Link>
            <Link to="/privacy" className="text-[11.5px] text-muted transition hover:text-clay-dark">
              Privacy
            </Link>
            <Link to="/terms" className="text-[11.5px] text-muted transition hover:text-clay-dark">
              Terms
            </Link>
            <Link to="/cookies" className="text-[11.5px] text-muted transition hover:text-clay-dark">
              Cookies
            </Link>
            <Link to="/contact" className="text-[11.5px] text-muted transition hover:text-clay-dark">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
