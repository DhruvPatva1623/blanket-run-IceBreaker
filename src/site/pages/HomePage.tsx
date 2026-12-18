import { Link } from "../../router";
import { BrandMark, RoleIcon } from "../../components/Brand";
import { StatusBadge } from "../../components/StatusBadge";
import { ROLE_OPTIONS } from "../../lib/role";
import { FAQS, ROLE_DETAILS, SAFEGUARDS, STEPS } from "../content";
import { roleSlug } from "../config";
import {
  CtaBand,
  Icon,
  SectionHeading,
  buttonPrimary,
  buttonSecondary,
  container,
} from "../ui";

const STATS = [
  { value: "5", label: "roles on one board", note: "Points, shelters, volunteers, donors, coordinators" },
  { value: "9", label: "item types tracked", note: "Clothing, food, education, hygiene, healthcare" },
  { value: "1", label: "claim per pickup", note: "Conditional writes stop double claims" },
  { value: "0", label: "unverified allocations", note: "Surveys are checked before stock moves" },
];

const TRUST_POINTS = ["Verified community surveys", "One-claim pickup locks", "Signed delivery records"];

const HERO_PICKUPS = [
  {
    qty: "20 blankets",
    from: "Hope Collection Point",
    to: "Ranip East Basti",
    status: "CLAIMED",
    code: "BRK-4821",
  },
  {
    qty: "10 wheat (kg)",
    from: "Vatva Slum Colony",
    to: "Community allocation",
    status: "OPEN",
  },
  {
    qty: "5 jackets",
    from: "Hope Collection Point",
    to: "Sunrise Shelter",
    status: "DELIVERED",
  },
];

function HeroBoard() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-5 -z-10 rounded-[2.25rem] bg-gradient-to-br from-teal-200/60 via-white to-amber-100/70 blur-2xl"
      />
      <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-2xl shadow-stone-300/40 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">Live board</p>
            <p className="text-base font-bold tracking-tight text-stone-900">Pickups right now</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        <ul className="mt-4 space-y-2.5">
          {HERO_PICKUPS.map((pickup) => (
            <li
              key={pickup.qty}
              className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-stone-900">{pickup.qty}</p>
                <StatusBadge status={pickup.status} />
              </div>
              <p className="mt-1 text-xs text-stone-500">
                {pickup.from} <span aria-hidden="true">→</span> {pickup.to}
              </p>
              {pickup.code && (
                <p className="mt-1.5 text-[11px] text-stone-500">
                  Handover code{" "}
                  <span className="rounded-md border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-stone-700">
                    {pickup.code}
                  </span>
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-stone-100 pt-3 text-center">
          {[
            ["3", "open"],
            ["1", "claimed"],
            ["12", "delivered"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-lg font-black tabular-nums text-stone-900">{value}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 shadow-lg shadow-stone-300/40 sm:flex">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-700">
          <Icon name="shield" className="h-4 w-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-[11px] font-bold text-stone-900">Survey verified</span>
          <span className="block text-[10px] text-stone-500">Priority 1 · score 560</span>
        </span>
      </div>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-stone-50 bg-[radial-gradient(1100px_520px_at_10%_-10%,#ccfbf1_0%,transparent_60%),radial-gradient(900px_480px_at_100%_0%,#fef3c7_0%,transparent_55%)]">
        <div className={`${container} grid gap-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12 lg:pb-24 lg:pt-20`}>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-800 shadow-sm">
              <BrandMark className="h-5 w-5 rounded-md" />
              Community logistics, coordinated
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.04] tracking-tight text-stone-900 sm:text-5xl lg:text-[3.4rem]">
              Every blanket.
              <span className="block text-teal-700">Tracked end to end.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-stone-600 sm:text-lg">
              Blanket Run connects donors, collection points, shelters, volunteers and coordinators on
              one live board. Inventory stays current, community needs are verified, and every
              delivery leaves a record.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/app" className={buttonPrimary}>
                Open the live board
                <Icon name="arrow-right" />
              </Link>
              <Link to="/how-it-works" className={buttonSecondary}>
                See how it works
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-1.5">
                  <Icon name="check" className="h-4 w-4 text-teal-700" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <HeroBoard />
        </div>
      </section>

      {/* Stats band */}
      <section className="border-b border-stone-200 bg-white">
        <div className={`${container} grid grid-cols-2 gap-6 py-8 lg:grid-cols-4 lg:py-10`}>
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-black tracking-tight text-teal-800 sm:text-4xl">{stat.value}</p>
              <p className="mt-0.5 text-sm font-semibold text-stone-800">{stat.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works preview */}
      <section className="py-14 sm:py-20">
        <div className={container}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="How it works"
              title="From first donation to verified doorstep."
              description="Seven steps, each with a rule that keeps the board trustworthy — for donors, for volunteers and for the communities they serve."
            />
            <Link
              to="/how-it-works"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-900"
            >
              Full process <Icon name="arrow-right" />
            </Link>
          </div>

          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.slice(0, 4).map((step) => (
              <li
                key={step.number}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-sm font-black text-teal-800">
                  {step.number}
                </span>
                <h3 className="mt-4 text-base font-bold tracking-tight text-stone-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{step.text}</p>
                <p className="mt-3 flex items-start gap-1.5 border-t border-stone-100 pt-3 text-xs font-medium leading-snug text-teal-800">
                  <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {step.rule}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Roles preview */}
      <section className="border-y border-stone-200 bg-stone-50 py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="Built for every role"
            title="Five roles. One shared picture."
            description="Everyone sees the workspace they need — and nothing they don't. A role is picked once at setup and locked to the account."
          />

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROLE_OPTIONS.map((role) => (
              <Link
                key={role.value}
                to={`/roles#${roleSlug(role.value)}`}
                className="group flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <RoleIcon role={role.value} className="h-11 w-11" />
                  <h3 className="text-base font-bold tracking-tight text-stone-900">{role.title}</h3>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                  {ROLE_DETAILS[role.value].summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                  Explore role{" "}
                  <Icon
                    name="arrow-right"
                    className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}

            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-teal-300 bg-teal-50/60 p-5">
              <div>
                <h3 className="text-base font-bold tracking-tight text-stone-900">
                  Not sure where you fit?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Compare what each role can do, the responsibilities that come with it, and the rules
                  that apply to everyone.
                </p>
              </div>
              <Link
                to="/roles"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800"
              >
                Compare all roles <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Safeguards */}
      <section className="py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="Built to be accountable"
            title="Trust is a system, not a promise."
            description="Safeguards are enforced in the backend — not just hidden in the interface. Every role plays by the same rules."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SAFEGUARDS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon name="shield" className="h-5 w-5" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-stone-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-teal-700 shadow-sm">
                <Icon name="lock" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-stone-900">Privacy by design</p>
                <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-stone-600">
                  Surveys record household counts, not beneficiary identities. Your email is never shown
                  to other users. Read exactly what we collect and why in our Privacy Policy.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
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
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-stone-200 bg-stone-50 py-14 sm:py-20">
        <div className={container}>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <SectionHeading
              eyebrow="Questions"
              title="Good to know before you open the board."
              description="A few things people ask first. More answers are on the How it works page."
            />
            <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white shadow-sm">
              {FAQS.slice(0, 5).map((faq, index) => (
                <details key={faq.q} className="group px-5 py-4" open={index === 0}>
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

      <CtaBand />
    </>
  );
}
