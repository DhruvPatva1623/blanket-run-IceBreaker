import type { ReactNode } from "react";
import { Link } from "../router";

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-7 lg:px-8";

/* Button recipes are defined in index.css so pages stay consistent. */
export const buttonPrimary = "btn btn-primary";
export const buttonSecondary = "btn btn-outline";
export const buttonOnDark = "btn btn-light";
export const buttonGhostOnDark = "btn btn-outline-light";

type IconName =
  | "arrow-right"
  | "arrow-down"
  | "check"
  | "shield"
  | "lock"
  | "menu"
  | "close"
  | "mail"
  | "alert"
  | "external"
  | "clock";

const ICON_PATHS: Record<IconName, ReactNode> = {
  "arrow-right": <path d="M4.5 12h15m-6-6 6 6-6 6" />,
  "arrow-down": <path d="M12 4.5v15m-6-6 6 6 6-6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  shield: (
    <path d="M12 3.5 5 6.5v5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9v-5l-7-3Zm-2.7 8.6 2 2 3.8-4" />
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="1.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 3.5 19h17L12 4Z" />
      <path d="M12 10v4.2M12 16.8v.2" />
    </>
  ),
  external: <path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5V15M14 4h6v6M20 4l-9 9" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-4 w-4",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  dark = false,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {(index || eyebrow) && (
        <p
          className={`font-mono text-[11px] font-medium uppercase tracking-[0.14em] ${
            dark ? "text-gold" : "text-clay-dark"
          }`}
        >
          {index && (
            <span className={dark ? "text-paper-2/45" : "text-muted"}>
              {index}
              {eyebrow ? " / " : ""}
            </span>
          )}
          {eyebrow}
        </p>
      )}
      <h2
        className={`mt-3 font-display text-[1.9rem] font-medium leading-[1.06] tracking-[-0.02em] sm:text-[2.4rem] ${
          dark ? "text-paper-2" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-[15px] leading-relaxed ${
            dark ? "text-paper-2/70" : "text-ink-2"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function CtaBand({
  title = "See the live board in action.",
  text = "Pick a role in the preview build, or sign in if your organisation already uses Blanket Run.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="ink-weave border-t border-navy-deep">
      <div className={container}>
        <div className="flex flex-col gap-8 py-16 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="kicker-light">Ready when you are</p>
            <h2 className="mt-4 font-display text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] text-paper-2 sm:text-[2.75rem]">
              {title}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper-2/65">{text}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/app" className={buttonOnDark}>
              Open the app
              <Icon name="arrow-right" />
            </Link>
            <Link to="/contact" className={buttonGhostOnDark}>
              Contact the team
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-clay">
                /
              </span>
            )}
            {item.to ? (
              <Link to={item.to} className="transition hover:text-clay-dark">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  crumbs,
  kicker,
  title,
  lead,
  children,
}: {
  crumbs: { label: string; to?: string }[];
  kicker: string;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="paper-weave border-b border-line">
      <div className={`${container} pb-12 pt-10 sm:pb-16 sm:pt-14`}>
        <Breadcrumbs items={crumbs} />
        <p className="kicker mt-8">{kicker}</p>
        <h1 className="mt-3 max-w-4xl font-display text-[2.35rem] font-medium leading-[1.02] tracking-[-0.025em] text-ink sm:text-[3rem] lg:text-[3.6rem]">
          {title}
        </h1>
        <div className="mt-5 max-w-2xl text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">
          {lead}
        </div>
        {children}
      </div>
    </section>
  );
}
