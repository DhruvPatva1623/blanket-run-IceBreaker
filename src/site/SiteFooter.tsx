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

const linkClass = "text-[13.5px] text-paper-2/70 transition hover:text-paper-2";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-deep text-paper-2/70">
      <div aria-hidden="true" className="weave" />
      <div className={`${container} grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:py-16`}>
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9" />
            <div className="leading-none">
              <p className="font-display text-[21px] font-semibold tracking-[-0.015em] text-paper-2">
                Blanket Run
              </p>
              <p className="mt-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-paper-2/45">
                {SITE.tagline}
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-paper-2/60">
            One shared live board for donors, collection points, shelters, volunteers and coordinators
            — so every contribution is tracked from donation to verified delivery.
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium text-gold transition hover:text-paper-2"
          >
            <Icon name="mail" className="h-4 w-4" />
            {SITE.email}
          </a>
        </div>

        <nav aria-label="Platform">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-paper-2/40">
            Platform
          </p>
          <ul className="mt-4 space-y-2.5">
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
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-paper-2/40">
            Get involved
          </p>
          <ul className="mt-4 space-y-2.5">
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
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-paper-2/40">
            Legal &amp; trust
          </p>
          <ul className="mt-4 space-y-2.5">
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
        <div className="flex gap-3 border-l-2 border-gold bg-paper-2/[0.04] px-4 py-3 text-[12.5px] leading-relaxed text-paper-2/65">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <p>
            <strong className="font-semibold text-paper-2">Emergency notice:</strong> Blanket Run is
            not an emergency service. If someone is in immediate danger or needs urgent medical help,
            contact your local emergency services or the nearest hospital right away.
          </p>
        </div>
      </div>

      <div className="mt-10 border-t border-paper-2/10">
        <div
          className={`${container} flex flex-col gap-2 py-5 font-mono text-[10px] uppercase tracking-[0.08em] text-paper-2/40 sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>
            © {year} Blanket Run · All rights reserved
          </p>
          <p>
            {__DEMO_MODE__
              ? "Preview build · sample data stays in this browser"
              : "Built on AWS Amplify, Amazon Cognito, AppSync, Lambda and DynamoDB"}
          </p>
        </div>
      </div>
    </footer>
  );
}
