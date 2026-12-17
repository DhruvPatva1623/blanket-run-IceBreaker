import { useMemo, useState } from "react";
import { client } from "../lib/client";
import { runAction, type Outcome } from "../lib/actions";
import { useBoard, type Board } from "../hooks/useBoard";
import { EmptyState } from "../components/EmptyState";
import { Notice } from "../components/Notice";
import { StatusBadge } from "../components/StatusBadge";
import { ITEM_TYPES, itemLabel, type ItemType } from "../lib/types";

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

  const mine = useMemo(
    () =>
      board.surveys
        .filter((survey) => survey.submittedBy === userId)
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    [board.surveys, userId],
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
    }
    await board.refresh();
  }

  const valid = communityName.trim() && locationText.trim() && Number(households) >= 1 && Number(needQuantity) >= 1;

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-stone-900">Submit a community survey</h2>
        <p className="text-xs text-stone-500">
          Submitted surveys stay pending until a coordinator verifies them.
        </p>
        <input
          value={communityName}
          onChange={(e) => setCommunityName(e.target.value)}
          placeholder="Community / area name"
          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
        />
        <input
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          placeholder="Location / landmark"
          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="Latitude (optional)"
            className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="Longitude (optional)"
            className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Households" value={households} onChange={setHouseholds} />
          <NumberField label="Children" value={children} onChange={setChildren} />
          <NumberField label="Elderly" value={elderly} onChange={setElderly} />
          <NumberField label="Women" value={women} onChange={setWomen} />
        </div>
        <input
          value={livingConditions}
          onChange={(e) => setLivingConditions(e.target.value)}
          placeholder="Living conditions (e.g. poor, no water supply)"
          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-700">
          <Check label="Food need" checked={foodNeed} onChange={setFoodNeed} />
          <Check label="Education need" checked={educationNeed} onChange={setEducationNeed} />
          <Check label="Healthcare need" checked={healthcareNeed} onChange={setHealthcareNeed} />
          <Check label="Hygiene need" checked={hygieneNeed} onChange={setHygieneNeed} />
        </div>
        <div className="flex gap-2">
          <select
            value={needItemType}
            onChange={(e) => setNeedItemType(e.target.value as ItemType)}
            className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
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
            value={needQuantity}
            onChange={(e) => setNeedQuantity(e.target.value)}
            className="w-24 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
        />
        <button
          disabled={busy || !valid}
          className="w-full rounded-xl bg-teal-700 py-2 font-semibold text-white disabled:opacity-40"
        >
          {busy ? "Submitting…" : "Submit survey"}
        </button>
      </form>

      {notice && <Notice text={notice.message} tone={notice.ok ? "info" : "error"} onDismiss={() => setNotice(null)} />}

      <h2 className="font-semibold text-stone-900">My surveys</h2>
      {board.loading ? (
        <p className="text-center text-sm text-stone-500">Loading…</p>
      ) : mine.length === 0 ? (
        <EmptyState title="No surveys yet" hint="Visit a community and record its requirements above." />
      ) : (
        mine.map((survey) => (
          <article key={survey.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-stone-900">{survey.communityName}</p>
                <p className="text-xs text-stone-500">{survey.locationText}</p>
              </div>
              <StatusBadge status={survey.status ?? "PENDING"} />
            </div>
            <p className="mt-2 text-sm text-stone-700">
              {survey.needQuantity} {itemLabel(survey.needItemType).toLowerCase()}
              {survey.status === "VERIFIED" && survey.priorityLevel ? ` · Priority ${survey.priorityLevel}` : ""}
            </p>
            {survey.reviewNote && <p className="mt-1 text-xs text-stone-500">Reviewer: {survey.reviewNote}</p>}
            <p className="mt-1 text-[11px] text-stone-400">
              {survey.households} households · submitted{" "}
              {survey.createdAt ? new Date(survey.createdAt).toLocaleString() : "just now"}
            </p>
          </article>
        ))
      )}
    </div>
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
      <span className="text-[11px] font-medium text-stone-600">{label}</span>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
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
    <label className="flex items-center gap-1.5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export type { Board };
