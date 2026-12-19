import { Link } from "../../router";
import { FAQS, SAFEGUARDS, STEPS } from "../content";
import { CtaBand, Icon, PageHeader, SectionHeading, container } from "../ui";

const TRUST_TAGS = ["Live inventory", "Verified surveys", "Priority allocation", "Delivery proof", "Audit trail"];

export function HowItWorksPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "How it works" }]}
        kicker="How it works"
        title={
          <>
            From first donation to <em className="italic text-clay">verified delivery.</em>
          </>
        }
        lead="Blanket Run is one shared board with clear rules at every step. Here is exactly what happens to a contribution, who can act on it, and which checks happen before stock moves."
      >
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/15 pt-4 font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-muted">
          {TRUST_TAGS.map((tag) => (
            <li key={tag} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-clay" />
              {tag}
            </li>
          ))}
        </ul>
      </PageHeader>

      {/* Steps ledger */}
      <section className="py-16 sm:py-24">
        <div className={container}>
          <SectionHeading
            index="01"
            eyebrow="The process"
            title="Seven steps, each with a rule."
            description="Every step has one safeguard that makes the next step trustworthy. These rules are enforced by the backend, not just the interface."
          />

          <ol className="mt-10 border-t border-ink/25">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="grid gap-3 border-b border-line py-7 sm:grid-cols-[4.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] sm:gap-6 lg:gap-10"
              >
                <span className="font-display text-[1.6rem] leading-none text-clay">
                  {step.number}
                </span>
                <h3 className="font-display text-[1.55rem] font-medium leading-tight tracking-[-0.015em] text-ink">
                  {step.title}
                </h3>
                <div>
                  <p className="text-[14.5px] leading-relaxed text-ink-2">{step.text}</p>
                  <p className="mt-3 flex gap-2.5 border-l-2 border-clay/60 pl-3">
                    <span className="shrink-0 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-clay-dark sm:pt-0.5">
                      Rule
                    </span>
                    <span className="text-[12.5px] leading-snug text-muted">{step.rule}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safeguards */}
      <section className="ink-weave py-16 text-paper-2 sm:py-24">
        <div className={container}>
          <SectionHeading
            dark
            index="02"
            eyebrow="Safeguards"
            title="What keeps the board honest."
            description="The difficult moments in relief logistics are the edge cases. These are the ones Blanket Run is built around."
          />
          <div className="mt-11 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {SAFEGUARDS.map((item, index) => (
              <div key={item.title} className="border-t border-paper-2/20 pt-5">
                <span className="font-mono text-[10px] tracking-[0.12em] text-gold">
                  S-0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em] text-paper-2">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-paper-2/65">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-28 py-16 sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16`}>
          <div>
            <SectionHeading
              index="03"
              eyebrow="FAQ"
              title="Frequently asked questions."
              description="Can't find what you're looking for? The team is one message away."
            />
            <a href="mailto:hello@blanketrun.org" className="link-arrow mt-6">
              <Icon name="mail" className="h-4 w-4" /> hello@blanketrun.org
            </a>
          </div>
          <div className="border-t border-ink/25">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 text-[15.5px] font-semibold text-ink">
                  {faq.q}
                  <span
                    aria-hidden="true"
                    className="font-mono text-[18px] font-normal leading-none text-clay transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 max-w-2xl pr-6 text-[14px] leading-relaxed text-ink-2">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="space-y-0">
        <div className={`${container} pb-14`}>
          <p className="border-t border-ink/15 pt-5 text-[13px] text-muted">
            Not sure which workspace fits you?{" "}
            <Link to="/roles" className="link-underline">
              Compare the five roles
            </Link>
            .
          </p>
        </div>
      </div>

      <CtaBand title="Walk through the board yourself." />
    </>
  );
}
