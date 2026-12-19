import { Link } from "../../router";
import { RoleIcon } from "../../components/Brand";
import { ROLE_OPTIONS } from "../../lib/role";
import { ROLE_DETAILS, SHARED_RULES } from "../content";
import { roleSlug } from "../config";
import { CtaBand, Icon, PageHeader, SectionHeading, buttonPrimary, container } from "../ui";

export function RolesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Roles" }]}
        kicker="Roles"
        title={
          <>
            One shared board. <em className="italic text-clay">Five clear roles.</em>
          </>
        }
        lead="Each account chooses a role once at setup. That role decides which workspace you see and what you can change, so everyone can focus on their part of the journey."
      >
        <nav aria-label="Roles on this page" className="mt-8 flex flex-wrap gap-2.5 border-t border-ink/15 pt-6">
          {ROLE_OPTIONS.map((role) => (
            <a
              key={role.value}
              href={`#${roleSlug(role.value)}`}
              className="inline-flex items-center gap-2 border border-ink/20 bg-paper-2 px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:border-clay hover:text-clay-dark"
            >
              <RoleIcon role={role.value} className="h-6 w-6 border-0 bg-transparent" />
              {role.title}
            </a>
          ))}
        </nav>
      </PageHeader>

      <section className="py-4 sm:py-6">
        <div className={container}>
          {ROLE_OPTIONS.map((role, index) => {
            const detail = ROLE_DETAILS[role.value];
            return (
              <article
                key={role.value}
                id={detail.slug}
                className="scroll-mt-28 border-b border-line py-10 last:border-b-0 sm:py-14"
              >
                <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
                  {/* Role intro */}
                  <div>
                    <div className="flex items-center gap-3">
                      <RoleIcon role={role.value} className="h-11 w-11" />
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                        Role {String(index + 1).padStart(2, "0")} / 05
                      </span>
                    </div>
                    <h2 className="mt-5 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.02em] text-ink sm:text-[2.25rem]">
                      {role.title}
                    </h2>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{detail.summary}</p>
                    <Link to="/app" className={`${buttonPrimary} btn-sm mt-6`}>
                      Open this role
                      <Icon name="arrow-right" className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Role detail */}
                  <div className="grid gap-8 sm:grid-cols-2 sm:gap-10">
                    <div className="border-t border-ink/25 pt-5">
                      <h3 className="kicker">What you can do</h3>
                      <ul className="mt-4 space-y-3">
                        {detail.canDo.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink-2">
                            <Icon name="check" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-pine" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-clay/60 bg-paper-2/60 p-5 pt-4">
                      <h3 className="kicker">Your responsibilities</h3>
                      <ul className="mt-4 space-y-3">
                        {detail.responsibilities.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink-2">
                            <span
                              aria-hidden="true"
                              className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-clay"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Shared rules */}
      <section className="border-y border-line bg-paper-2 py-16 sm:py-24">
        <div className={container}>
          <SectionHeading
            index="06"
            eyebrow="Mandatory rules"
            title="Rules that apply to everyone."
            description="These are not optional guidelines. Accounts that break them can be restricted or removed, and serious misuse may be reported."
          />
          <div className="mt-11 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {SHARED_RULES.map((rule, index) => (
              <div key={rule.title} className="border-t border-ink/25 pt-5">
                <span className="font-mono text-[10px] tracking-[0.12em] text-clay-dark">
                  M-0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                  {rule.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{rule.text}</p>
              </div>
            ))}
          </div>

          <p className="mt-10 max-w-3xl border-t border-ink/15 pt-5 text-[13px] leading-relaxed text-muted">
            Using Blanket Run means you agree to the{" "}
            <Link to="/terms" className="link-underline">
              Terms of Use
            </Link>{" "}
            and acknowledge the{" "}
            <Link to="/privacy" className="link-underline">
              Privacy Policy
            </Link>
            . The role you choose is permanent for that account and cannot be changed later.
          </p>
        </div>
      </section>

      <CtaBand title="Find your place on the board." />
    </>
  );
}
