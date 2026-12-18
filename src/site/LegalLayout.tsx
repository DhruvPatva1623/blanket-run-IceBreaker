import type { ReactNode } from "react";
import { Link } from "../router";
import { Breadcrumbs, Icon, container } from "./ui";
import { SITE } from "./config";

type LegalLayoutProps = {
  title: string;
  subtitle: string;
  effectiveDate?: string;
  updatedDate?: string;
  toc: { id: string; label: string }[];
  contactEmail?: string;
  children: ReactNode;
};

/** Shared shell for Privacy, Terms, Cookie and Accessibility pages. */
export function LegalLayout({
  title,
  subtitle,
  effectiveDate = SITE.effectiveDate,
  updatedDate = SITE.lastUpdated,
  toc,
  contactEmail = SITE.email,
  children,
}: LegalLayoutProps) {
  return (
    <div className="bg-stone-50">
      <div className="border-b border-stone-200 bg-white">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: title }]} />
          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
              Legal &amp; trust
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-600">{subtitle}</p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
              <span>Effective: {effectiveDate}</span>
              <span aria-hidden="true" className="hidden text-stone-300 sm:inline">
                ·
              </span>
              <span>Last updated: {updatedDate}</span>
            </p>
          </div>
        </div>
      </div>

      <div className={`${container} grid gap-8 py-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:py-14`}>
        <aside>
          <nav
            aria-label="On this page"
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm lg:sticky lg:top-24"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500">
              On this page
            </p>
            <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {toc.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="flex gap-2 rounded-lg px-2 py-1 text-[13px] leading-snug text-stone-600 transition hover:bg-teal-50 hover:text-teal-800"
                  >
                    <span className="tabular-nums text-stone-400">{String(index + 1).padStart(2, "0")}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0">
          <article className="legal-copy rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
            {children}
          </article>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 text-sm shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-stone-600">
              Questions about this page? Write to{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="font-semibold text-teal-700 underline underline-offset-2"
              >
                {contactEmail}
              </a>
              .
            </p>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-teal-700 transition hover:text-teal-900"
            >
              Contact page <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="scroll-mt-28">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LegalCallout({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-[13px] leading-relaxed text-teal-900">
      {children}
    </div>
  );
}
