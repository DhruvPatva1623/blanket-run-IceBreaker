import { Breadcrumbs, CtaBand, Icon, SectionHeading, container } from "../ui";
import { FAQS, SAFEGUARDS, STEPS } from "../content";

export function HowItWorksPage() {
  return (
    <>
      <section className="border-b border-stone-200 bg-stone-50 bg-[radial-gradient(900px_420px_at_15%_-20%,#ccfbf1_0%,transparent_60%)]">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "How it works" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">How it works</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
              From first donation to{" "}
              <span className="text-teal-700">verified delivery.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              Blanket Run is one shared board with clear rules at every step. Here is exactly what
              happens to a contribution, who can act on it, and which checks happen before stock moves.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {["Live inventory", "Verified surveys", "Priority allocation", "Delivery proof", "Audit trail"].map(
              (chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm"
                >
                  {chip}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="The process"
            title="Seven steps, each with a rule."
            description="Every step has one safeguard that makes the next step trustworthy. These rules are enforced by the backend, not just the interface."
          />

          <ol className="mt-9 grid gap-4 md:grid-cols-2">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-700 text-sm font-black text-white">
                    {step.number}
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-stone-900">{step.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{step.text}</p>
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-50/70 px-3 py-2.5 text-xs font-semibold leading-snug text-teal-900">
                  <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  <span>
                    <span className="font-bold uppercase tracking-wide text-teal-700">Rule · </span>
                    {step.rule}
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safeguards on dark */}
      <section className="bg-stone-900 py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            dark
            eyebrow="Safeguards"
            title="What keeps the board honest."
            description="The difficult moments in relief logistics are the edge cases. These are the ones Blanket Run is built around."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SAFEGUARDS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-400/15 text-teal-300">
                  <Icon name="shield" className="h-5 w-5" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 py-14 sm:py-20">
        <div className={container}>
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="FAQ"
                title="Frequently asked questions."
                description="Can't find what you're looking for? The team is one message away."
              />
              <a
                href="mailto:hello@blanketrun.org"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-900"
              >
                <Icon name="mail" /> hello@blanketrun.org
              </a>
            </div>
            <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white shadow-sm">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-stone-900">
                    {faq.q}
                    <span
                      aria-hidden="true"
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-stone-200 text-stone-500 transition group-open:rotate-45"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                        <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Walk through the board yourself." />
    </>
  );
}
