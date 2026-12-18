import { Link } from "../../router";
import { LegalCallout, LegalLayout, LegalSection } from "../LegalLayout";
import { SITE } from "../config";

const TOC = [
  { id: "acceptance", label: "Acceptance of these terms" },
  { id: "platform", label: "About the platform" },
  { id: "accounts", label: "Accounts and roles" },
  { id: "responsibilities", label: "Role responsibilities" },
  { id: "acceptable-use", label: "Acceptable use" },
  { id: "contributions", label: "Donations and contributions" },
  { id: "verification", label: "Verification and delivery records" },
  { id: "availability", label: "Availability and accuracy" },
  { id: "privacy", label: "Privacy" },
  { id: "third-party", label: "Third-party services" },
  { id: "liability", label: "Disclaimers and liability" },
  { id: "termination", label: "Suspension and termination" },
  { id: "changes", label: "Changes to these terms" },
  { id: "law", label: "Governing law" },
  { id: "contact", label: "Contact" },
];

export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Use"
      subtitle="The rules for using Blanket Run, including your responsibilities for each role, acceptable use and the limits of the service."
      toc={TOC}
    >
      <LegalCallout>
        <strong>In short:</strong> Blanket Run is a coordination board, not an emergency service and
        not a payment platform. Use your own account, post accurate information, protect the privacy
        of the people you serve, and follow the rules for your role.
      </LegalCallout>

      <LegalSection id="acceptance" title="1. Acceptance of these terms">
        <p>
          These Terms of Use (“Terms”) govern your access to and use of the Blanket Run website,
          application and related services (together, the “Platform”). By creating an account,
          opening the app or otherwise using the Platform, you agree to these Terms and to our{" "}
          <Link to="/privacy">Privacy Policy</Link> and <Link to="/cookies">Cookie Policy</Link>.
        </p>
        <p>If you do not agree, do not use the Platform.</p>
      </LegalSection>

      <LegalSection id="platform" title="2. About the platform">
        <p>
          Blanket Run connects donors, collection points, shelters, volunteers and coordinators on a
          shared live board for donated supplies. It records stock, needs, pickups, surveys,
          contributions and delivery confirmations.
        </p>
        <p>Blanket Run is not:</p>
        <ul>
          <li>
            an emergency service or a substitute for local authorities, hospitals or emergency
            helplines;
          </li>
          <li>a payment processor, escrow service, crowdfunding platform or financial adviser;</li>
          <li>an issuer of tax-deduction receipts;</li>
          <li>a provider of medical, legal or counselling advice; or</li>
          <li>a party to any agreement between a donor, collection point, shelter or volunteer.</li>
        </ul>
      </LegalSection>

      <LegalSection id="accounts" title="3. Accounts and roles">
        <ul>
          <li>You must provide accurate sign-up information and keep your login credentials secure.</li>
          <li>One account per person or organisation. You must not create duplicate accounts to bypass limits or claims.</li>
          <li>
            At first sign-in you choose one role: collection point, shelter, volunteer, donor or
            coordinator. The role is permanent for that account and decides what you can see and do.
          </li>
          <li>You are responsible for activity that happens under your account.</li>
          <li>You must be at least 18 years old to use the Platform.</li>
          <li>Tell us immediately if you believe your account has been compromised.</li>
        </ul>
      </LegalSection>

      <LegalSection id="responsibilities" title="4. Role responsibilities">
        <p>Each role carries obligations that keep the board useful for everyone:</p>
        <ul>
          <li>
            <strong>Collection points</strong> — keep stock counts accurate, record items you actually
            hold, and store them safely until collection. Do not publish personal details of donors or
            visitors.
          </li>
          <li>
            <strong>Shelters</strong> — post genuine needs only, update or cancel a need promptly if
            circumstances change, and do not include beneficiary names or identifiers.
          </li>
          <li>
            <strong>Volunteers</strong> — claim only pickups you intend to complete, deliver the items
            recorded, release a pickup if you cannot complete it, and submit surveys collected with
            the community's knowledge and without personal identifiers.
          </li>
          <li>
            <strong>Donors</strong> — record contributions accurately. Recording a monetary
            contribution is a bookkeeping entry only; you are responsible for making the actual
            contribution directly to the relief effort.
          </li>
          <li>
            <strong>Coordinators</strong> — verify surveys honestly before approving them, record a
            reason for any rejection, and allocate stock fairly in priority order.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="acceptable-use" title="5. Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>submit false, misleading or fabricated needs, surveys, stock counts or contributions;</li>
          <li>enter personal data of beneficiaries, or any other person's sensitive information, in public fields or notes;</li>
          <li>impersonate another person or organisation, or misrepresent your affiliation;</li>
          <li>claim a pickup you do not intend to deliver, or misuse verification codes;</li>
          <li>access, scrape, probe or bypass security controls, or interfere with other users' accounts;</li>
          <li>upload malicious code, spam or unlawful content;</li>
          <li>harass, threaten or discriminate against any person; or</li>
          <li>use the Platform for commercial advertising or fundraising unrelated to relief coordination.</li>
        </ul>
      </LegalSection>

      <LegalSection id="contributions" title="6. Donations and contributions">
        <ul>
          <li>Blanket Run does not process, hold or transfer money. Monetary contributions are recorded for transparency only.</li>
          <li>We do not issue tax receipts or deduction certificates. Consult the receiving organisation for any receipt.</li>
          <li>Physical items recorded as donations are held by the collection point you select; acceptance and condition of items is between you and that collection point.</li>
          <li>
            Donor names, contribution type, categories or item quantities and utilisation may appear
            in transparency records visible to signed-in users. Your email address is never displayed.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="verification" title="7. Verification codes and delivery records">
        <ul>
          <li>A pickup can be claimed by one volunteer only. Attempts to claim an already-claimed pickup will fail.</li>
          <li>Share a pickup's verification code only at handover, with the person receiving the items.</li>
          <li>Mark a pickup delivered only when the items have actually been handed over.</li>
          <li>Recipient acknowledgement names and timestamps are recorded with the delivery and shown in verified delivery records and audit logs.</li>
          <li>Blanket Run may review records to investigate disputes or suspected misuse.</li>
        </ul>
      </LegalSection>

      <LegalSection id="availability" title="8. Availability and accuracy">
        <p>
          We work to keep the Platform available and the board accurate, but we do not guarantee
          uninterrupted access, error-free operation or that stock, surveys or delivery records are
          complete at any moment. Needs and stock change in real time, and pickups may be updated or
          cancelled. Always confirm details on the board before travelling.
        </p>
      </LegalSection>

      <LegalSection id="privacy" title="9. Privacy">
        <p>
          Our <Link to="/privacy">Privacy Policy</Link> explains what personal data we collect and
          how we use it. In particular, surveys must never contain names, phone numbers or ID numbers
          of people receiving aid.
        </p>
      </LegalSection>

      <LegalSection id="third-party" title="10. Third-party services">
        <p>
          The Platform runs on Amazon Web Services, including Amazon Cognito, AWS AppSync, AWS Lambda
          and Amazon DynamoDB. Your use of the Platform is also subject to any applicable terms of
          those providers. We are not responsible for third-party websites or services you reach
          through links we display.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="11. Disclaimers and liability">
        <p>
          The Platform is provided on an “as is” and “as available” basis to the fullest extent
          permitted by law. We disclaim implied warranties of merchantability, fitness for a particular
          purpose and non-infringement.
        </p>
        <p>
          We are not liable for the acts or omissions of donors, collection points, shelters,
          volunteers or coordinators, including the quality, safety or suitability of donated items
          or the completion of a delivery. To the maximum extent permitted by law, Blanket Run will not
          be liable for indirect, incidental, special or consequential damages, or for loss of data,
          profits or goodwill arising from your use of the Platform.
        </p>
        <p>
          Nothing in these Terms limits liability that cannot be limited under applicable law.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="12. Suspension and termination">
        <p>
          We may suspend or remove an account, or restrict access to the Platform, if we reasonably
          believe these Terms or the rights of others have been violated. You can stop using the
          Platform at any time and ask us to delete your account and personal data.
        </p>
        <p>
          Audit records and delivery records may be retained where needed for integrity, safety or
          legal compliance.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="13. Changes to these terms">
        <p>
          We may update these Terms as the Platform changes. The “Last updated” date will reflect the
          revision, and material changes will be highlighted on the website or in the app. If you
          continue to use the Platform after changes take effect, you accept the updated Terms.
        </p>
      </LegalSection>

      <LegalSection id="law" title="14. Governing law">
        <p>
          These Terms are governed by the laws of {SITE.region}. Courts in {SITE.region} will have
          exclusive jurisdiction over disputes arising from these Terms or the Platform, unless
          mandatory law requires otherwise.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="15. Contact">
        <p>
          Questions about these Terms can be sent to{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or through our{" "}
          <Link to="/contact">contact page</Link>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
