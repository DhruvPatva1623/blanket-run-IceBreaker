import { Link } from "../../router";
import { PRINCIPLES } from "../content";
import { CtaBand, Icon, PageHeader, SectionHeading, container } from "../ui";

const IS_LIST = [
  "A shared live board for donated supplies and community needs.",
  "A verification workflow: coordinators approve surveys before allocation.",
  "A delivery record with verification codes, recipient acknowledgement and timestamps.",
  "A transparency view so donors can see which communities were reached.",
  "An auditable log of claims, stock changes, surveys, donations and allocations.",
];

const IS_NOT_LIST = [
  "An emergency service. Contact local emergency services in a crisis.",
  "A payment processor, crowdfunding platform or escrow service.",
  "An issuer of tax-deduction receipts or financial advice.",
  "A medical, legal or counselling service.",
  "A public social network. The board is only for signed-in roles.",
];

const STACK = [
  { layer: "Frontend", tool: "React, Vite, Tailwind CSS" },
  { layer: "Hosting & backend", tool: "AWS Amplify Gen 2" },
  { layer: "Sign-in", tool: "Amazon Cognito" },
  { layer: "API & live updates", tool: "AWS AppSync (Amplify Data)" },
  { layer: "Business logic", tool: "AWS Lambda (TypeScript)" },
  { layer: "Database", tool: "Amazon DynamoDB" },
];

export function AboutPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
        kicker="About"
        title={
          <>
            Aid that moves. <em className="italic text-clay">Proof at every step.</em>
          </>
        }
        lead="Winter donations pile up at collection points while shelters run short. Blanket Run was built to close that gap with one live board that everyone can trust."
      />

      {/* Mission */}
      <section className="py-16 sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20`}>
          <div>
            <SectionHeading
              index="01"
              eyebrow="Our mission"
              title="Make every donation traceable, and every delivery accountable."
            />
            <div className="mt-5 space-y-4 text-[15px] leading-[1.75] text-ink-2 sm:text-[16px]">
              <p>
                Blanket Run gives collection points, shelters, volunteers, donors and coordinators a
                single view of three things: what is in stock, what a community actually needs, and
                which pickups are already on the way.
              </p>
              <p>
                The hard part of relief logistics is not generosity. It is keeping stock accurate when
                two volunteers claim the same bundle, or when a shelter&apos;s needs change mid-route.
                We built the platform around those edge cases, with safeguards enforced in the backend.
              </p>
              <p>
                The result is a board where field surveys are verified before they influence
                allocation, every handover has proof, and donors can see the delivery records that
                show their contribution reached a community.
              </p>
            </div>
          </div>

          <figure className="self-start border-l-2 border-clay pl-6 sm:pl-8 lg:mt-14">
            <span aria-hidden="true" className="block font-display text-[3rem] leading-none text-clay">
              “
            </span>
            <blockquote className="-mt-3 font-display text-[1.65rem] font-normal leading-[1.3] tracking-[-0.015em] text-ink sm:text-[1.9rem]">
              If it isn&apos;t verified, it doesn&apos;t drive allocation. If it isn&apos;t delivered,
              it isn&apos;t reported as impact.
            </blockquote>
            <figcaption className="mt-5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
              The Blanket Run design principle
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Scope */}
      <section className="border-y border-line bg-paper-2 py-16 sm:py-24">
        <div className={container}>
          <SectionHeading
            index="02"
            eyebrow="Scope"
            title="What Blanket Run is — and what it isn't."
            description="Being clear about our limits is part of being trustworthy. Here is the boundary of the service."
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="border-t border-ink/25 pt-6">
              <h3 className="font-display text-[1.45rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                What Blanket Run is
              </h3>
              <ul className="mt-5 space-y-3.5">
                {IS_LIST.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink-2">
                    <Icon name="check" className="mt-[3px] h-4 w-4 shrink-0 text-pine" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-ink/25 pt-6">
              <h3 className="font-display text-[1.45rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                What Blanket Run is not
              </h3>
              <ul className="mt-5 space-y-3.5">
                {IS_NOT_LIST.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink-2">
                    <span
                      aria-hidden="true"
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-clay"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-16 sm:py-24">
        <div className={container}>
          <SectionHeading
            index="03"
            eyebrow="Principles"
            title="How we make decisions."
            description="These principles shape what we build, what data we ask for and how each role is designed."
          />
          <div className="mt-11 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle, index) => (
              <div key={principle.title} className="border-t border-ink/25 pt-5">
                <span className="font-mono text-[10px] tracking-[0.12em] text-clay-dark">
                  P-0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                  {principle.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{principle.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="ink-weave py-16 text-paper-2 sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
          <SectionHeading
            dark
            index="04"
            eyebrow="Technology"
            title="Built on a serverless AWS foundation."
            description="The live board is designed for real-time updates and conditional writes — so two people can never claim the same pickup or overwrite the same stock count."
          />
          <dl className="border-t border-paper-2/25">
            {STACK.map((item) => (
              <div
                key={item.layer}
                className="grid grid-cols-[8.5rem_1fr] items-baseline gap-4 border-b border-paper-2/15 py-4 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-paper-2/45">
                  {item.layer}
                </dt>
                <dd className="text-[14.5px] font-medium text-paper-2">{item.tool}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Trust links */}
      <section className="py-14 sm:py-16">
        <div className={`${container} flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between`}>
          <div className="max-w-xl">
            <p className="kicker">Transparency</p>
            <h2 className="mt-3 font-display text-[1.9rem] font-medium leading-[1.08] tracking-[-0.02em] text-ink">
              Transparency is part of the product.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
              Read the rules that govern the platform, how we handle personal data, and how to reach the
              team with a question or a concern.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link to="/privacy" className="btn btn-outline btn-sm">
              Privacy Policy
            </Link>
            <Link to="/terms" className="btn btn-outline btn-sm">
              Terms of Use
            </Link>
            <Link to="/contact" className="btn btn-primary btn-sm">
              Contact <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand title="See the board for yourself." />
    </>
  );
}
