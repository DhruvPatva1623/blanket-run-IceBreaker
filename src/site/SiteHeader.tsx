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
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-teal-800 via-teal-600 to-amber-300" />
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link
          to="/"
          aria-label="Blanket Run home"
          className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          <BrandMark className="h-9 w-9" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-stone-900">
              Blanket Run
            </span>
            <span className="hidden text-[10px] font-medium text-stone-500 md:block">
              Community logistics, coordinated
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(path, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-teal-50 text-teal-800"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {__DEMO_MODE__ && (
            <span className="hidden items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 lg:inline-flex">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Preview build
            </span>
          )}
          <span className="hidden sm:inline-flex">
            <Link to="/app" className={`${buttonPrimary} px-4 py-2`}>
              Open app
              <Icon name="arrow-right" />
            </Link>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 text-stone-700 transition hover:bg-stone-50 lg:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-stone-200 bg-white lg:hidden">
          <nav aria-label="Mobile" className={`${container} flex flex-col gap-1 py-3`}>
            {PRIMARY_NAV.map((item) => {
              const active = isActive(path, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active ? "bg-teal-50 text-teal-800" : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link to="/app" className={`${buttonPrimary} mt-2 w-full`}>
              Open app
              <Icon name="arrow-right" />
            </Link>
            {__DEMO_MODE__ && (
              <p className="mt-1 text-center text-[11px] text-amber-800">
                Preview build · sample data stays in this browser
              </p>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
