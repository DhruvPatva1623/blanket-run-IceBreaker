import { Link } from "../../router";
import { PRINCIPLES } from "../content";
import { Breadcrumbs, CtaBand, Icon, SectionHeading, container } from "../ui";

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
      <section className="border-b border-stone-200 bg-stone-50 bg-[radial-gradient(900px_420px_at_15%_-20%,#ccfbf1_0%,transparent_60%)]">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">About</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
              Aid that moves.{" "}
              <span className="text-teal-700">Proof at every step.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              Winter donations pile up at collection points while shelters run short. Blanket Run was
              built to close that gap with one live board that everyone can trust.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-14 sm:py-20">
        <div className={`${container} grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16`}>
          <div>
            <SectionHeading
              eyebrow="Our mission"
              title="Make every donation traceable, and every delivery accountable."
            />
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              <p>
                Blanket Run gives collection points, shelters, volunteers, donors and coordinators a
                single view of three things: what is in stock, what a community actually needs, and
                which pickups are already on the way.
              </p>
              <p>
                The hard part of relief logistics is not generosity. It is keeping stock accurate when
                two volunteers claim the same bundle, or when a shelter's needs change mid-route. We
                built the platform around those edge cases, with safeguards enforced in the backend.
              </p>
              <p>
                The result is a board where field surveys are verified before they influence
                allocation, every handover has proof, and donors can see the delivery records that
                show their contribution reached a community.
              </p>
            </div>
          </div>

          <aside className="rounded-3xl border border-stone-200 bg-stone-50 p-6 shadow-sm sm:p-7">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-700 text-white">
              <Icon name="shield" className="h-5 w-5" />
            </span>
            <p className="mt-4 text-lg font-bold leading-snug tracking-tight text-stone-900">
              “If it isn't verified, it doesn't drive allocation. If it isn't delivered, it isn't
              reported as impact.”
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              The Blanket Run design principle
            </p>
          </aside>
        </div>
      </section>

      {/* Is / is not */}
      <section className="border-y border-stone-200 bg-stone-50 py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="Scope"
            title="What Blanket Run is — and what it isn't."
            description="Being clear about our limits is part of being trustworthy. Here is the boundary of the service."
          />
          <div className="mt-9 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-teal-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                What Blanket Run is
              </h3>
              <ul className="mt-4 space-y-3">
                {IS_LIST.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon name="alert" className="h-4 w-4" />
                </span>
                What Blanket Run is not
              </h3>
              <ul className="mt-4 space-y-3">
                {IS_NOT_LIST.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="Principles"
            title="How we make decisions."
            description="These principles shape what we build, what data we ask for and how each role is designed."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-stone-900">{principle.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{principle.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="border-t border-stone-200 bg-stone-900 py-14 sm:py-20">
        <div className={`${container} grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16`}>
          <SectionHeading
            dark
            eyebrow="Technology"
            title="Built on a serverless AWS foundation."
            description="The live board is designed for real-time updates and conditional writes — so two people can never claim the same pickup or overwrite the same stock count."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {STACK.map((item) => (
              <div key={item.layer} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-300">{item.layer}</p>
                <p className="mt-1 text-sm font-semibold text-white">{item.tool}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust links */}
      <section className="py-14 sm:py-16">
        <div className={container}>
          <div className="rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-stone-900">
                  Transparency is part of the product.
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-stone-600">
                  Read the rules that govern the platform, how we handle personal data, and how to reach
                  the team with a question or a concern.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/privacy"
                  className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-400"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-400"
                >
                  Terms of Use
                </Link>
                <Link
                  to="/contact"
                  className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-400"
                >
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="See the board for yourself." />
    </>
  );
}
