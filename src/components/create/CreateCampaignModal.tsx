"use client";

import { useState } from "react";
import { X } from "lucide-react";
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

const OBJECTIVES: Objective[] = ["AWARENESS", "TRAFFIC", "ENGAGEMENT", "LEADS", "APP_PROMOTION", "SALES"];
const MEDIA_COLORS = ["#1877f2", "#F56040", "#16A34A", "#A855F7", "#EF4444", "#0EA5E9", "#F59E0B", "#64748B"];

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

export function CreateCampaignModal({ onClose }: { onClose: () => void }) {
  const createCampaignFlow = useAdsStore((s) => s.createCampaignFlow);
  const simDate = useAdsStore((s) => s.simDate);
  const [step, setStep] = useState<0 | 1 | 2>(0);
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

  const canContinueStep0 = !!draft.objective;
  const canContinueStep1 =
    draft.campaignName.trim().length > 0 &&
    draft.adSetName.trim().length > 0 &&
    draft.adName.trim().length > 0 &&
    draft.pageName.trim().length > 0 &&
    draft.primaryText.trim().length > 0 &&
    draft.headline.trim().length > 0 &&
    (draft.advantageBudget ? draft.budget > 0 : draft.adSetBudget > 0) &&
    (draft.bidStrategy === "LOWEST_COST" || !!draft.bidAmount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--meta-border)] px-5 py-3">
          <div className="flex items-center gap-4 text-[14px] font-medium">
            <span className={step === 0 ? "text-[var(--meta-blue)]" : "text-[var(--meta-grey)]"}>
              1. Objective
            </span>
            <span className="text-gray-300">›</span>
            <span className={step === 1 ? "text-[var(--meta-blue)]" : "text-[var(--meta-grey)]"}>
              2. Campaign, ad set &amp; ad
            </span>
            <span className="text-gray-300">›</span>
            <span className={step === 2 ? "text-[var(--meta-blue)]" : "text-[var(--meta-grey)]"}>
              3. Review &amp; publish
            </span>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[var(--background)] p-5">
          {step === 0 && <ObjectiveStep draft={draft} chooseObjective={chooseObjective} />}
          {step === 1 && <SetupStep draft={draft} patch={patch} simDate={simDate} />}
          {step === 2 && <ReviewStep draft={draft} />}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--meta-border)] px-5 py-3">
          <button
            onClick={() => (step === 0 ? onClose() : setStep((s) => (s - 1) as 0 | 1 | 2))}
            className="rounded-md border border-[var(--meta-border)] px-4 py-2 text-[13px] font-medium hover:bg-gray-50"
          >
            {step === 0 ? "Cancel" : "Back"}
          </button>
          {step < 2 ? (
            <button
              onClick={() => setStep((s) => (s + 1) as 0 | 1 | 2)}
              disabled={step === 0 ? !canContinueStep0 : !canContinueStep1}
              className="rounded-md bg-[var(--meta-blue)] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-40"
            >
              Next
            </button>
          ) : (
            <button
              onClick={publish}
              className="rounded-md bg-[var(--meta-green)] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#2a8a41]"
            >
              Publish campaign
            </button>
          )}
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

function SetupStep({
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

  function togglePlacementType(p: string) {
    const has = draft.placementTypes.includes(p);
    patch({
      placementTypes: has ? draft.placementTypes.filter((x) => x !== p) : [...draft.placementTypes, p],
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <Section title="Campaign" step={meta.label}>
          <Field label="Campaign name">
            <input
              className={inputCls}
              value={draft.campaignName}
              onChange={(e) => patch({ campaignName: e.target.value })}
            />
          </Field>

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

          <Field label="Campaign budget" hint="Advantage+ campaign budget lets Meta distribute spend across ad sets automatically.">
            <div className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2">
              <span className="text-[13px]">Advantage+ campaign budget</span>
              <button
                onClick={() => patch({ advantageBudget: !draft.advantageBudget })}
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  draft.advantageBudget ? "bg-[var(--meta-blue)]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    draft.advantageBudget ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
            {draft.advantageBudget && (
              <div className="mt-2 flex items-center gap-2">
                <select
                  className={inputCls + " w-32"}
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
          </Field>
        </Section>

        <Section title="Ad set">
          <Field label="Ad set name">
            <input
              className={inputCls}
              value={draft.adSetName}
              onChange={(e) => patch({ adSetName: e.target.value })}
            />
          </Field>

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

          <div className="grid grid-cols-2 gap-3">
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
              hint={PERFORMANCE_GOAL_DESCRIPTIONS[draft.performanceGoal]}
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
          </div>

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

          <SubHeading>Budget &amp; schedule</SubHeading>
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

          <SubHeading>Bid strategy</SubHeading>
          <div className="space-y-2">
            <button
              onClick={() => patch({ bidStrategy: "LOWEST_COST", bidAmount: null })}
              className={`w-full rounded-md border px-3 py-2 text-left text-[13px] ${
                draft.bidStrategy === "LOWEST_COST" ? "border-[var(--meta-blue)] bg-[#e7f3ff]" : "border-[var(--meta-border)]"
              }`}
            >
              <div className="font-medium">Highest volume</div>
              <div className="text-[12px] text-[var(--meta-grey)]">Get the most results for your budget, no cap set.</div>
            </button>
            <button
              onClick={() => patch({ bidStrategy: "COST_CAP", bidAmount: draft.bidAmount ?? 10 })}
              className={`w-full rounded-md border px-3 py-2 text-left text-[13px] ${
                draft.bidStrategy === "COST_CAP" ? "border-[var(--meta-blue)] bg-[#e7f3ff]" : "border-[var(--meta-border)]"
              }`}
            >
              <div className="font-medium">Cost per result goal</div>
              <div className="text-[12px] text-[var(--meta-grey)]">Keep average cost per result near a target.</div>
            </button>
            <button
              onClick={() => patch({ bidStrategy: "BID_CAP", bidAmount: draft.bidAmount ?? 10 })}
              className={`w-full rounded-md border px-3 py-2 text-left text-[13px] ${
                draft.bidStrategy === "BID_CAP" ? "border-[var(--meta-blue)] bg-[#e7f3ff]" : "border-[var(--meta-border)]"
              }`}
            >
              <div className="font-medium">Bid cap</div>
              <div className="text-[12px] text-[var(--meta-grey)]">Set the maximum bid for each auction.</div>
            </button>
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

          <div className="border-t border-[var(--meta-border)] pt-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-[13px] font-semibold">Audience</div>
            </div>
            <ToggleRow
              label="Advantage+ audience"
              hint="Meta finds people likely to perform well, and may expand beyond the targeting below."
              checked={draft.advantageAudience}
              onChange={(v) => patch({ advantageAudience: v })}
            />

            <Field label="Locations">
              <input
                className={inputCls}
                value={draft.locations.join(", ")}
                onChange={(e) =>
                  patch({ locations: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                }
              />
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
            <Field
              label="Detailed targeting — include"
              hint={
                hasSpecialCategory
                  ? "Limited by special ad category"
                  : draft.advantageAudience
                    ? "Optional — Advantage+ audience may still expand beyond this"
                    : "Interests/behaviors, comma-separated"
              }
            >
              <input
                disabled={hasSpecialCategory}
                className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                value={draft.interests.join(", ")}
                onChange={(e) =>
                  patch({ interests: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                }
              />
            </Field>
            {!draft.advantageAudience && (
              <Field label="Detailed targeting — exclude" hint="Interests/behaviors to exclude, comma-separated">
                <input
                  disabled={hasSpecialCategory}
                  className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                  value={draft.excludedInterests.join(", ")}
                  onChange={(e) =>
                    patch({ excludedInterests: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                  }
                />
              </Field>
            )}
          </div>

          <div className="border-t border-[var(--meta-border)] pt-3">
            <div className="mb-2 text-[13px] font-semibold">Placements</div>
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
              <div className="mt-3 space-y-3">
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
          </div>
        </Section>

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
      </div>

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
