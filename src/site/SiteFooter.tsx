import { Link } from "../router";
import { BrandMark } from "../components/Brand";
import { openCookieSettings } from "../components/CookieConsent";
import { ROLE_OPTIONS } from "../lib/role";
import { LEGAL_NAV, SITE, roleSlug } from "./config";
import { Icon, container } from "./ui";

const PLATFORM_LINKS = [
  { label: "How it works", to: "/how-it-works" },
  { label: "Roles", to: "/roles" },
  { label: "About Blanket Run", to: "/about" },
  { label: "FAQ", to: "/how-it-works#faq" },
  { label: "Contact", to: "/contact" },
  { label: "Open the app", to: "/app" },
];

const linkClass = "text-sm text-stone-300 transition hover:text-white";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className={`${container} grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:py-14`}>
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9" />
            <div className="leading-tight">
              <p className="text-base font-extrabold tracking-tight text-white">Blanket Run</p>
              <p className="text-[10px] font-medium text-stone-400">{SITE.tagline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-400">
            One shared live board for donors, collection points, shelters, volunteers and coordinators
            — so every contribution is tracked from donation to verified delivery.
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-teal-300 transition hover:text-teal-200"
          >
            <Icon name="mail" />
            {SITE.email}
          </a>
        </div>

        <nav aria-label="Platform">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">Platform</p>
          <ul className="mt-3 space-y-2">
            {PLATFORM_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Get involved">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
            Get involved
          </p>
          <ul className="mt-3 space-y-2">
            {ROLE_OPTIONS.map((role) => (
              <li key={role.value}>
                <Link to={`/roles#${roleSlug(role.value)}`} className={linkClass}>
                  {role.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal and trust">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
            Legal &amp; trust
          </p>
          <ul className="mt-3 space-y-2">
            {LEGAL_NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={openCookieSettings}
                className={`${linkClass} text-left`}
              >
                Cookie settings
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div className={container}>
        <div className="flex gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>
            <strong className="font-semibold text-amber-50">Emergency notice:</strong> Blanket Run is
            not an emergency service. If someone is in immediate danger or needs urgent medical help,
            contact your local emergency services or the nearest hospital right away.
          </p>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10">
        <div
          className={`${container} flex flex-col gap-2 py-5 text-[11px] text-stone-400 sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>
            © {year} Blanket Run. All rights reserved. · {SITE.tagline}
          </p>
          <p>
            {__DEMO_MODE__
              ? "Preview build · sample data is stored in this browser only."
              : "Built on AWS Amplify, Amazon Cognito, AppSync, Lambda and DynamoDB."}
          </p>
        </div>
      </div>
    </footer>
  );
}
