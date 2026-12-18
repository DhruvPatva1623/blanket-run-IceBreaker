import { openCookieSettings } from "../../components/CookieConsent";
import { LegalCallout, LegalLayout, LegalSection } from "../LegalLayout";
import { SITE } from "../config";

const TOC = [
  { id: "what", label: "Cookies and browser storage" },
  { id: "essential", label: "Strictly necessary storage" },
  { id: "optional", label: "Optional analytics" },
  { id: "table", label: "What we actually store" },
  { id: "managing", label: "Managing your choices" },
  { id: "changes", label: "Changes to this policy" },
];

const ROWS = [
  {
    name: "blanket-run-cookie-consent",
    type: "localStorage",
    category: "Essential",
    purpose: "Remembers your cookie choice so we do not ask on every page.",
    duration: "Until you clear it or 12 months",
  },
  {
    name: "CognitoIdentityServiceProvider.* (Amplify Auth)",
    type: "localStorage",
    category: "Essential (production)",
    purpose: "Keeps you signed in and secures your session on the live board.",
    duration: "Until sign-out or token expiry",
  },
  {
    name: "blanket-run-demo-session",
    type: "sessionStorage",
    category: "Essential (preview build)",
    purpose: "Remembers which preview role you chose in this tab.",
    duration: "Until the tab closes",
  },
  {
    name: "blanket-run-demo-v1",
    type: "localStorage",
    category: "Essential (preview build)",
    purpose: "Stores the sample board data used by the preview build in your browser.",
    duration: "Until “Reset preview data” or cleared",
  },
  {
    name: "Optional analytics",
    type: "Not enabled today",
    category: "Optional",
    purpose: "Aggregate page usage to help us improve the platform. Runs only after you opt in.",
    duration: "Off by default",
  },
];

export function CookiesPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      subtitle="Which cookies and browser storage Blanket Run uses, why we need them, and how you stay in control."
      toc={TOC}
    >
      <LegalCallout>
        <strong>In short:</strong> Blanket Run uses essential browser storage to sign you in, run the
        live board and remember your privacy choice. Optional analytics are off unless you turn them
        on. We do not use advertising cookies.
      </LegalCallout>

      <LegalSection id="what" title="1. Cookies and browser storage">
        <p>
          Cookies are small text files stored by your browser. The Blanket Run application also uses
          similar browser storage — <strong>localStorage</strong> (persists until cleared) and{" "}
          <strong>sessionStorage</strong> (cleared when the tab closes) — for the same broad purposes.
          This policy covers all of them.
        </p>
      </LegalSection>

      <LegalSection id="essential" title="2. Strictly necessary storage">
        <p>
          Essential storage is required for the Platform to work. It keeps you signed in, protects your
          session, remembers your cookie choice, and — in the preview build — stores your selected
          demo role and the sample board in your browser. Because the board cannot function without
          it, this storage is not optional within the app, though you can clear it through your
          browser settings at any time.
        </p>
      </LegalSection>

      <LegalSection id="optional" title="3. Optional analytics">
        <p>
          Blanket Run does not currently run analytics or advertising trackers. We have built the
          choice into our cookie banner for when we add privacy-friendly, aggregate usage measurement.
          If enabled, it will run only when you opt in, and you can withdraw at any time.
        </p>
        <p>
          We do not use cross-site advertising cookies, sell data to advertisers, or share cookie data
          with social networks.
        </p>
      </LegalSection>

      <LegalSection id="table" title="4. What we actually store">
        <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-bold">Name</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Type</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Category</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Purpose</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ROWS.map((row) => (
                <tr key={row.name} className="align-top">
                  <td className="px-3 py-3 font-mono text-[11px] font-semibold text-stone-800">{row.name}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-stone-600">{row.type}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-stone-600">{row.category}</td>
                  <td className="px-3 py-3 leading-relaxed text-stone-600">{row.purpose}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-stone-500">{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <span className="mt-2 block text-xs text-stone-500">
          Preview-build keys are only created when the website is running in preview mode. Production
          sign-in tokens are only created when you sign in with Amazon Cognito.
        </span>
      </LegalSection>

      <LegalSection id="managing" title="5. Managing your choices">
        <p>
          You can change your optional analytics choice whenever you like. Use the button below or
          “Cookie settings” in the website footer.
        </p>
        <button
          type="button"
          onClick={openCookieSettings}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
        >
          Open cookie settings
        </button>
        <p>You can also control storage through your browser:</p>
        <ul>
          <li>Clear or block storage for this site in your browser's privacy or site settings.</li>
          <li>Use a private or incognito window to discard storage when you close it.</li>
          <li>Use “Reset preview data” in the preview banner to remove sample board data.</li>
        </ul>
        <p>
          Blocking essential storage may prevent you from signing in or using the live board.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="6. Changes to this policy">
        <p>
          If we introduce a new category of storage, we will update this policy and, where required,
          ask for your consent before it is used. Questions can be sent to{" "}
          <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
