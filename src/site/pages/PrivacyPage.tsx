import { Link } from "../../router";
import { LegalCallout, LegalLayout, LegalSection } from "../LegalLayout";
import { SITE } from "../config";
import { Icon } from "../ui";

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "controller", label: "Who we are" },
  { id: "data-we-collect", label: "Information we collect" },
  { id: "how-we-use", label: "How we use information" },
  { id: "legal-basis", label: "Consent and legal basis" },
  { id: "community-data", label: "Community data & minimisation" },
  { id: "sharing", label: "Sharing and disclosure" },
  { id: "security-retention", label: "Security and retention" },
  { id: "your-rights", label: "Your rights and choices" },
  { id: "cookies", label: "Cookies and local storage" },
  { id: "children", label: "Children's data" },
  { id: "international", label: "Where data is stored" },
  { id: "preview", label: "Preview builds" },
  { id: "changes", label: "Changes to this policy" },
  { id: "contact", label: "Contact and grievances" },
];

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="How Blanket Run collects, uses, protects and retains information — and the choices you have over your data."
      toc={TOC}
      contactEmail={SITE.privacyEmail}
    >
      <LegalCallout>
        <strong>In short:</strong> we collect the account details needed to sign you in and the
        operational records needed to run the live board. Community surveys record household counts,
        not beneficiary identities. We never sell personal data, and analytics are off unless you
        allow them.
      </LegalCallout>

      <LegalSection id="overview" title="1. Overview">
        <p>
          This Privacy Policy explains how Blanket Run (“Blanket Run”, “we”, “us” or “our”) handles
          information when you visit our website, use our application or interact with our team.
        </p>
        <p>
          It applies to all five roles on the platform — collection points, shelters, volunteers,
          donors and coordinators — and to visitors who only browse the public pages.
        </p>
        <p>
          By using Blanket Run, you acknowledge that you have read this policy. Where we rely on your
          consent, we ask for it separately and you can withdraw it at any time.
        </p>
      </LegalSection>

      <LegalSection id="controller" title="2. Who we are">
        <p>
          Blanket Run is a community logistics platform based in {SITE.region}. For the purposes of
          applicable data protection law, Blanket Run is the controller responsible for the personal
          data described in this policy.
        </p>
        <p>
          For privacy questions or requests, contact{" "}
          <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a>. For grievances, see
          section 15 below.
        </p>
      </LegalSection>

      <LegalSection id="data-we-collect" title="3. Information we collect">
        <h3>Account information</h3>
        <ul>
          <li>
            <strong>Email address</strong> and authentication credentials, managed by Amazon Cognito.
            Passwords are handled by Cognito and are never visible to Blanket Run.
          </li>
          <li>
            <strong>Display name</strong> and the <strong>role</strong> you choose (collection point,
            shelter, volunteer, donor or coordinator). A role is chosen once and locked to the account.
          </li>
          <li>Your account identifier and sign-in session tokens.</li>
        </ul>

        <h3>Operational records</h3>
        <ul>
          <li>
            <strong>Collection points:</strong> point name, directions or location text, and optionally
            latitude and longitude.
          </li>
          <li>
            <strong>Stock:</strong> item type, count, condition, description and expiry information
            where provided.
          </li>
          <li>
            <strong>Needs and pickups:</strong> shelter name, requested items and quantities, status,
            claimed volunteer, verification codes, substitute items and delivery status.
          </li>
          <li>
            <strong>Delivery records:</strong> recipient acknowledgement name, delivery timestamp and
            the volunteer or point involved.
          </li>
          <li>
            <strong>Community surveys:</strong> community name, location text, optional latitude and
            longitude, household count, counts of children, elderly people and women, living
            conditions, need indicators, the primary item needed and quantities, reviewer notes and
            priority score.
          </li>
          <li>
            <strong>Donations:</strong> donor name, contribution type, amount or item quantity,
            category, optional category budget preferences and notes.
          </li>
          <li>
            <strong>Audit logs:</strong> the action taken, the role and display name of the actor, the
            related record and a timestamp.
          </li>
        </ul>

        <h3>Information you send us</h3>
        <ul>
          <li>
            When you contact us, we receive the name, email address and message content you choose to
            provide.
          </li>
        </ul>

        <h3>Technical information</h3>
        <ul>
          <li>
            Essential browser storage used to keep you signed in and remember your preferences (see
            the <Link to="/cookies">Cookie Policy</Link>).
          </li>
          <li>
            Standard server logs that may include your IP address, browser and device type, and the
            time of your request.
          </li>
        </ul>

        <LegalCallout>
          <strong>We do not ask for</strong> government identifiers, payment card or bank details,
          medical records or the identities of people receiving aid. Blanket Run does not process
          payments.
        </LegalCallout>
      </LegalSection>

      <LegalSection id="how-we-use" title="4. How we use information">
        <ul>
          <li>Create and maintain your account, and assign the role you select.</li>
          <li>Operate the live board: show stock, needs, pickups and surveys to the roles that need them.</li>
          <li>Match stock to verified needs, prevent duplicate claims and warn volunteers when a need changes.</li>
          <li>Verify community surveys, calculate priority scores and allocate available stock.</li>
          <li>Record deliveries with verification codes, acknowledgements and timestamps.</li>
          <li>Produce donor transparency records showing contributions, utilisation and verified deliveries.</li>
          <li>Maintain audit logs, investigate misuse and keep the platform secure.</li>
          <li>Respond to your questions, requests and feedback.</li>
          <li>Understand aggregate page usage — only if you have enabled optional analytics.</li>
        </ul>
        <p>
          We do not sell or rent personal data, and we do not use it for advertising. We do not make
          automated decisions with legal effect about individuals; priority scores apply to verified
          community surveys, not to people.
        </p>
      </LegalSection>

      <LegalSection id="legal-basis" title="5. Consent and legal basis">
        <p>
          We process personal data under the Digital Personal Data Protection Act, 2023 and other
          applicable law. Depending on the activity, we rely on:
        </p>
        <ul>
          <li>
            <strong>Your consent</strong> — to create your account, to publish the contribution or
            survey records you submit, to display a donor name in transparency records, and for
            optional analytics.
          </li>
          <li>
            <strong>Performing the service you requested</strong> — running the board, matching
            pickups and recording deliveries.
          </li>
          <li>
            <strong>Safety and security</strong> — protecting the platform, preventing fraud, double
            claims and misuse.
          </li>
          <li>
            <strong>Legal compliance</strong> — where we are required to retain or disclose
            information by law.
          </li>
        </ul>
        <p>
          You can withdraw consent at any time by writing to{" "}
          <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a>. Withdrawal does not affect
          processing that already happened, but it may mean we can no longer provide the account or
          the board features that depend on that data.
        </p>
      </LegalSection>

      <LegalSection id="community-data" title="6. Community data & minimisation">
        <p>
          Surveys exist to help coordinators prioritise resources — not to build profiles of
          individuals. We deliberately limit what a survey collects:
        </p>
        <ul>
          <li>Record household and demographic counts, never names, phone numbers or ID numbers.</li>
          <li>Do not write medical details, caste, religion or personal circumstances in free-text notes.</li>
          <li>Latitude and longitude are optional. Omit them if you are unsure about sharing location.</li>
          <li>Collect survey information with the community's knowledge and consent.</li>
          <li>
            Recipient names on delivery records are used only to acknowledge handover and are shown
            in verified delivery records and audit logs.
          </li>
        </ul>
        <p>
          If personal information about another person is submitted by mistake, tell us at{" "}
          <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a> and we will take reasonable
          steps to remove it.
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="7. Sharing and disclosure">
        <ul>
          <li>
            <strong>Other signed-in users</strong> — board records (stock, needs, pickups, verified
            surveys, donation records and audit logs) are visible to signed-in roles according to
            their workspace. Your login profile, including your email address, is readable only by
            you. Display names appear on records you create.
          </li>
          <li>
            <strong>Service providers</strong> — we use Amazon Web Services (AWS Amplify, Amazon
            Cognito, AWS AppSync, AWS Lambda and Amazon DynamoDB) to host and run the platform. They
            process data on our instructions and are bound by their own security obligations.
          </li>
          <li>
            <strong>Legal and safety</strong> — we may disclose information if required by law, or
            where necessary to protect the safety, rights or property of Blanket Run, our users or
            the public.
          </li>
          <li>
            <strong>Organisational changes</strong> — if the platform is merged or transferred, data
            may move to the successor under the same protections.
          </li>
        </ul>
        <p>We do not sell, rent or trade personal data with anyone.</p>
      </LegalSection>

      <LegalSection id="security-retention" title="8. Security and retention">
        <p>
          We use administrative, technical and physical safeguards designed to protect information:
          encrypted connections (HTTPS), role-based access rules in the backend, least-privilege
          permissions for backend functions, conditional database writes to prevent conflicting
          updates, and audit logging. No method of transmission or storage is completely secure, so we
          cannot guarantee absolute security.
        </p>
        <p>
          We keep personal data for as long as your account is active or as needed to provide the
          platform, comply with legal obligations, resolve disputes and maintain audit records. When
          data is no longer needed, we delete or anonymise it.
        </p>
        <p>
          You can ask us to delete your account and associated personal data. Some records may be
          retained where needed for audit integrity, fraud prevention or legal compliance.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="9. Your rights and choices">
        <p>Subject to applicable law, including the Digital Personal Data Protection Act, 2023, you can:</p>
        <ul>
          <li>Ask for a summary of the personal data we hold about you and how it is processed.</li>
          <li>Ask us to correct, update or complete inaccurate information.</li>
          <li>Ask us to erase your personal data, subject to legal and audit retention needs.</li>
          <li>Withdraw consent and change your cookie choices at any time.</li>
          <li>Nominate another person to exercise your rights in the event of death or incapacity, where the law provides.</li>
          <li>Raise a grievance with us, and complain to the Data Protection Board of India if you are not satisfied.</li>
        </ul>
        <p>
          To make a request, email{" "}
          <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a>. We may need to verify your
          identity before acting on a request and will respond within the time required by law.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="10. Cookies and local storage">
        <p>
          We use essential browser storage to keep you signed in and remember your privacy choices.
          Optional analytics storage is off unless you enable it. Read the{" "}
          <Link to="/cookies">Cookie Policy</Link> for the exact storage keys, purposes and durations,
          and use “Cookie settings” in the footer to change your choice.
        </p>
      </LegalSection>

      <LegalSection id="children" title="11. Children's data">
        <p>
          Blanket Run is intended for use by organisations and adults coordinating relief
          activities. It is not directed to children under 18, and we do not knowingly collect
          personal data from children. If you believe a child has provided us personal data, contact
          us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection id="international" title="12. Where data is stored">
        <p>
          The platform is hosted on Amazon Web Services infrastructure. Production data is stored in
          the AWS Region configured for the deployment. If information is accessed from or processed
          in another country, we take steps to ensure it receives the protections described here and
          any safeguards required by applicable law.
        </p>
      </LegalSection>

      <LegalSection id="preview" title="13. Preview builds">
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-[13px] leading-relaxed text-amber-900">
          When the website shows a “Preview build” label, the sample board runs entirely in your
          browser. Your selected preview role is stored in session storage and sample records are
          stored in local storage. Nothing is sent to Blanket Run or AWS. Use “Reset preview data” in
          the preview banner or clear your browser storage to remove it.
        </div>
      </LegalSection>

      <LegalSection id="changes" title="14. Changes to this policy">
        <p>
          We may update this policy as the platform evolves. The “Last updated” date at the top of
          the page will change, and material changes will be highlighted on the website or in the
          app before they apply. Continued use after the effective date means you accept the updated
          policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="15. Contact and grievances">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-700">
              <Icon name="mail" className="h-4 w-4 text-teal-700" /> Privacy requests
            </span>
            <a href={`mailto:${SITE.privacyEmail}`} className="mt-1 block text-sm font-semibold">
              {SITE.privacyEmail}
            </a>
            <span className="mt-1 block text-xs text-stone-500">
              Access, correction, erasure and consent withdrawal.
            </span>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-700">
              <Icon name="shield" className="h-4 w-4 text-teal-700" /> Grievance officer
            </span>
            <a href={`mailto:${SITE.grievanceEmail}`} className="mt-1 block text-sm font-semibold">
              {SITE.grievanceEmail}
            </a>
            <span className="mt-1 block text-xs text-stone-500">
              Complaints about how your data is handled.
            </span>
          </div>
        </div>
        <p>
          We aim to acknowledge privacy requests within a few working days. If you are not satisfied
          with our response, you may complain to the Data Protection Board of India or another
          competent authority.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
