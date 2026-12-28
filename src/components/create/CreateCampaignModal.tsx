"use client";

import { useState } from "react";
import {
  X,
  Folder,
  LayoutGrid,
  FileText,
  ChevronRight,
  MoreHorizontal,
  BarChart2,
  Pencil,
  History,
} from "lucide-react";
import { useAdsStore, NewCampaignDraft } from "@/lib/store";
import { defaultDraft } from "@/lib/draft";
import {
  CONVERSION_LOCATIONS,
  PERFORMANCE_GOAL_GROUPS,
  PERFORMANCE_GOAL_DESCRIPTIONS,
  defaultConversionLocation,
  defaultPerformanceGoal,
  SPECIAL_AD_CATEGORY_LABELS,
  SpecialAdCategory,
  PLACEMENT_TYPES,
  DEVICE_OPTIONS,
  DEVICE_LABELS,
  DESTINATION_LABELS,
  APP_STORE_OPTIONS,
  APP_STORE_LABELS,
} from "@/lib/goals";
import { CallToAction, CTA_LABELS, DestinationType, OBJECTIVE_META, Objective } from "@/lib/types";
import { AdPreviewCard } from "./AdPreviewCard";
import { LocationPicker, DetailedTargetingPicker } from "../shared/TargetingPickers";

const OBJECTIVES: Objective[] = ["AWARENESS", "TRAFFIC", "ENGAGEMENT", "LEADS", "APP_PROMOTION", "SALES"];
const MEDIA_COLORS = ["#1877f2", "#F56040", "#16A34A", "#A855F7", "#EF4444", "#0EA5E9", "#F59E0B", "#64748B"];

type SubStep = "campaign" | "adset" | "ad";

function Section({ title, children, step }: { title: string; children: React.ReactNode; step?: string }) {
  return (
    <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
      <div className="mb-3 flex items-center gap-2 text-[15px] font-semibold">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--meta-green)] text-[11px] text-white">
          ✓
        </span>
        {title}
        {step && <span className="text-xs font-normal text-gray-400">{step}</span>}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <div className="pt-2 text-[13px] font-semibold text-[#1c1e21]">{children}</div>;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <div className="mb-1 text-[13px] font-medium text-[#1c1e21]">{label}</div>
      {children}
      {hint && <div className="mt-1 text-[12px] text-[var(--meta-grey)]">{hint}</div>}
    </label>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2">
      <div>
        <span className="text-[13px]">{label}</span>
        {hint && <div className="text-[12px] text-[var(--meta-grey)]">{hint}</div>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[var(--meta-blue)]" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function PillChoice<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  labels?: Record<T, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-md border px-3 py-1.5 text-[13px] ${
            value === o ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]" : "border-[var(--meta-border)]"
          }`}
        >
          {labels ? labels[o] : o}
        </button>
      ))}
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--meta-blue)]";

const BID_STRATEGY_HINTS: Record<NewCampaignDraft["bidStrategy"], string> = {
  LOWEST_COST: "Get the most results for your budget, no cap set.",
  COST_CAP: "Keep average cost per result near a target.",
  BID_CAP: "Set the maximum bid for each auction.",
};

export function CreateCampaignModal({ onClose }: { onClose: () => void }) {
  const createCampaignFlow = useAdsStore((s) => s.createCampaignFlow);
  const simDate = useAdsStore((s) => s.simDate);
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [subStep, setSubStep] = useState<SubStep>("campaign");
  const [draft, setDraft] = useState<NewCampaignDraft>(() => defaultDraft("SALES", simDate));

  function patch(p: Partial<NewCampaignDraft>) {
    setDraft((d) => ({ ...d, ...p }));
  }

  function chooseObjective(o: Objective) {
    const meta = OBJECTIVE_META[o];
    const conversionLocation = defaultConversionLocation(o);
    patch({
      objective: o,
      conversionLocation,
      performanceGoal: defaultPerformanceGoal(o),
      campaignName: draft.campaignName || `${meta.label} Campaign`,
      adSetName: draft.adSetName || `${meta.label} – Ad Set 1`,
      adName: draft.adName || `${meta.label} – Ad 1`,
    });
  }

  function publish() {
    createCampaignFlow(draft);
    onClose();
  }

  const canContinueObjective = !!draft.objective;
  const canContinueCampaign =
    draft.campaignName.trim().length > 0 && (!draft.advantageBudget || draft.budget > 0);
  const canContinueAdSet =
    draft.adSetName.trim().length > 0 &&
    (draft.advantageBudget || draft.adSetBudget > 0) &&
    (draft.bidStrategy === "LOWEST_COST" || !!draft.bidAmount);
  const canContinueAd =
    draft.adName.trim().length > 0 &&
    draft.pageName.trim().length > 0 &&
    draft.primaryText.trim().length > 0 &&
    draft.headline.trim().length > 0;

  function handleBack() {
    if (step === 0) {
      onClose();
      return;
    }
    if (step === 1) {
      if (subStep === "campaign") setStep(0);
      else if (subStep === "adset") setSubStep("campaign");
      else setSubStep("adset");
      return;
    }
    // step === 2
    setStep(1);
    setSubStep("ad");
  }

  function handleNext() {
    if (step === 0) {
      setStep(1);
      setSubStep("campaign");
      return;
    }
    if (step === 1) {
      if (subStep === "campaign") setSubStep("adset");
      else if (subStep === "adset") setSubStep("ad");
      else setStep(2);
    }
  }

  const nextDisabled =
    step === 1
      ? subStep === "campaign"
        ? !canContinueCampaign
        : subStep === "adset"
          ? !canContinueAdSet
          : !canContinueAd
      : false;

  // Step 0 is a small centered dialog — matches Ads Manager's own
  // "Create new campaign" picker, which is a modal (unlike everything
  // after it, which is a full-screen standalone editor, below).
  if (step === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--meta-border)] px-5 py-3">
            <div className="flex items-center gap-4 text-[14px] font-medium">
              <span className="text-[var(--meta-blue)]">Create new campaign</span>
              <span className="text-gray-300">›</span>
              <span className="text-[var(--meta-grey)]">New ad set or ad</span>
            </div>
            <button onClick={onClose} className="rounded-full p-1.5 hover:bg-gray-100">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <ObjectiveStep draft={draft} chooseObjective={chooseObjective} />
          </div>
          <div className="flex items-center justify-between border-t border-[var(--meta-border)] px-5 py-3">
            <button
              onClick={onClose}
              className="rounded-md border border-[var(--meta-border)] px-4 py-2 text-[13px] font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setStep(1);
                setSubStep("campaign");
              }}
              disabled={!canContinueObjective}
              className="rounded-md bg-[var(--meta-blue)] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Steps 1–2 are a full-screen standalone editor — matching the real
  // /campaigns/edit/standalone page: a collapsed icon rail, a Campaign >
  // Ad set > Ad tree you can click to jump levels, a breadcrumb with an
  // Edit/Review tab switch, and a Close/Back/Next bar at the bottom.
  const treeItems: { key: SubStep; icon: typeof Folder; label: string; indent: number }[] = [
    { key: "campaign", icon: Folder, label: draft.campaignName || "Campaign", indent: 0 },
    { key: "adset", icon: LayoutGrid, label: draft.adSetName || "Ad set", indent: 1 },
    { key: "ad", icon: FileText, label: draft.adName || "Ad", indent: 2 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex bg-white">
      <div className="flex w-14 shrink-0 flex-col items-center gap-2 bg-[#0b1420] py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#b6c2cc] hover:bg-white/10">
          <X size={18} />
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-lg text-[#b6c2cc] hover:bg-white/10">
          <BarChart2 size={18} />
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0b1420]">
          <Pencil size={18} />
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-lg text-[#b6c2cc] hover:bg-white/10">
          <History size={18} />
        </button>
      </div>

      <div className="w-72 shrink-0 overflow-y-auto border-r border-[var(--meta-border)] bg-[#fafbfc] p-3 text-[13px]">
        {treeItems.map((item) => {
          const Icon = item.icon;
          const active = step === 1 && subStep === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                setStep(1);
                setSubStep(item.key);
              }}
              style={{ marginLeft: item.indent * 14 }}
              className={`mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-left ${
                active ? "bg-[#e7f3ff] font-medium text-[var(--meta-blue)]" : "hover:bg-gray-100"
              }`}
            >
              <Icon size={14} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--meta-border)] px-5 py-3">
          <div className="flex min-w-0 items-center gap-1.5 text-[14px] text-[var(--meta-grey)]">
            {treeItems.map((item, i) => {
              const Icon = item.icon;
              const isLast = i === treeItems.length - 1;
              return (
                <span key={item.key} className="flex min-w-0 items-center gap-1.5">
                  {i > 0 && <ChevronRight size={14} className="shrink-0 text-gray-300" />}
                  <Icon size={14} className="shrink-0" />
                  <span className={`truncate ${isLast ? "font-medium text-[#1c1e21]" : ""}`}>{item.label}</span>
                </span>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="text-[13px] text-[var(--meta-grey)]">In draft</span>
            <span className="relative h-5 w-9 rounded-full bg-[var(--meta-blue)]">
              <span className="absolute top-0.5 h-4 w-4 translate-x-4 rounded-full bg-white shadow" />
            </span>
            <button className="rounded-full p-1.5 hover:bg-gray-100">
              <MoreHorizontal size={16} className="text-[var(--meta-grey)]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 border-b border-[var(--meta-border)] px-5">
          <button
            onClick={() => setStep(1)}
            className={`flex items-center gap-1.5 border-b-2 py-3 text-[14px] font-medium ${
              step === 1 ? "border-[var(--meta-blue)] text-[var(--meta-blue)]" : "border-transparent text-[var(--meta-grey)]"
            }`}
          >
            <Pencil size={14} />
            Edit
          </button>
          <button
            onClick={() => setStep(2)}
            className={`flex items-center gap-1.5 border-b-2 py-3 text-[14px] font-medium ${
              step === 2 ? "border-[var(--meta-blue)] text-[var(--meta-blue)]" : "border-transparent text-[var(--meta-grey)]"
            }`}
          >
            Review
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[var(--background)] p-5">
          {step === 1 && subStep === "campaign" && (
            <CampaignStep draft={draft} patch={patch} chooseObjective={chooseObjective} />
          )}
          {step === 1 && subStep === "adset" && <AdSetStep draft={draft} patch={patch} simDate={simDate} />}
          {step === 1 && subStep === "ad" && <AdStep draft={draft} patch={patch} />}
          {step === 2 && <ReviewStep draft={draft} />}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--meta-border)] px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-md border border-[var(--meta-border)] px-4 py-2 text-[13px] font-medium hover:bg-gray-50"
          >
            Close
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBack}
              className="rounded-md border border-[var(--meta-border)] px-4 py-2 text-[13px] font-medium hover:bg-gray-50"
            >
              Back
            </button>
            {step === 1 ? (
              <button
                onClick={handleNext}
                disabled={nextDisabled}
                className="rounded-md bg-[var(--meta-blue)] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-40"
              >
                Next
              </button>
            ) : (
              <button
                onClick={publish}
                disabled={!canContinueCampaign || !canContinueAdSet || !canContinueAd}
                className="rounded-md bg-[var(--meta-green)] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#2a8a41] disabled:opacity-40"
              >
                Publish campaign
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ObjectiveStep({
  draft,
  chooseObjective,
}: {
  draft: NewCampaignDraft;
  chooseObjective: (o: Objective) => void;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-1 text-[13px] font-medium text-[var(--meta-grey)]">Buying type</div>
      <div className="mb-4 w-64 rounded-md border border-[var(--meta-border)] bg-white px-3 py-2 text-[13px] text-[#1c1e21]">
        Auction
      </div>
      <div className="mb-3 text-[15px] font-semibold">Choose a campaign objective</div>
      <div className="space-y-2">
        {OBJECTIVES.map((o) => {
          const meta = OBJECTIVE_META[o];
          const active = draft.objective === o;
          return (
            <button
              key={o}
              onClick={() => chooseObjective(o)}
              className={`flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors ${
                active ? "border-[var(--meta-blue)] bg-[#e7f3ff]" : "border-[var(--meta-border)] bg-white hover:bg-gray-50"
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                  active ? "border-[var(--meta-blue)]" : "border-gray-300"
                }`}
              >
                {active && <span className="h-2 w-2 rounded-full bg-[var(--meta-blue)]" />}
              </span>
              <span className="text-xl">{meta.icon}</span>
              <span>
                <div className="text-[14px] font-medium">{meta.label}</div>
                <div className="text-[12px] text-[var(--meta-grey)]">
                  Optimizes delivery for {meta.resultLabel.toLowerCase()}.
                </div>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ScoreCard({ score, title, note }: { score: number; title: string; note: string }) {
  return (
    <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[3px] border-[var(--meta-green)] text-[16px] font-bold text-[var(--meta-green)]">
          {score}
        </div>
        <div>
          <div className="text-[14px] font-semibold">{title}</div>
          <div className="text-[12px] text-[var(--meta-grey)]">{note}</div>
        </div>
      </div>
    </div>
  );
}

function estimateAudience(draft: NewCampaignDraft): string {
  const base = 50_000_000;
  const ageFactor = Math.max(0.05, (draft.ageMax - draft.ageMin) / 47);
  const genderFactor = draft.genders === "ALL" ? 1 : 0.5;
  const locationFactor = Math.min(1, draft.locations.length * 0.35 + 0.25);
  const mid = base * ageFactor * genderFactor * locationFactor;
  const low = Math.max(1000, Math.round((mid * 0.85) / 1000) * 1000);
  const high = Math.max(low + 1000, Math.round((mid * 1.15) / 1000) * 1000);
  const fmt = (n: number) => n.toLocaleString("en-US");
  return `${fmt(low)} – ${fmt(high)}`;
}

/** Step 2a — campaign-level fields only, matching the real Edit flow's
 * "Campaign" screen before it moves on to the ad set: a bare name card,
 * a "Campaign details" card, and a separate "Budget" card. The objective
 * stays editable here — this whole flow is still a draft until Publish
 * is clicked, so a student can change their mind without starting over. */
function CampaignStep({
  draft,
  patch,
  chooseObjective,
}: {
  draft: NewCampaignDraft;
  patch: (p: Partial<NewCampaignDraft>) => void;
  chooseObjective: (o: Objective) => void;
}) {
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [frequencyControl, setFrequencyControl] = useState(false);

  function toggleSpecialCategory(cat: SpecialAdCategory) {
    const has = draft.specialAdCategories.includes(cat);
    const next = has ? draft.specialAdCategories.filter((c) => c !== cat) : [...draft.specialAdCategories, cat];
    if (!has) {
      // Meta restricts targeting once a special category applies: locked age range,
      // gender set to All, and detailed targeting around protected classes is cleared.
      patch({ specialAdCategories: next, ageMin: 18, ageMax: 65, genders: "ALL", interests: [] });
    } else {
      patch({ specialAdCategories: next });
    }
  }

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <Section title="Campaign name">
          <Field label="Campaign name">
            <input
              className={inputCls}
              value={draft.campaignName}
              onChange={(e) => patch({ campaignName: e.target.value })}
            />
          </Field>
        </Section>

        <Section title="Campaign details">
          <div className="grid grid-cols-2 gap-3 text-[13px]">
            <div>
              <div className="font-medium">Buying type</div>
              <div className="text-[var(--meta-grey)]">Auction</div>
            </div>
            <div>
              <div className="font-medium">Campaign objective</div>
              <select
                className={inputCls + " mt-1"}
                value={draft.objective}
                onChange={(e) => chooseObjective(e.target.value as Objective)}
              >
                {(Object.keys(OBJECTIVE_META) as Objective[]).map((o) => (
                  <option key={o} value={o}>
                    {OBJECTIVE_META[o].label}
                  </option>
                ))}
              </select>
              <div className="mt-1 text-[12px] text-[var(--meta-grey)]">
                You can change this while the campaign is still in draft.
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowMoreDetails((v) => !v)}
            className="text-[13px] font-medium text-[var(--meta-blue)] hover:underline"
          >
            {showMoreDetails ? "Show less options ▴" : "Show more options ▾"}
          </button>
          {showMoreDetails && (
            <Field
              label="Special ad categories"
              hint="Declaring Housing, Employment, Credit, or Social issues/elections applies Meta's required targeting restrictions (locked age range, gender set to All, limited detailed targeting)."
            >
              <div className="flex flex-wrap gap-3">
                {(Object.keys(SPECIAL_AD_CATEGORY_LABELS) as SpecialAdCategory[]).map((cat) => (
                  <label key={cat} className="flex items-center gap-1.5 text-[13px]">
                    <input
                      type="checkbox"
                      checked={draft.specialAdCategories.includes(cat)}
                      onChange={() => toggleSpecialCategory(cat)}
                    />
                    {SPECIAL_AD_CATEGORY_LABELS[cat]}
                  </label>
                ))}
              </div>
            </Field>
          )}
        </Section>

        <Section title="Budget">
          <ToggleRow
            label="Advantage+ campaign budget"
            hint="Spend shifts to best opportunities across your campaign automatically."
            checked={draft.advantageBudget}
            onChange={(v) => patch({ advantageBudget: v })}
          />
          {draft.advantageBudget && (
            <div className="flex items-center gap-2">
              <select
                className={inputCls + " !w-32 shrink-0"}
                value={draft.budgetType}
                onChange={(e) => patch({ budgetType: e.target.value as "DAILY" | "LIFETIME" })}
              >
                <option value="DAILY">Daily budget</option>
                <option value="LIFETIME">Lifetime budget</option>
              </select>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                <input
                  type="number"
                  min={1}
                  className={inputCls + " pl-6"}
                  value={draft.budget}
                  onChange={(e) => patch({ budget: Number(e.target.value) })}
                />
              </div>
            </div>
          )}
          <ToggleRow
            label="Campaign frequency control"
            hint="Set a frequency if you have a specific number of times you want people to see your ads throughout your campaign."
            checked={frequencyControl}
            onChange={setFrequencyControl}
          />
        </Section>
      </div>

      <div className="space-y-4">
        <ScoreCard score={100} title="Campaign score" note="You're using our recommended setup." />
      </div>
    </div>
  );
}

/** Step 2b — ad set fields only. */
function AdSetStep({
  draft,
  patch,
  simDate,
}: {
  draft: NewCampaignDraft;
  patch: (p: Partial<NewCampaignDraft>) => void;
  simDate: string;
}) {
  const meta = OBJECTIVE_META[draft.objective];
  const conversionLocations = CONVERSION_LOCATIONS[draft.objective];
  const performanceGoalGroups = PERFORMANCE_GOAL_GROUPS[draft.objective];
  const hasSpecialCategory = draft.specialAdCategories.length > 0;

  function togglePlacementType(p: string) {
    const has = draft.placementTypes.includes(p);
    patch({
      placementTypes: has ? draft.placementTypes.filter((x) => x !== p) : [...draft.placementTypes, p],
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <Section title="Ad set name">
          <Field label="Ad set name">
            <input
              className={inputCls}
              value={draft.adSetName}
              onChange={(e) => patch({ adSetName: e.target.value })}
            />
          </Field>
        </Section>

        <Section title={meta.label}>
          {draft.objective === "APP_PROMOTION" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Mobile app store">
                <select
                  className={inputCls}
                  value={draft.appStore ?? "GOOGLE_PLAY"}
                  onChange={(e) => patch({ appStore: e.target.value as "GOOGLE_PLAY" | "APP_STORE" })}
                >
                  {APP_STORE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {APP_STORE_LABELS[o]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="App name">
                <input
                  className={inputCls}
                  placeholder="Enter app name, app ID or app store URL"
                  value={draft.appName}
                  onChange={(e) => patch({ appName: e.target.value })}
                />
              </Field>
            </div>
          )}

          {draft.objective !== "APP_PROMOTION" && (
            <Field label="Conversion location" hint="Choose where you want to drive results.">
              <select
                className={inputCls}
                value={draft.conversionLocation}
                onChange={(e) => patch({ conversionLocation: e.target.value })}
              >
                {conversionLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field
            label="Performance goal"
            hint={`${PERFORMANCE_GOAL_DESCRIPTIONS[draft.performanceGoal] ?? ""} How you measure success for your ads.`}
          >
            <select
              className={inputCls}
              value={draft.performanceGoal}
              onChange={(e) => patch({ performanceGoal: e.target.value })}
            >
              {performanceGoalGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.goals.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>

          <SubHeading>Bid strategy</SubHeading>
          <Field label="How we'll bid in ad auctions." hint={BID_STRATEGY_HINTS[draft.bidStrategy]}>
            <select
              className={inputCls}
              value={draft.bidStrategy}
              onChange={(e) => {
                const next = e.target.value as NewCampaignDraft["bidStrategy"];
                patch({
                  bidStrategy: next,
                  bidAmount: next === "LOWEST_COST" ? null : (draft.bidAmount ?? 10),
                });
              }}
            >
              <option value="LOWEST_COST">Highest volume</option>
              <option value="COST_CAP">Cost per result goal</option>
              <option value="BID_CAP">Bid cap</option>
            </select>
          </Field>
          <div className="space-y-2">
            {draft.bidStrategy !== "LOWEST_COST" && (
              <Field label={draft.bidStrategy === "COST_CAP" ? "Cost per result goal" : "Bid cap amount"}>
                <div className="relative w-40">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                  <input
                    type="number"
                    min={0.01}
                    step={0.01}
                    className={inputCls + " pl-6"}
                    value={draft.bidAmount ?? ""}
                    onChange={(e) => patch({ bidAmount: Number(e.target.value) })}
                  />
                </div>
              </Field>
            )}
          </div>
        </Section>

        <Section title="Budget & schedule">
          {!draft.advantageBudget && (
            <Field label="Ad set daily budget">
              <div className="relative w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                <input
                  type="number"
                  min={1}
                  className={inputCls + " pl-6"}
                  value={draft.adSetBudget}
                  onChange={(e) => patch({ adSetBudget: Number(e.target.value) })}
                />
              </div>
            </Field>
          )}
          {draft.advantageBudget && (
            <div className="rounded-md bg-gray-50 px-3 py-2 text-[13px] text-[var(--meta-grey)]">
              Using the campaign&apos;s Advantage+ budget — spend is shared across ad sets automatically.
            </div>
          )}
          <SubHeading>Schedule</SubHeading>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date">
              <input
                type="date"
                className={inputCls}
                value={draft.startDate}
                min={simDate}
                onChange={(e) => patch({ startDate: e.target.value })}
              />
            </Field>
            <Field label="End date">
              <input
                type="date"
                disabled={draft.runContinuously}
                className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                value={draft.endDate ?? ""}
                min={draft.startDate}
                onChange={(e) => patch({ endDate: e.target.value || null })}
              />
            </Field>
          </div>
          <ToggleRow
            label="Run ads continuously (no end date)"
            checked={draft.runContinuously}
            onChange={(v) => patch({ runContinuously: v, endDate: v ? null : draft.endDate })}
          />
        </Section>

        <Section title="Audience">
          <ToggleRow
            label="Advantage+ audience"
            hint="Meta finds people likely to perform well, and may expand beyond the targeting below."
            checked={draft.advantageAudience}
            onChange={(v) => patch({ advantageAudience: v })}
          />

          <Field label="Locations">
            <LocationPicker value={draft.locations} onChange={(locations) => patch({ locations })} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Age min" hint={hasSpecialCategory ? "Locked by special ad category" : undefined}>
              <input
                type="number"
                min={13}
                max={65}
                disabled={hasSpecialCategory}
                className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                value={draft.ageMin}
                onChange={(e) => patch({ ageMin: Number(e.target.value) })}
              />
            </Field>
            <Field label="Age max" hint={hasSpecialCategory ? "Locked by special ad category" : undefined}>
              <input
                type="number"
                min={13}
                max={65}
                disabled={hasSpecialCategory}
                className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                value={draft.ageMax}
                onChange={(e) => patch({ ageMax: Number(e.target.value) })}
              />
            </Field>
          </div>
          <Field label="Gender" hint={hasSpecialCategory ? "Locked to All by special ad category" : undefined}>
            <div className="flex gap-2">
              {(["ALL", "MEN", "WOMEN"] as const).map((g) => (
                <button
                  key={g}
                  disabled={hasSpecialCategory}
                  onClick={() => patch({ genders: g })}
                  className={`rounded-md border px-3 py-1.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40 ${
                    draft.genders === g
                      ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                      : "border-[var(--meta-border)]"
                  }`}
                >
                  {g === "ALL" ? "All" : g === "MEN" ? "Men" : "Women"}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Languages" hint="Comma-separated, optional">
            <input
              className={inputCls}
              value={draft.languages.join(", ")}
              onChange={(e) =>
                patch({ languages: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
              }
            />
          </Field>
          <DetailedTargetingPicker
            label="Detailed targeting — include people who match"
            hint={
              hasSpecialCategory
                ? "Limited by special ad category"
                : draft.advantageAudience
                  ? "Optional — Advantage+ audience may still expand beyond this"
                  : undefined
            }
            disabled={hasSpecialCategory}
            value={draft.interests}
            onChange={(interests) => patch({ interests })}
          />
          {!draft.advantageAudience && (
            <DetailedTargetingPicker
              label="Detailed targeting — exclude people who match"
              disabled={hasSpecialCategory}
              value={draft.excludedInterests}
              onChange={(excludedInterests) => patch({ excludedInterests })}
            />
          )}
        </Section>

        <Section title="Placements">
          <div className="flex gap-2">
            <button
              onClick={() => patch({ placementType: "ADVANTAGE" })}
              className={`rounded-md border px-3 py-1.5 text-[13px] ${
                draft.placementType === "ADVANTAGE"
                  ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                  : "border-[var(--meta-border)]"
              }`}
            >
              Advantage+ placements (recommended)
            </button>
            <button
              onClick={() => patch({ placementType: "MANUAL" })}
              className={`rounded-md border px-3 py-1.5 text-[13px] ${
                draft.placementType === "MANUAL"
                  ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                  : "border-[var(--meta-border)]"
              }`}
            >
              Manual placements
            </button>
          </div>
          {draft.placementType === "MANUAL" && (
            <div className="space-y-3">
              <Field label="Platforms">
                <div className="flex flex-wrap gap-3">
                  {(["facebook", "instagram", "messenger", "audienceNetwork"] as const).map((p) => (
                    <label key={p} className="flex items-center gap-1.5 text-[13px]">
                      <input
                        type="checkbox"
                        checked={draft.platforms[p]}
                        onChange={(e) => patch({ platforms: { ...draft.platforms, [p]: e.target.checked } })}
                      />
                      {p === "audienceNetwork" ? "Audience Network" : p[0].toUpperCase() + p.slice(1)}
                    </label>
                  ))}
                </div>
              </Field>
              <Field label="Devices">
                <PillChoice options={DEVICE_OPTIONS} value={draft.devices} onChange={(v) => patch({ devices: v })} labels={DEVICE_LABELS} />
              </Field>
              <Field label="Placements">
                <div className="flex flex-wrap gap-3">
                  {PLACEMENT_TYPES.map((p) => (
                    <label key={p} className="flex items-center gap-1.5 text-[13px]">
                      <input
                        type="checkbox"
                        checked={draft.placementTypes.includes(p)}
                        onChange={() => togglePlacementType(p)}
                      />
                      {p}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          )}
        </Section>
      </div>

      <div className="space-y-4 lg:sticky lg:top-0">
        <ScoreCard score={100} title="Campaign score" note="You're using our recommended setup." />
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-1 text-[13px] font-semibold">Estimated audience size</div>
          <div className="text-[18px] font-semibold">{estimateAudience(draft)}</div>
          <div className="mt-1 text-[12px] text-[var(--meta-grey)]">
            Estimates don&apos;t include Advantage+ audience expansion and may vary significantly over time.
          </div>
        </div>
      </div>
    </div>
  );
}

/** Step 2c — ad-level fields plus the live preview. */
function AdStep({ draft, patch }: { draft: NewCampaignDraft; patch: (p: Partial<NewCampaignDraft>) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
      <Section title="Ad">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Facebook Page">
            <input className={inputCls} value={draft.pageName} onChange={(e) => patch({ pageName: e.target.value })} />
          </Field>
          <Field label="Instagram account" hint="Optional — leave blank to use the Facebook Page">
            <input
              className={inputCls}
              value={draft.instagramAccount}
              onChange={(e) => patch({ instagramAccount: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Ad name">
          <input className={inputCls} value={draft.adName} onChange={(e) => patch({ adName: e.target.value })} />
        </Field>
        <Field label="Format">
          <PillChoice
            options={["SINGLE_IMAGE", "SINGLE_VIDEO", "CAROUSEL"] as const}
            value={draft.format}
            onChange={(f) => patch({ format: f })}
            labels={{ SINGLE_IMAGE: "Single image", SINGLE_VIDEO: "Single video", CAROUSEL: "Carousel" }}
          />
        </Field>
        <Field label="Media placeholder color" hint="Stand-in for an uploaded image/video">
          <div className="flex gap-2">
            {MEDIA_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => patch({ mediaColor: c })}
                className={`h-7 w-7 rounded-full border-2 ${draft.mediaColor === c ? "border-[#1c1e21]" : "border-transparent"}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </Field>
        <Field label="Media label">
          <input className={inputCls} value={draft.mediaLabel} onChange={(e) => patch({ mediaLabel: e.target.value })} />
        </Field>
        <Field label="Primary text">
          <textarea
            className={inputCls}
            rows={3}
            value={draft.primaryText}
            onChange={(e) => patch({ primaryText: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Headline">
            <input className={inputCls} value={draft.headline} onChange={(e) => patch({ headline: e.target.value })} />
          </Field>
          <Field label="Description">
            <input className={inputCls} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Call to action">
            <select
              className={inputCls}
              value={draft.cta}
              onChange={(e) => patch({ cta: e.target.value as CallToAction })}
            >
              {Object.entries(CTA_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Destination">
            <select
              className={inputCls}
              value={draft.destinationType}
              onChange={(e) => patch({ destinationType: e.target.value as DestinationType })}
            >
              {Object.entries(DESTINATION_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={draft.destinationType === "CALL" ? "Phone number" : "Destination URL"}>
            <input
              className={inputCls}
              value={draft.destinationUrl}
              onChange={(e) => patch({ destinationUrl: e.target.value })}
            />
          </Field>
          <Field label="Display link" hint="Optional — shown instead of the full URL">
            <input className={inputCls} value={draft.displayLink} onChange={(e) => patch({ displayLink: e.target.value })} />
          </Field>
        </div>
      </Section>

      <div className="lg:sticky lg:top-0">
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-3 text-[14px] font-semibold">Ad preview</div>
          <AdPreviewCard
            pageName={draft.pageName}
            primaryText={draft.primaryText}
            headline={draft.headline}
            description={draft.description}
            cta={draft.cta}
            mediaColor={draft.mediaColor}
            mediaLabel={draft.mediaLabel}
            format={draft.format}
          />
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ draft }: { draft: NewCampaignDraft }) {
  const meta = OBJECTIVE_META[draft.objective];
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-2 text-[15px] font-semibold">
            {meta.icon} {draft.campaignName}
          </div>
          <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
            <dt className="text-[var(--meta-grey)]">Objective</dt>
            <dd>{meta.label}</dd>
            <dt className="text-[var(--meta-grey)]">Special ad categories</dt>
            <dd>
              {draft.specialAdCategories.length
                ? draft.specialAdCategories.map((c) => SPECIAL_AD_CATEGORY_LABELS[c as SpecialAdCategory]).join(", ")
                : "None"}
            </dd>
            <dt className="text-[var(--meta-grey)]">Budget</dt>
            <dd>
              {draft.advantageBudget
                ? `$${draft.budget.toFixed(2)} ${draft.budgetType === "DAILY" ? "/ day (Advantage+)" : "lifetime (Advantage+)"}`
                : `$${draft.adSetBudget.toFixed(2)} / day at ad set level`}
            </dd>
          </dl>
        </div>
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-2 text-[15px] font-semibold">{draft.adSetName}</div>
          <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
            <dt className="text-[var(--meta-grey)]">Conversion location</dt>
            <dd>{draft.conversionLocation}</dd>
            <dt className="text-[var(--meta-grey)]">Performance goal</dt>
            <dd>{draft.performanceGoal}</dd>
            <dt className="text-[var(--meta-grey)]">Schedule</dt>
            <dd>
              {draft.startDate} → {draft.runContinuously ? "Ongoing" : draft.endDate ?? "—"}
            </dd>
            <dt className="text-[var(--meta-grey)]">Bid strategy</dt>
            <dd>
              {draft.bidStrategy === "LOWEST_COST"
                ? "Highest volume"
                : `${draft.bidStrategy === "COST_CAP" ? "Cost per result goal" : "Bid cap"}: $${draft.bidAmount?.toFixed(2)}`}
            </dd>
            <dt className="text-[var(--meta-grey)]">Advantage+ audience</dt>
            <dd>{draft.advantageAudience ? "On" : "Off (original audience)"}</dd>
            <dt className="text-[var(--meta-grey)]">Locations</dt>
            <dd>{draft.locations.join(", ") || "—"}</dd>
            <dt className="text-[var(--meta-grey)]">Age</dt>
            <dd>
              {draft.ageMin}–{draft.ageMax}
            </dd>
            <dt className="text-[var(--meta-grey)]">Gender</dt>
            <dd>{draft.genders === "ALL" ? "All" : draft.genders === "MEN" ? "Men" : "Women"}</dd>
            <dt className="text-[var(--meta-grey)]">Detailed targeting</dt>
            <dd>{draft.interests.join(", ") || "Broad"}</dd>
            <dt className="text-[var(--meta-grey)]">Excluded</dt>
            <dd>{draft.excludedInterests.join(", ") || "None"}</dd>
            <dt className="text-[var(--meta-grey)]">Placements</dt>
            <dd>{draft.placementType === "ADVANTAGE" ? "Advantage+ placements" : `Manual (${DEVICE_LABELS[draft.devices]})`}</dd>
          </dl>
        </div>
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-2 text-[15px] font-semibold">{draft.adName}</div>
          <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
            <dt className="text-[var(--meta-grey)]">Page</dt>
            <dd>{draft.pageName}</dd>
            <dt className="text-[var(--meta-grey)]">Instagram</dt>
            <dd>{draft.instagramAccount || draft.pageName}</dd>
            <dt className="text-[var(--meta-grey)]">Call to action</dt>
            <dd>{CTA_LABELS[draft.cta]}</dd>
            <dt className="text-[var(--meta-grey)]">Destination</dt>
            <dd className="truncate">
              {DESTINATION_LABELS[draft.destinationType]}: {draft.destinationUrl}
            </dd>
          </dl>
        </div>
        <div className="rounded-md bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
          This is a simulated publish — no real ad account, billing, or Meta policy review is involved. Advance the
          simulator clock afterward to see delivery and results accumulate.
        </div>
      </div>
      <div>
        <div className="rounded-lg border border-[var(--meta-border)] bg-white p-4">
          <div className="mb-3 text-[14px] font-semibold">Ad preview</div>
          <AdPreviewCard
            pageName={draft.pageName}
            primaryText={draft.primaryText}
            headline={draft.headline}
            description={draft.description}
            cta={draft.cta}
            mediaColor={draft.mediaColor}
            mediaLabel={draft.mediaLabel}
            format={draft.format}
          />
        </div>
      </div>
    </div>
  );
}
