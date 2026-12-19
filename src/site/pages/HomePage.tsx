import { Link } from "../../router";
import { RoleIcon } from "../../components/Brand";
import { StatusBadge } from "../../components/StatusBadge";
import { ROLE_OPTIONS } from "../../lib/role";
import { FAQS, ROLE_DETAILS, SAFEGUARDS, STEPS } from "../content";
import { roleSlug } from "../config";
import {
  CtaBand,
  Icon,
  SectionHeading,
  buttonPrimary,
  container,
} from "../ui";

const STATS = [
  { value: "5", label: "Roles on one board", note: "Points, shelters, volunteers, donors, coordinators" },
  { value: "9", label: "Item types tracked", note: "Clothing, food, education, hygiene, healthcare" },
  { value: "1", label: "Claim per pickup", note: "Conditional writes stop double claims" },
  { value: "0", label: "Unverified allocations", note: "Surveys are checked before stock moves" },
];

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

function DispatchLedger() {
  return (
    <div className="relative">
      <div className="card card-ink-shadow overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-ink/15 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-clay-dark">
              Dispatch ledger
            </p>
            <p className="mt-1.5 font-display text-[1.5rem] font-medium leading-none tracking-[-0.015em] text-ink">
              Pickups today
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-pine">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-pine" />
            Live
          </span>
        </div>

        <ul>
          {HERO_PICKUPS.map((pickup) => (
            <li
              key={pickup.qty}
              className="border-b border-dashed border-ink/15 px-5 py-4 last:border-b-0 sm:px-6"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-[1.3rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                  {pickup.qty}
                </p>
                <StatusBadge status={pickup.status} />
              </div>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-muted">
                <span className="text-ink-2">{pickup.from}</span>
                <span aria-hidden="true" className="text-clay">
                  →
                </span>
                <span>{pickup.to}</span>
              </p>
              {pickup.code && (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  Handover code
                  <span className="ml-2 border border-ink/20 bg-paper px-1.5 py-0.5 font-semibold tracking-[0.14em] text-ink">
                    {pickup.code}
                  </span>
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-3 border-t border-ink/15 bg-paper/60">
          {[
            ["3", "Open"],
            ["1", "Claimed"],
            ["12", "Delivered"],
          ].map(([value, label], index) => (
            <div
              key={label}
              className={`px-5 py-4 sm:px-6 ${index > 0 ? "border-l border-ink/10" : ""}`}
            >
              <p className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.015em] text-ink">
                {value}
              </p>
              <p className="mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Rubber stamp */}
      <div className="absolute -right-4 -top-5 hidden rotate-[5deg] border-2 border-clay bg-paper-2 px-3.5 py-2 sm:block">
        <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-clay-dark">
          Survey verified
        </p>
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
          Priority 1 · score 560
        </p>
      </div>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="paper-weave relative overflow-hidden border-b border-line">
        <div
          className={`${container} grid gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-20`}
        >
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-clay-dark">
              <span aria-hidden="true" className="h-px w-8 bg-clay" />
              Donor to doorstep · one live board
            </p>
            <h1 className="mt-6 font-display text-[2.85rem] font-medium leading-[0.97] tracking-[-0.032em] text-ink sm:text-[3.7rem] lg:text-[4.15rem]">
              Every blanket,
              <em className="block italic text-clay">tracked end to end.</em>
            </h1>
            <p className="mt-6 max-w-[35rem] text-[16.5px] leading-[1.65] text-ink-2">
              Blanket Run connects donors, collection points, shelters, volunteers and coordinators on
              one shared board. Inventory stays current, community needs are verified, and every
              delivery leaves a record.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link to="/app" className={buttonPrimary}>
                Open the live board
                <Icon name="arrow-right" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[13.5px] font-semibold text-ink transition hover:border-clay hover:text-clay-dark"
              >
                See how it works
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ul className="mt-11 flex flex-wrap gap-x-7 gap-y-2 border-t border-ink/15 pt-4 font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-muted">
              {["Verified surveys", "One-claim pickups", "Signed delivery records"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 bg-pine" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <DispatchLedger />
        </div>
      </section>

      {/* Editorial statement */}
      <section className="bg-navy-deep text-paper-2">
        <div
          className={`${container} grid gap-7 py-12 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10 md:py-16`}
        >
          <p className="kicker-light pt-1.5">The problem</p>
          <div className="grid gap-7 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14">
            <p className="font-display text-[1.6rem] font-normal leading-[1.28] tracking-[-0.015em] text-paper-2 sm:text-[2rem]">
              Winter donations pile up at collection points while shelters run short. The hard part
              isn&apos;t generosity — it&apos;s knowing what is in stock, what a community actually
              needs, and who is already on the way.
            </p>
            <p className="max-w-sm text-[14px] leading-relaxed text-paper-2/65 lg:pt-1.5">
              Blanket Run is one shared board for that gap: live stock, verified needs, one-claim
              pickups and a written record of every handover.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-line bg-paper-2">
        <div className={`${container} grid grid-cols-2 gap-x-6 gap-y-9 py-11 lg:grid-cols-4 lg:py-14`}>
          {STATS.map((stat) => (
            <div key={stat.label} className="border-l-2 border-clay pl-4 sm:pl-5">
              <p className="font-display text-[2.5rem] font-medium leading-none tracking-[-0.02em] text-ink">
                {stat.value}
              </p>
              <p className="mt-2.5 text-[13.5px] font-semibold text-ink">{stat.label}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works preview */}
      <section className="py-16 sm:py-24">
        <div className={container}>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              index="01"
              eyebrow="The process"
              title="From first donation to verified doorstep."
              description="Seven steps, each with a rule that keeps the board trustworthy — for donors, for volunteers and for the communities they serve."
            />
            <Link to="/how-it-works" className="link-arrow shrink-0 pb-1">
              Full process <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ol className="mt-10 border-t border-ink/25">
            {STEPS.slice(0, 4).map((step) => (
              <li
                key={step.number}
                className="grid gap-2.5 border-b border-line py-6 sm:grid-cols-[4rem_minmax(0,1.05fr)_minmax(0,1fr)] sm:gap-6 lg:gap-10"
              >
                <span className="font-display text-[1.45rem] leading-none text-clay">
                  {step.number}
                </span>
                <h3 className="font-display text-[1.45rem] font-medium leading-tight tracking-[-0.012em] text-ink">
                  {step.title}
                </h3>
                <div>
                  <p className="text-[14px] leading-relaxed text-ink-2">{step.text}</p>
                  <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-clay-dark">
                      Rule
                    </span>
                    <span className="text-[12px] leading-snug text-muted">{step.rule}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Roles directory */}
      <section className="border-y border-line bg-paper-2 py-16 sm:py-24">
        <div className={container}>
          <SectionHeading
            index="02"
            eyebrow="Built for every role"
            title="Five roles. One shared picture."
            description="Everyone sees the workspace they need — and nothing they don't. A role is picked once at setup and locked to the account."
          />

          <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {ROLE_OPTIONS.map((role, index) => (
              <Link
                key={role.value}
                to={`/roles#${roleSlug(role.value)}`}
                className="group flex flex-col border-b border-r border-line bg-paper-2 p-6 transition hover:bg-paper sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <RoleIcon role={role.value} className="h-10 w-10" />
                  <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
                    R-0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[1.55rem] font-medium leading-none tracking-[-0.015em] text-ink">
                  {role.title}
                </h3>
                <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-ink-2">
                  {ROLE_DETAILS[role.value].summary}
                </p>
                <span className="link-arrow mt-6">
                  Explore role{" "}
                  <Icon
                    name="arrow-right"
                    className="h-3.5 w-3.5 transition group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}

            <div className="flex flex-col justify-between border-b border-r border-line bg-paper p-6 sm:p-7">
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-muted">R-06</p>
                <h3 className="mt-6 font-display text-[1.55rem] font-medium leading-[1.1] tracking-[-0.015em] text-ink">
                  Not sure where you fit?
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
                  Compare what each role can do, the responsibilities that come with it, and the rules
                  that apply to everyone.
                </p>
              </div>
              <Link to="/roles" className="link-arrow mt-6">
                Compare all roles <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Safeguards */}
      <section className="ink-weave py-16 text-paper-2 sm:py-24">
        <div className={container}>
          <SectionHeading
            dark
            index="03"
            eyebrow="Safeguards"
            title="Trust is a system, not a promise."
            description="Safeguards are enforced in the backend — not just hidden in the interface. Every role plays by the same rules."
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

          <div className="mt-12 flex flex-col gap-6 border border-paper-2/15 bg-paper-2/[0.04] p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center border border-paper-2/25 text-gold">
                <Icon name="lock" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-[1.3rem] font-medium leading-tight text-paper-2">
                  Privacy by design
                </p>
                <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-paper-2/65">
                  Surveys record household counts, not beneficiary identities. Your email is never
                  shown to other users. Read exactly what we collect and why in our Privacy Policy.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link to="/privacy" className="btn btn-outline-light btn-sm">
                Privacy Policy
              </Link>
              <Link to="/terms" className="btn btn-outline-light btn-sm">
                Terms of Use
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-28 py-16 sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16`}>
          <SectionHeading
            index="04"
            eyebrow="Questions"
            title="Good to know before you open the board."
            description="A few things people ask first. More answers are on the How it works page."
          />
          <div className="border-t border-ink/25">
            {FAQS.slice(0, 5).map((faq, index) => (
              <details key={faq.q} className="group border-b border-line py-5" open={index === 0}>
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

      <CtaBand />
    </>
  );
}
