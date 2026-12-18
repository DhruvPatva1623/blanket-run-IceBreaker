import { Link } from "../../router";
import { RoleIcon } from "../../components/Brand";
import { ROLE_OPTIONS } from "../../lib/role";
import { ROLE_DETAILS, SHARED_RULES } from "../content";
import { roleSlug } from "../config";
import { Breadcrumbs, CtaBand, Icon, SectionHeading, buttonPrimary, container } from "../ui";

export function RolesPage() {
  return (
    <>
      <section className="border-b border-stone-200 bg-stone-50 bg-[radial-gradient(900px_420px_at_15%_-20%,#ccfbf1_0%,transparent_60%)]">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Roles" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Roles</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
              One shared board.{" "}
              <span className="text-teal-700">Five clear roles.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              Each account chooses a role once at setup. That role decides which workspace you see and
              what you can change, so everyone can focus on their part of the journey.
            </p>
          </div>

          <nav aria-label="Roles on this page" className="mt-7 flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((role) => (
              <a
                key={role.value}
                href={`#${roleSlug(role.value)}`}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:border-teal-300 hover:text-teal-800"
              >
                <RoleIcon role={role.value} className="h-6 w-6 rounded-lg" />
                {role.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className={`${container} space-y-6`}>
          {ROLE_OPTIONS.map((role, index) => {
            const detail = ROLE_DETAILS[role.value];
            return (
              <article
                key={role.value}
                id={detail.slug}
                className="scroll-mt-24 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 border-b border-stone-100 bg-stone-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div className="flex items-start gap-4">
                    <RoleIcon role={role.value} className="h-12 w-12 sm:h-14 sm:w-14" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">
                        Role {String(index + 1).padStart(2, "0")}
                      </p>
                      <h2 className="mt-0.5 text-xl font-black tracking-tight text-stone-900 sm:text-2xl">
                        {role.title}
                      </h2>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
                        {detail.summary}
                      </p>
                    </div>
                  </div>
                  <Link to="/app" className={`${buttonPrimary} shrink-0 px-4 py-2 text-xs`}>
                    Open this role
                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500">
                      What you can do
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {detail.canDo.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700">
                          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-800">
                      Your responsibilities
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {detail.responsibilities.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700">
                          <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-stone-50 py-14 sm:py-20">
        <div className={container}>
          <SectionHeading
            eyebrow="Mandatory rules"
            title="Rules that apply to everyone."
            description="These are not optional guidelines. Accounts that break them can be restricted or removed, and serious misuse may be reported."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SHARED_RULES.map((rule) => (
              <div key={rule.title} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-900 text-white">
                  <Icon name="lock" className="h-4 w-4" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-stone-900">{rule.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{rule.text}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-stone-500">
            Using Blanket Run means you agree to the{" "}
            <Link to="/terms" className="font-semibold text-teal-700 underline underline-offset-2">
              Terms of Use
            </Link>{" "}
            and acknowledge the{" "}
            <Link to="/privacy" className="font-semibold text-teal-700 underline underline-offset-2">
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
