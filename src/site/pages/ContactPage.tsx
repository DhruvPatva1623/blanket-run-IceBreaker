import { useState } from "react";
import { Link } from "../../router";
import { SITE } from "../config";
import { Icon, PageHeader, container } from "../ui";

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

function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className="text-clay">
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
  const valid = name.trim().length >= 2 && emailValid && message.trim().length >= 10 && consent;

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
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
        kicker="Contact"
        title={
          <>
            Talk to the <em className="italic text-clay">Blanket Run team.</em>
          </>
        }
        lead="Questions about a role, a privacy request, a partnership or something that looks wrong on the board — send us a message and we will route it to the right person."
      />

      <section className="py-12 sm:py-16">
        <div className={`${container} grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16`}>
          {/* Form */}
          <div className="card p-6 sm:p-8">
            <p className="kicker">Write to us</p>
            <h2 className="mt-2.5 font-display text-[2rem] font-medium leading-none tracking-[-0.02em] text-ink">
              Send a message
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Fields marked <span className="font-semibold text-clay">*</span> are mandatory. Your
              message opens in your email app so you have a copy of what you send.
            </p>

            {sent && (
              <div
                role="status"
                className="mt-5 border-l-2 border-pine bg-paper px-4 py-3 text-[13.5px] leading-relaxed text-ink-2"
              >
                Your email app should open with your message ready to send. If it doesn&apos;t, write to{" "}
                <a href={`mailto:${SITE.email}`} className="link-underline">
                  {SITE.email}
                </a>{" "}
                directly.
              </div>
            )}

            <form onSubmit={submit} className="mt-7 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">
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
                    className="field-input"
                  />
                </label>
                <label className="block">
                  <span className="field-label">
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
                    className="field-input"
                  />
                  {email.length > 0 && !emailValid && (
                    <span className="mt-1.5 block text-[11px] text-danger">
                      Enter a valid email address so we can reply.
                    </span>
                  )}
                </label>
              </div>

              <label className="block">
                <span className="field-label">
                  Topic
                  <RequiredMark />
                </span>
                <select
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  required
                  className="field-input"
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="field-label">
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
                  className="field-input resize-y"
                />
                <span className="mt-1.5 flex items-center justify-between gap-4 text-[11px] text-muted">
                  <span>At least 10 characters. Do not include sensitive personal data.</span>
                  <span className="shrink-0 font-mono tabular-nums">{message.length}/1500</span>
                </span>
              </label>

              <label className="flex items-start gap-3 border border-line bg-paper p-4">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span className="text-[12.5px] leading-relaxed text-ink-2">
                  <strong className="font-semibold text-ink">Mandatory consent.</strong> I agree that
                  Blanket Run may use my name, email and message to respond to this enquiry, as
                  described in the{" "}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline"
                  >
                    Privacy Policy
                  </a>
                  .
                  <RequiredMark />
                </span>
              </label>

              <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Response aim · 2 working days
                </p>
                <button type="submit" disabled={!valid} className="btn btn-primary">
                  <Icon name="mail" />
                  Send message
                </button>
              </div>
              {!valid && (
                <p className="text-[11.5px] text-muted">
                  Complete every mandatory field and tick the consent box to enable sending.
                </p>
              )}
            </form>
          </div>

          {/* Side info */}
          <div className="space-y-10">
            <div className="border-t border-ink/25 pt-5">
              <h2 className="kicker">Direct contacts</h2>
              <ul className="mt-5 space-y-5">
                <li>
                  <p className="text-[13.5px] font-semibold text-ink">General &amp; partnerships</p>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="mt-1 inline-flex items-center gap-2 text-[14px] font-medium text-clay-dark transition hover:text-ink"
                  >
                    <Icon name="mail" className="h-4 w-4" /> {SITE.email}
                  </a>
                </li>
                <li>
                  <p className="text-[13.5px] font-semibold text-ink">Privacy &amp; data requests</p>
                  <a
                    href={`mailto:${SITE.privacyEmail}`}
                    className="mt-1 inline-flex items-center gap-2 text-[14px] font-medium text-clay-dark transition hover:text-ink"
                  >
                    <Icon name="mail" className="h-4 w-4" /> {SITE.privacyEmail}
                  </a>
                </li>
                <li>
                  <p className="text-[13.5px] font-semibold text-ink">Grievance officer</p>
                  <a
                    href={`mailto:${SITE.grievanceEmail}`}
                    className="mt-1 inline-flex items-center gap-2 text-[14px] font-medium text-clay-dark transition hover:text-ink"
                  >
                    <Icon name="mail" className="h-4 w-4" /> {SITE.grievanceEmail}
                  </a>
                </li>
              </ul>
              <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-[12px] text-muted">
                <Icon name="clock" className="h-3.5 w-3.5" /> Typical response: 2 working days
              </p>
            </div>

            <div className="border border-gold/70 bg-gold/[0.1] p-5">
              <p className="flex items-center gap-2.5 font-display text-[1.4rem] font-medium leading-none tracking-[-0.01em] text-ink">
                <Icon name="alert" className="h-5 w-5 text-gold-dark" /> In an emergency
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-2">
                Blanket Run is not an emergency service and our inbox is not monitored around the clock.
                If someone is in immediate danger or needs urgent medical help, contact your local
                emergency services or the nearest hospital right away.
              </p>
            </div>

            <div className="border-t border-ink/25 pt-5">
              <h2 className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.01em] text-ink">
                Looking for quick answers?
              </h2>
              <ul className="mt-4 space-y-3">
                <li>
                  <Link to="/how-it-works#faq" className="link-arrow">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Frequently asked questions
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="link-arrow">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="link-arrow">
                    <Icon name="arrow-right" className="h-3.5 w-3.5" /> Terms of Use
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="link-arrow">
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
