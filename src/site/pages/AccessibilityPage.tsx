import { LegalLayout, LegalSection } from "../LegalLayout";
import { SITE } from "../config";

const TOC = [
  { id: "commitment", label: "Our commitment" },
  { id: "measures", label: "What we do" },
  { id: "conformance", label: "Conformance target" },
  { id: "limitations", label: "Known limitations" },
  { id: "feedback", label: "Feedback and enforcement" },
];

export function AccessibilityPage() {
  return (
    <LegalLayout
      title="Accessibility Statement"
      subtitle="Blanket Run should be usable by every volunteer, coordinator, donor and collection point — regardless of device, connection or ability."
      toc={TOC}
    >
      <LegalSection id="commitment" title="1. Our commitment">
        <p>
          Relief coordination often happens on low-cost phones, in bright sunlight and in a hurry.
          Accessibility is therefore part of the product, not an afterthought. We aim to meet
          recognised accessibility standards and to keep improving the interface based on real
          feedback from the people who use it.
        </p>
      </LegalSection>

      <LegalSection id="measures" title="2. What we do">
        <ul>
          <li>
            <strong>Semantic structure</strong> — pages use landmarks (header, navigation, main,
            footer), one main heading per page and a “Skip to main content” link for keyboard users.
          </li>
          <li>
            <strong>Keyboard access</strong> — interactive controls are real buttons and links, with
            visible focus outlines and logical focus order.
          </li>
          <li>
            <strong>Colour and contrast</strong> — text is checked for contrast against its background;
            colour is never the only way status is communicated (badges also carry labels).
          </li>
          <li>
            <strong>Responsive layout</strong> — the board works from 320 px phones up to wide
            desktops, with touch targets sized for fingers.
          </li>
          <li>
            <strong>Reduced motion</strong> — animations and smooth scrolling are reduced when your
            device requests it.
          </li>
          <li>
            <strong>Clear language</strong> — plain-English labels, explicit error messages and
            required fields marked in forms.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="conformance" title="3. Conformance target">
        <p>
          We target the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA. This is an ongoing
          effort: new pages and features are reviewed against the guidelines, and we prioritise fixes
          that block a core task such as claiming a pickup, posting a need or submitting a survey.
        </p>
      </LegalSection>

      <LegalSection id="limitations" title="4. Known limitations">
        <ul>
          <li>Loading and error states rely on text announcements in some screens and may not be read immediately by every screen reader.</li>
          <li>Complex tables on legal pages scroll horizontally on narrow screens.</li>
          <li>Some third-party components — such as the Amazon Cognito sign-in form — are styled by their provider and may have behaviour we cannot fully control.</li>
          <li>Map or coordinate features are optional and text alternatives are always provided.</li>
        </ul>
        <p>We are working through these items and welcome reports of anything we have missed.</p>
      </LegalSection>

      <LegalSection id="feedback" title="5. Feedback and enforcement">
        <p>
          If you encounter a barrier, email{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with the page, device and a short
          description of what happened. We aim to respond within five working days and to fix
          blocking issues as a priority.
        </p>
        <p>
          If you are not satisfied with our response, you can raise the matter with our grievance
          contact at <a href={`mailto:${SITE.grievanceEmail}`}>{SITE.grievanceEmail}</a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
