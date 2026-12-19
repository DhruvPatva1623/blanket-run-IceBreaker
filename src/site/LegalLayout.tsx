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

/** Shared editorial shell for Privacy, Terms, Cookie and Accessibility pages. */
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
    <div className="bg-paper">
      <div className="paper-weave border-b border-line">
        <div className={`${container} pb-10 pt-9 sm:pb-14 sm:pt-12`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: title }]} />
          <p className="kicker mt-8">Legal &amp; trust</p>
          <h1 className="mt-3 max-w-4xl font-display text-[2.35rem] font-medium leading-[1.02] tracking-[-0.025em] text-ink sm:text-[3rem]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-2">{subtitle}</p>
          <p className="mt-6 flex flex-wrap gap-x-7 gap-y-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-muted">
            <span>Effective: {effectiveDate}</span>
            <span>Last updated: {updatedDate}</span>
          </p>
        </div>
      </div>

      <div className={`${container} grid gap-8 py-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12 lg:py-14`}>
        <aside>
          <nav aria-label="On this page" className="lg:sticky lg:top-24">
            <p className="kicker-muted">On this page</p>
            <ol className="mt-4 grid grid-cols-1 border-t border-ink/25 sm:grid-cols-2 lg:grid-cols-1">
              {toc.map((item, index) => (
                <li key={item.id} className="border-b border-line">
                  <a
                    href={`#${item.id}`}
                    className="flex gap-2.5 py-2 text-[12.5px] leading-snug text-ink-2 transition hover:text-clay-dark"
                  >
                    <span className="font-mono text-[10px] leading-[1.6] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0">
          <article className="legal-copy card p-6 sm:p-8 lg:p-10">{children}</article>

          <div className="mt-6 flex flex-col gap-3 border-t border-ink/20 pt-5 text-[13px] text-ink-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Questions about this page? Write to{" "}
              <a href={`mailto:${contactEmail}`} className="link-underline">
                {contactEmail}
              </a>
              .
            </p>
            <Link to="/contact" className="link-arrow shrink-0">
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
    <div className="mt-1 border-l-2 border-clay bg-paper px-4 py-3 text-[13px] leading-relaxed text-ink-2">
      {children}
    </div>
  );
}
