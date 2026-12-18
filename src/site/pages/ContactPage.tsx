import { useState } from "react";
import { Link } from "../../router";
import { SITE } from "../config";
import { Breadcrumbs, Icon, container } from "../ui";

const TOPICS = [
  "General question",
  "Volunteer or coordinator support",
  "Partnership or CSR",
  "Privacy or data request",
  "Accessibility feedback",
  "Report a problem or misuse",
  "Something else",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className="text-red-600">
        {" "}
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);

  const emailValid = EMAIL_PATTERN.test(email.trim());
  const valid =
    name.trim().length >= 2 && emailValid && message.trim().length >= 10 && consent;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid) return;

    const subject = `[Blanket Run] ${topic}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Topic: ${topic}`,
      "",
      message.trim(),
      "",
      "— Sent from the Blanket Run contact page. I consent to Blanket Run processing this message.",
    ].join("\n");

    const href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    window.location.href = href;
  }

  return (
    <>
      <section className="border-b border-stone-200 bg-stone-50 bg-[radial-gradient(900px_420px_at_15%_-20%,#ccfbf1_0%,transparent_60%)]">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Contact</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
              Talk to the <span className="text-teal-700">Blanket Run team.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              Questions about a role, a privacy request, a partnership or something that looks wrong on
              the board — send us a message and we will route it to the right person.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className={`${container} grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10`}>
          {/* Form */}
          <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-black tracking-tight text-stone-900">Send a message</h2>
            <p className="mt-1 text-sm text-stone-600">
              Fields marked with <span className="font-semibold text-red-600">*</span> are mandatory.
              Your message opens in your email app so you have a copy of what you send.
            </p>

            {sent && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm leading-relaxed text-teal-900"
              >
                Your email app should open with your message ready to send. If it doesn&apos;t, write to{" "}
                <a href={`mailto:${SITE.email}`} className="font-semibold underline underline-offset-2">
                  {SITE.email}
                </a>{" "}
                directly.
              </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">
                    Your name
                    <RequiredMark />
                  </span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder="How we should address you"
                    className={fieldClass}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">
                    Email address
                    <RequiredMark />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    maxLength={120}
                    autoComplete="email"
                    placeholder="you@example.org"
                    aria-invalid={email.length > 0 && !emailValid}
                    className={fieldClass}
                  />
                  {email.length > 0 && !emailValid && (
                    <span className="mt-1 block text-[11px] text-red-700">
                      Enter a valid email address so we can reply.
                    </span>
                  )}
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-stone-700">
                  Topic
                  <RequiredMark />
                </span>
                <select
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  required
                  className={fieldClass}
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-stone-700">
                  Message
                  <RequiredMark />
                </span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  minLength={10}
                  maxLength={1500}
                  rows={5}
                  placeholder="Tell us what you need help with. Please do not include personal details of beneficiaries or anyone else."
                  className={`${fieldClass} resize-y`}
                />
                <span className="mt-1 flex items-center justify-between text-[11px] text-stone-500">
                  <span>At least 10 characters. Do not include sensitive personal data.</span>
                  <span className="tabular-nums">{message.length}/1500</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700"
                />
                <span className="text-xs leading-relaxed text-stone-600">
                  <strong className="font-semibold text-stone-800">Mandatory consent.</strong> I agree
                  that Blanket Run may use my name, email and message to respond to this enquiry, as
                  described in the{" "}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-teal-700 underline underline-offset-2"
                  >
                    Privacy Policy
                  </a>
                  .<RequiredMark />
                </span>
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-stone-500">
                  We aim to respond within two working days.
                </p>
                <button
                  type="submit"
                  disabled={!valid}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                >
                  <Icon name="mail" />
                  Send message
                </button>
              </div>
              {!valid && (
                <p className="text-[11px] text-stone-500">
                  Complete every mandatory field and tick the consent box to enable sending.
                </p>
              )}
            </form>
          </div>

          {/* Side info */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
                Direct contacts
              </h2>
              <ul className="mt-4 space-y-4">
                <li>
                  <p className="text-xs font-semibold text-stone-800">General &amp; partnerships</p>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
                  >
                    <Icon name="mail" /> {SITE.email}
                  </a>
                </li>
                <li>
                  <p className="text-xs font-semibold text-stone-800">Privacy &amp; data requests</p>
                  <a
                    href={`mailto:${SITE.privacyEmail}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
                  >
                    <Icon name="mail" /> {SITE.privacyEmail}
                  </a>
                </li>
                <li>
                  <p className="text-xs font-semibold text-stone-800">Grievance officer</p>
                  <a
                    href={`mailto:${SITE.grievanceEmail}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
                  >
                    <Icon name="mail" /> {SITE.grievanceEmail}
                  </a>
                </li>
              </ul>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-stone-500">
                <Icon name="clock" className="h-3.5 w-3.5" /> Typical response: 2 working days
              </p>
            </div>

            <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 sm:p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-amber-950">
                <Icon name="alert" className="h-4.5 w-4.5" /> In an emergency
              </p>
              <p className="mt-2 text-xs leading-relaxed text-amber-900">
                Blanket Run is not an emergency service and our inbox is not monitored around the
                clock. If someone is in immediate danger or needs urgent medical help, contact your
                local emergency services or the nearest hospital right away.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5 text-sm sm:p-6">
              <p className="font-bold text-stone-900">Looking for quick answers?</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/how-it-works#faq" className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Frequently asked questions
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Terms of Use
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
