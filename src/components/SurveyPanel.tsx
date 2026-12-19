import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard, type Board } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatusBadge } from "../components/StatusBadge";
import { ITEM_TYPES, itemLabel, type ItemType } from "../lib/types";

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const LONG_NUMBER_RE = /\b\d{10,12}\b/;

/** Privacy guard: free-text notes in surveys must not contain personal identifiers. */
function personalDataWarning(text: string): string | null {
  if (EMAIL_RE.test(text)) {
    return "Please remove email addresses from the notes. Surveys must not contain personal contact details.";
  }
  if (LONG_NUMBER_RE.test(text)) {
    return "Please remove phone numbers or ID numbers from the notes. Surveys must not contain personal details.";
  }
  return null;
}

export function SurveyPanel({ userId }: { userId: string }) {
  const board = useBoard();
  const [notice, setNotice] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [communityName, setCommunityName] = useState("");
  const [locationText, setLocationText] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [households, setHouseholds] = useState("");
  const [children, setChildren] = useState("");
  const [elderly, setElderly] = useState("");
  const [women, setWomen] = useState("");
  const [livingConditions, setLivingConditions] = useState("");
  const [foodNeed, setFoodNeed] = useState(false);
  const [educationNeed, setEducationNeed] = useState(false);
  const [healthcareNeed, setHealthcareNeed] = useState(false);
  const [hygieneNeed, setHygieneNeed] = useState(false);
  const [needItemType, setNeedItemType] = useState<ItemType>("BLANKET");
  const [needQuantity, setNeedQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);

  const mine = useMemo(
    () =>
      board.surveys
        .filter((survey) => survey.submittedBy === userId)
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [board.surveys, userId],
  );
  const verifiedCount = mine.filter((survey) => survey.status === "VERIFIED").length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setNotice({
        ok: false,
        message: "Please confirm the mandatory survey consent statement before submitting.",
      });
      return;
    }
    const warning = personalDataWarning(notes);
    if (warning) {
      setNotice({ ok: false, message: warning });
      return;
    }
    setBusy(true);
    const outcome = await runAction(
      client.mutations.submitSurvey({
        communityName: communityName.trim(),
        locationText: locationText.trim(),
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined,
        households: Number(households),
        children: Number(children) || 0,
        elderly: Number(elderly) || 0,
        women: Number(women) || 0,
        livingConditions: livingConditions.trim() || undefined,
        foodNeed,
        educationNeed,
        healthcareNeed,
        hygieneNeed,
        needItemType,
        needQuantity: Number(needQuantity),
        notes: notes.trim() || undefined,
      }),
    );
    setBusy(false);
    setNotice(outcome);
    if (outcome.ok) {
      setCommunityName("");
      setLocationText("");
      setLatitude("");
      setLongitude("");
      setHouseholds("");
      setChildren("");
      setElderly("");
      setWomen("");
      setLivingConditions("");
      setFoodNeed(false);
      setEducationNeed(false);
      setHealthcareNeed(false);
      setHygieneNeed(false);
      setNeedQuantity("");
      setNotes("");
      setConsent(false);
    }
    await board.refresh();
  }

  const valid =
    communityName.trim().length > 0 &&
    locationText.trim().length > 0 &&
    Number(households) >= 1 &&
    Number(needQuantity) >= 1 &&
    consent;

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="card space-y-5 p-5 sm:p-6">
        <div>
          <p className="kicker">Field survey</p>
          <h2 className="mt-2 font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink">
            Submit a community survey
          </h2>
          <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
            Fields marked <span className="font-semibold text-clay">*</span> are mandatory. Submitted
            surveys stay pending until a coordinator verifies them.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Community / area name *"
            value={communityName}
            onChange={setCommunityName}
            placeholder="e.g. Riverside Nagar"
          />
          <Field
            label="Location / landmark *"
            value={locationText}
            onChange={setLocationText}
            placeholder="Nearest street or landmark"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Latitude (optional)"
            value={latitude}
            onChange={setLatitude}
            placeholder="e.g. 19.07"
            type="number"
            step="any"
          />
          <Field
            label="Longitude (optional)"
            value={longitude}
            onChange={setLongitude}
            placeholder="e.g. 72.87"
            type="number"
            step="any"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberField label="Households *" value={households} onChange={setHouseholds} />
          <NumberField label="Children" value={children} onChange={setChildren} />
          <NumberField label="Elderly" value={elderly} onChange={setElderly} />
          <NumberField label="Women" value={women} onChange={setWomen} />
        </div>

        <Field
          label="Living conditions"
          value={livingConditions}
          onChange={setLivingConditions}
          placeholder="e.g. poor roofing, no clean water supply"
        />

        <div>
          <p className="field-label">Additional needs observed</p>
          <div className="flex flex-wrap gap-2">
            <Check label="Food" checked={foodNeed} onChange={setFoodNeed} />
            <Check label="Education" checked={educationNeed} onChange={setEducationNeed} />
            <Check label="Healthcare" checked={healthcareNeed} onChange={setHealthcareNeed} />
            <Check label="Hygiene" checked={hygieneNeed} onChange={setHygieneNeed} />
          </div>
        </div>

        <div>
          <p className="field-label">
            Primary item needed <span aria-hidden="true" className="text-clay">*</span>
          </p>
          <div className="flex gap-2">
            <select
              value={needItemType}
              onChange={(e) => setNeedItemType(e.target.value as ItemType)}
              aria-label="Primary item type needed"
              className="field-input flex-1"
            >
              {ITEM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {itemLabel(t)}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              placeholder="Qty"
              aria-label="Quantity needed"
              value={needQuantity}
              onChange={(e) => setNeedQuantity(e.target.value)}
              className="field-input w-24"
            />
          </div>
        </div>

        <Field
          label="Notes (optional)"
          value={notes}
          onChange={setNotes}
          placeholder="Anything the verification team should know"
          hint="Do not include names, phone numbers, ID numbers or medical details of any person."
        />

        <label className="flex items-start gap-2.5 border border-line bg-paper p-3.5">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            aria-required="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span className="text-[12px] leading-relaxed text-ink-2">
            <strong className="font-semibold text-ink">Mandatory consent.</strong> I collected this
            information with the community&apos;s knowledge and confirm it is accurate to the best of my
            knowledge. I understand it will be visible to coordinators for verification and contains no
            personal identifiers. Read the{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button type="submit" disabled={busy || !valid} className="btn btn-primary w-full">
          {busy ? "Submitting…" : "Submit survey"}
        </button>
        {!consent && (
          <p className="text-center text-[11.5px] text-muted">
            Confirm the mandatory consent statement to enable submission.
          </p>
        )}
      </form>

      {notice && (
        <Notice
          text={notice.message}
          tone={notice.ok ? "info" : "error"}
          onDismiss={() => setNotice(null)}
        />
      )}

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 pb-3">
          <h2 className="font-display text-[1.65rem] font-medium leading-none tracking-[-0.015em] text-ink">
            My surveys
          </h2>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted">
            {mine.length} submitted · {verifiedCount} verified
          </span>
        </div>

        <div className="mt-4">
          {board.loading ? (
            <p className="py-6 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              Loading…
            </p>
          ) : mine.length === 0 ? (
            <EmptyState
              title="No surveys yet"
              hint="Visit a community and record its requirements above."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {mine.map((survey) => (
                <article key={survey.id} className="border border-line bg-paper-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.012em] text-ink">
                        {survey.communityName}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted">{survey.locationText}</p>
                    </div>
                    <StatusBadge status={survey.status ?? "PENDING"} />
                  </div>

                  <p className="mt-3 text-[13.5px] text-ink-2">
                    {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
                    {survey.status === "VERIFIED" && survey.priorityLevel
                      ? ` · Priority ${survey.priorityLevel}`
                      : ""}
                  </p>
                  {survey.reviewNote && (
                    <p className="mt-1.5 text-[12px] text-muted">Reviewer: {survey.reviewNote}</p>
                  )}
                  <p className="mt-2 border-t border-dashed border-line pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                    {survey.households} households ·{" "}
                    {survey.createdAt ? new Date(survey.createdAt).toLocaleString() : "just now"}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  step,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "number";
  step?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <input
        type={type}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field-input"
      />
      {hint && <span className="mt-1.5 block text-[11px] leading-snug text-muted">{hint}</span>}
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field-input"
      />
    </label>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className={`flex cursor-pointer select-none items-center gap-2 border px-3 py-1.5 text-[12px] font-medium transition ${
        checked
          ? "border-clay bg-clay/[0.08] text-clay-dark"
          : "border-line bg-paper-2 text-ink-2 hover:border-line-strong"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5"
      />
      {label}
    </label>
  );
}

export type { Board };
