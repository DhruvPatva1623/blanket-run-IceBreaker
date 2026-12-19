import { useEffect, useState } from "react";
import { Link, usePath } from "../router";
import { BrandMark } from "../components/Brand";
import { PRIMARY_NAV } from "./config";
import { Icon, buttonPrimary, container } from "./ui";

function isActive(path: string, to: string): boolean {
  if (to === "/") return path === "/";
  return path === to || path.startsWith(`${to}/`);
}

export function SiteHeader() {
  const path = usePath();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper-2/95 backdrop-blur">
      <div aria-hidden="true" className="weave" />
      <div className={`${container} flex h-[64px] items-center justify-between gap-4`}>
        <Link
          to="/"
          aria-label="Blanket Run home"
          className="flex shrink-0 items-center gap-2.5 rounded-[3px]"
        >
          <BrandMark className="h-9 w-9" />
          <span className="leading-none">
            <span className="block font-display text-[21px] font-semibold tracking-[-0.015em] text-ink">
              Blanket Run
            </span>
            <span className="mt-1 hidden font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-muted md:block">
              Community logistics, coordinated
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(path, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-[13.5px] font-medium transition ${
                  active ? "text-ink" : "text-ink-2/70 hover:text-ink"
                }`}
              >
                {item.label}
                {active && (
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-[3px] h-[2px] bg-clay" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {__DEMO_MODE__ && (
            <span className="hidden items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-gold-dark xl:inline-flex">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
              Preview build
            </span>
          )}
          <span className="hidden sm:inline-flex">
            <Link to="/app" className={`${buttonPrimary} btn-sm px-4 py-2.5`}>
              Open app
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid h-9 w-9 place-items-center rounded-[3px] border border-ink/25 text-ink transition hover:bg-ink hover:text-paper-2 lg:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-paper-2 lg:hidden">
          <nav aria-label="Mobile" className={`${container} pb-5 pt-2`}>
            {PRIMARY_NAV.map((item, index) => {
              const active = isActive(path, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-baseline justify-between border-b border-line/70 py-3 font-display text-[1.35rem] leading-none tracking-[-0.01em] ${
                    active ? "text-clay-dark" : "text-ink"
                  }`}
                >
                  {item.label}
                  <span className="font-mono text-[10px] tracking-[0.1em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
              );
            })}
            <Link to="/app" className={`${buttonPrimary} mt-5 w-full`}>
              Open app
              <Icon name="arrow-right" />
            </Link>
            {__DEMO_MODE__ && (
              <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-gold-dark">
                Preview build · sample data stays in this browser
              </p>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
