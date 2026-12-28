"use client";

import { useState } from "react";
import { X, Folder, LayoutGrid, FileText, ChevronRight, MoreHorizontal, BarChart2, Pencil, History } from "lucide-react";
import { useAdsStore } from "@/lib/store";
import { EntityLevel, CallToAction, CTA_LABELS, DestinationType } from "@/lib/types";
import {
  CONVERSION_LOCATIONS,
  PERFORMANCE_GOAL_GROUPS,
  PERFORMANCE_GOAL_DESCRIPTIONS,
  DESTINATION_LABELS,
  SPECIAL_AD_CATEGORY_LABELS,
  SpecialAdCategory,
  PLACEMENT_TYPES,
  DEVICE_OPTIONS,
  DEVICE_LABELS,
  APP_STORE_OPTIONS,
  APP_STORE_LABELS,
} from "@/lib/goals";
import { AdPreviewCard } from "../create/AdPreviewCard";
import { LocationPicker, DetailedTargetingPicker } from "../shared/TargetingPickers";

const inputCls =
  "w-full rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--meta-blue)]";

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
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2">
      <span className="text-[13px]">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-[var(--meta-blue)]" : "bg-gray-300"}`}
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

export function EditDrawer({ level, id, onClose }: { level: EntityLevel; id: string; onClose: () => void }) {
  const campaigns = useAdsStore((s) => s.campaigns);
  const adSets = useAdsStore((s) => s.adSets);
  const ads = useAdsStore((s) => s.ads);
  const updateCampaign = useAdsStore((s) => s.updateCampaign);
  const updateAdSet = useAdsStore((s) => s.updateAdSet);
  const updateAd = useAdsStore((s) => s.updateAd);
  const log = useAdsStore((s) => s.log);

  // Real Ads Manager opens the same full-screen standalone editor for the
  // whole campaign no matter which row's "Edit" link you click — it just
  // starts you on that row's level in the tree. Resolve the full
  // campaign/ad set/ad chain here regardless of entry point.
  const clickedCampaign = level === "campaigns" ? campaigns.find((c) => c.id === id) : undefined;
  const clickedAdSet = level === "adsets" ? adSets.find((a) => a.id === id) : undefined;
  const clickedAd = level === "ads" ? ads.find((a) => a.id === id) : undefined;

  const adSet = clickedAdSet ?? (clickedAd ? adSets.find((a) => a.id === clickedAd.adSetId) : undefined) ?? (clickedCampaign ? adSets.find((a) => a.campaignId === clickedCampaign.id) : undefined);
  const campaign = clickedCampaign ?? (adSet ? campaigns.find((c) => c.id === adSet.campaignId) : undefined);
  const ad = clickedAd ?? (adSet ? ads.find((a) => a.adSetId === adSet.id) : undefined);
  const adSetCampaign = campaign;

  const [subStep, setSubStep] = useState<EntityLevel>(level);

  const [campaignForm, setCampaignForm] = useState(() =>
    campaign
      ? {
          name: campaign.name,
          budget: campaign.budget,
          advantageBudget: campaign.advantageBudget,
          specialAdCategories: campaign.specialAdCategories,
        }
      : null
  );
  const [adSetForm, setAdSetForm] = useState(() =>
    adSet
      ? {
          name: adSet.name,
          budget: adSet.budget,
          conversionLocation: adSet.conversionLocation,
          performanceGoal: adSet.performanceGoal,
          startDate: adSet.startDate,
          endDate: adSet.endDate,
          runContinuously: adSet.runContinuously,
          bidStrategy: adSet.bidStrategy,
          bidAmount: adSet.bidAmount,
          advantageAudience: adSet.advantageAudience,
          locations: adSet.audience.locations,
          ageMin: adSet.audience.ageMin,
          ageMax: adSet.audience.ageMax,
          genders: adSet.audience.genders,
          languages: adSet.audience.languages.join(", "),
          interests: adSet.audience.interests,
          excludedInterests: adSet.audience.excludedInterests,
          placementType: adSet.placementType,
          platforms: adSet.platforms,
          devices: adSet.devices,
          placementTypes: adSet.placementTypes,
          appStore: adSet.appStore,
          appName: adSet.appName,
        }
      : null
  );
  const [adForm, setAdForm] = useState(() =>
    ad
      ? {
          name: ad.name,
          pageName: ad.pageName,
          instagramAccount: ad.instagramAccount,
          primaryText: ad.creative.primaryText,
          headline: ad.creative.headline,
          description: ad.creative.description,
          cta: ad.creative.cta,
          destinationType: ad.creative.destinationType,
          destinationUrl: ad.creative.destinationUrl,
          displayLink: ad.creative.displayLink,
          mediaColor: ad.creative.mediaColor,
          mediaLabel: ad.creative.mediaLabel,
        }
      : null
  );

  function save() {
    if (campaign && campaignForm) {
      updateCampaign(campaign.id, {
        name: campaignForm.name,
        budget: campaignForm.budget,
        advantageBudget: campaignForm.advantageBudget,
        specialAdCategories: campaignForm.specialAdCategories,
      });
      log(`Edited campaign "${campaignForm.name}".`);
    }
    if (adSet && adSetForm) {
      updateAdSet(adSet.id, {
        name: adSetForm.name,
        budget: adSetForm.budget,
        conversionLocation: adSetForm.conversionLocation,
        performanceGoal: adSetForm.performanceGoal,
        startDate: adSetForm.startDate,
        endDate: adSetForm.runContinuously ? null : adSetForm.endDate,
        runContinuously: adSetForm.runContinuously,
        bidStrategy: adSetForm.bidStrategy,
        bidAmount: adSetForm.bidStrategy === "LOWEST_COST" ? null : adSetForm.bidAmount,
        advantageAudience: adSetForm.advantageAudience,
        audience: {
          ...adSet.audience,
          locations: adSetForm.locations,
          ageMin: adSetForm.ageMin,
          ageMax: adSetForm.ageMax,
          genders: adSetForm.genders,
          languages: adSetForm.languages.split(",").map((s) => s.trim()).filter(Boolean),
          interests: adSetForm.interests,
          excludedInterests: adSetForm.excludedInterests,
        },
        placementType: adSetForm.placementType,
        platforms: adSetForm.platforms,
        devices: adSetForm.devices,
        placementTypes: adSetForm.placementTypes,
        appStore: adSetForm.appStore,
        appName: adSetForm.appName,
      });
      log(`Edited ad set "${adSetForm.name}".`);
    }
    if (ad && adForm) {
      updateAd(ad.id, {
        name: adForm.name,
        pageName: adForm.pageName,
        instagramAccount: adForm.instagramAccount,
        creative: {
          ...ad.creative,
          primaryText: adForm.primaryText,
          headline: adForm.headline,
          description: adForm.description,
          cta: adForm.cta,
          destinationType: adForm.destinationType,
          destinationUrl: adForm.destinationUrl,
          displayLink: adForm.displayLink,
          mediaColor: adForm.mediaColor,
          mediaLabel: adForm.mediaLabel,
        },
      });
      log(`Edited ad "${adForm.name}".`);
    }
    onClose();
  }

  const conversionLocations = adSetCampaign ? CONVERSION_LOCATIONS[adSetCampaign.objective] : [];
  const performanceGoalGroups = adSetCampaign ? PERFORMANCE_GOAL_GROUPS[adSetCampaign.objective] : [];

  const treeItems: { key: EntityLevel; icon: typeof Folder; label: string; indent: number; enabled: boolean }[] = [
    { key: "campaigns", icon: Folder, label: campaignForm?.name || "Campaign", indent: 0, enabled: !!campaignForm },
    { key: "adsets", icon: LayoutGrid, label: adSetForm?.name || "Ad set", indent: 1, enabled: !!adSetForm },
    { key: "ads", icon: FileText, label: adForm?.name || "Ad", indent: 2, enabled: !!adForm },
  ];
  const visibleTreeItems = treeItems.filter((t) => t.enabled);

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
        {visibleTreeItems.map((item) => {
          const Icon = item.icon;
          const active = subStep === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setSubStep(item.key)}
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
            {visibleTreeItems.map((item, i) => {
              const Icon = item.icon;
              const isLast = i === visibleTreeItems.length - 1;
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
            <span className="text-[13px] text-[var(--meta-grey)]">
              {campaign?.status === "ACTIVE" ? "Active" : "Paused"}
            </span>
            <button className="rounded-full p-1.5 hover:bg-gray-100">
              <MoreHorizontal size={16} className="text-[var(--meta-grey)]" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {campaignForm && subStep === "campaigns" && (
            <>
              <Field label="Campaign name">
                <input
                  className={inputCls}
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                />
              </Field>
              <Field label="Special ad categories">
                <div className="flex flex-wrap gap-3">
                  {(Object.keys(SPECIAL_AD_CATEGORY_LABELS) as SpecialAdCategory[]).map((cat) => (
                    <label key={cat} className="flex items-center gap-1.5 text-[13px]">
                      <input
                        type="checkbox"
                        checked={campaignForm.specialAdCategories.includes(cat)}
                        onChange={() =>
                          setCampaignForm({
                            ...campaignForm,
                            specialAdCategories: campaignForm.specialAdCategories.includes(cat)
                              ? campaignForm.specialAdCategories.filter((c) => c !== cat)
                              : [...campaignForm.specialAdCategories, cat],
                          })
                        }
                      />
                      {SPECIAL_AD_CATEGORY_LABELS[cat]}
                    </label>
                  ))}
                </div>
              </Field>
              <ToggleRow
                label="Advantage+ campaign budget"
                checked={campaignForm.advantageBudget}
                onChange={(v) => setCampaignForm({ ...campaignForm, advantageBudget: v })}
              />
              {campaignForm.advantageBudget && (
                <Field label="Daily budget">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                    <input
                      type="number"
                      className={inputCls + " pl-6"}
                      value={campaignForm.budget}
                      onChange={(e) => setCampaignForm({ ...campaignForm, budget: Number(e.target.value) })}
                    />
                  </div>
                </Field>
              )}
            </>
          )}

          {adSetForm && subStep === "adsets" && (
            <>
              <Field label="Ad set name">
                <input
                  className={inputCls}
                  value={adSetForm.name}
                  onChange={(e) => setAdSetForm({ ...adSetForm, name: e.target.value })}
                />
              </Field>
              <Field label="Locations">
                <LocationPicker
                  value={adSetForm.locations}
                  onChange={(locations) => setAdSetForm({ ...adSetForm, locations })}
                />
              </Field>
              {adSetCampaign?.objective === "APP_PROMOTION" && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Mobile app store">
                    <select
                      className={inputCls}
                      value={adSetForm.appStore ?? "GOOGLE_PLAY"}
                      onChange={(e) =>
                        setAdSetForm({ ...adSetForm, appStore: e.target.value as "GOOGLE_PLAY" | "APP_STORE" })
                      }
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
                      value={adSetForm.appName}
                      onChange={(e) => setAdSetForm({ ...adSetForm, appName: e.target.value })}
                    />
                  </Field>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Conversion location">
                  <select
                    className={inputCls}
                    value={adSetForm.conversionLocation}
                    onChange={(e) => setAdSetForm({ ...adSetForm, conversionLocation: e.target.value })}
                  >
                    {conversionLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Performance goal" hint={PERFORMANCE_GOAL_DESCRIPTIONS[adSetForm.performanceGoal]}>
                  <select
                    className={inputCls}
                    value={adSetForm.performanceGoal}
                    onChange={(e) => setAdSetForm({ ...adSetForm, performanceGoal: e.target.value })}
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
              <Field label="Daily budget">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                  <input
                    type="number"
                    className={inputCls + " pl-6"}
                    value={adSetForm.budget}
                    onChange={(e) => setAdSetForm({ ...adSetForm, budget: Number(e.target.value) })}
                  />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start date">
                  <input
                    type="date"
                    className={inputCls}
                    value={adSetForm.startDate}
                    onChange={(e) => setAdSetForm({ ...adSetForm, startDate: e.target.value })}
                  />
                </Field>
                <Field label="End date">
                  <input
                    type="date"
                    disabled={adSetForm.runContinuously}
                    className={inputCls + " disabled:bg-gray-100 disabled:text-gray-400"}
                    value={adSetForm.endDate ?? ""}
                    onChange={(e) => setAdSetForm({ ...adSetForm, endDate: e.target.value || null })}
                  />
                </Field>
              </div>
              <ToggleRow
                label="Run ads continuously"
                checked={adSetForm.runContinuously}
                onChange={(v) => setAdSetForm({ ...adSetForm, runContinuously: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bid strategy">
                  <select
                    className={inputCls}
                    value={adSetForm.bidStrategy}
                    onChange={(e) =>
                      setAdSetForm({
                        ...adSetForm,
                        bidStrategy: e.target.value as typeof adSetForm.bidStrategy,
                        bidAmount: e.target.value === "LOWEST_COST" ? adSetForm.bidAmount : adSetForm.bidAmount ?? 10,
                      })
                    }
                  >
                    <option value="LOWEST_COST">Highest volume</option>
                    <option value="COST_CAP">Cost per result goal</option>
                    <option value="BID_CAP">Bid cap</option>
                  </select>
                </Field>
                {adSetForm.bidStrategy !== "LOWEST_COST" && (
                  <Field label="Bid amount">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-500">$</span>
                      <input
                        type="number"
                        className={inputCls + " pl-6"}
                        value={adSetForm.bidAmount ?? ""}
                        onChange={(e) => setAdSetForm({ ...adSetForm, bidAmount: Number(e.target.value) })}
                      />
                    </div>
                  </Field>
                )}
              </div>
              <ToggleRow
                label="Advantage+ audience"
                checked={adSetForm.advantageAudience}
                onChange={(v) => setAdSetForm({ ...adSetForm, advantageAudience: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Age min">
                  <input
                    type="number"
                    className={inputCls}
                    value={adSetForm.ageMin}
                    onChange={(e) => setAdSetForm({ ...adSetForm, ageMin: Number(e.target.value) })}
                  />
                </Field>
                <Field label="Age max">
                  <input
                    type="number"
                    className={inputCls}
                    value={adSetForm.ageMax}
                    onChange={(e) => setAdSetForm({ ...adSetForm, ageMax: Number(e.target.value) })}
                  />
                </Field>
              </div>
              <Field label="Gender">
                <div className="flex gap-2">
                  {(["ALL", "MEN", "WOMEN"] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setAdSetForm({ ...adSetForm, genders: g })}
                      className={`rounded-md border px-3 py-1.5 text-[13px] ${
                        adSetForm.genders === g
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
                  value={adSetForm.languages}
                  onChange={(e) => setAdSetForm({ ...adSetForm, languages: e.target.value })}
                />
              </Field>
              <DetailedTargetingPicker
                label="Detailed targeting — include people who match"
                value={adSetForm.interests}
                onChange={(interests) => setAdSetForm({ ...adSetForm, interests })}
              />
              <DetailedTargetingPicker
                label="Detailed targeting — exclude people who match"
                value={adSetForm.excludedInterests}
                onChange={(excludedInterests) => setAdSetForm({ ...adSetForm, excludedInterests })}
              />

              <div className="border-t border-[var(--meta-border)] pt-3">
                <div className="mb-2 text-[13px] font-semibold">Placements</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAdSetForm({ ...adSetForm, placementType: "ADVANTAGE" })}
                    className={`rounded-md border px-3 py-1.5 text-[13px] ${
                      adSetForm.placementType === "ADVANTAGE"
                        ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                        : "border-[var(--meta-border)]"
                    }`}
                  >
                    Advantage+ placements
                  </button>
                  <button
                    onClick={() => setAdSetForm({ ...adSetForm, placementType: "MANUAL" })}
                    className={`rounded-md border px-3 py-1.5 text-[13px] ${
                      adSetForm.placementType === "MANUAL"
                        ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                        : "border-[var(--meta-border)]"
                    }`}
                  >
                    Manual placements
                  </button>
                </div>
                {adSetForm.placementType === "MANUAL" && (
                  <div className="mt-3 space-y-3">
                    <Field label="Platforms">
                      <div className="flex flex-wrap gap-3">
                        {(["facebook", "instagram", "messenger", "audienceNetwork"] as const).map((p) => (
                          <label key={p} className="flex items-center gap-1.5 text-[13px]">
                            <input
                              type="checkbox"
                              checked={adSetForm.platforms[p]}
                              onChange={(e) =>
                                setAdSetForm({ ...adSetForm, platforms: { ...adSetForm.platforms, [p]: e.target.checked } })
                              }
                            />
                            {p === "audienceNetwork" ? "Audience Network" : p[0].toUpperCase() + p.slice(1)}
                          </label>
                        ))}
                      </div>
                    </Field>
                    <Field label="Devices">
                      <div className="flex gap-2">
                        {DEVICE_OPTIONS.map((d) => (
                          <button
                            key={d}
                            onClick={() => setAdSetForm({ ...adSetForm, devices: d })}
                            className={`rounded-md border px-3 py-1.5 text-[13px] ${
                              adSetForm.devices === d
                                ? "border-[var(--meta-blue)] bg-[#e7f3ff] text-[var(--meta-blue)]"
                                : "border-[var(--meta-border)]"
                            }`}
                          >
                            {DEVICE_LABELS[d]}
                          </button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Placements">
                      <div className="flex flex-wrap gap-3">
                        {PLACEMENT_TYPES.map((p) => (
                          <label key={p} className="flex items-center gap-1.5 text-[13px]">
                            <input
                              type="checkbox"
                              checked={adSetForm.placementTypes.includes(p)}
                              onChange={() =>
                                setAdSetForm({
                                  ...adSetForm,
                                  placementTypes: adSetForm.placementTypes.includes(p)
                                    ? adSetForm.placementTypes.filter((x) => x !== p)
                                    : [...adSetForm.placementTypes, p],
                                })
                              }
                            />
                            {p}
                          </label>
                        ))}
                      </div>
                    </Field>
                  </div>
                )}
              </div>
            </>
          )}

          {adForm && subStep === "ads" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Ad name">
                  <input
                    className={inputCls}
                    value={adForm.name}
                    onChange={(e) => setAdForm({ ...adForm, name: e.target.value })}
                  />
                </Field>
                <Field label="Facebook Page">
                  <input
                    className={inputCls}
                    value={adForm.pageName}
                    onChange={(e) => setAdForm({ ...adForm, pageName: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Instagram account" hint="Optional — leave blank to use the Facebook Page">
                <input
                  className={inputCls}
                  value={adForm.instagramAccount}
                  onChange={(e) => setAdForm({ ...adForm, instagramAccount: e.target.value })}
                />
              </Field>
              <Field label="Primary text">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={adForm.primaryText}
                  onChange={(e) => setAdForm({ ...adForm, primaryText: e.target.value })}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Headline">
                  <input
                    className={inputCls}
                    value={adForm.headline}
                    onChange={(e) => setAdForm({ ...adForm, headline: e.target.value })}
                  />
                </Field>
                <Field label="Description">
                  <input
                    className={inputCls}
                    value={adForm.description}
                    onChange={(e) => setAdForm({ ...adForm, description: e.target.value })}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Call to action">
                  <select
                    className={inputCls}
                    value={adForm.cta}
                    onChange={(e) => setAdForm({ ...adForm, cta: e.target.value as CallToAction })}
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
                    value={adForm.destinationType}
                    onChange={(e) => setAdForm({ ...adForm, destinationType: e.target.value as DestinationType })}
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
                <Field label={adForm.destinationType === "CALL" ? "Phone number" : "Destination URL"}>
                  <input
                    className={inputCls}
                    value={adForm.destinationUrl}
                    onChange={(e) => setAdForm({ ...adForm, destinationUrl: e.target.value })}
                  />
                </Field>
                <Field label="Display link">
                  <input
                    className={inputCls}
                    value={adForm.displayLink}
                    onChange={(e) => setAdForm({ ...adForm, displayLink: e.target.value })}
                  />
                </Field>
              </div>
              <div className="pt-2">
                <div className="mb-2 text-[13px] font-semibold">Preview</div>
                <AdPreviewCard
                  pageName={adForm.pageName}
                  primaryText={adForm.primaryText}
                  headline={adForm.headline}
                  description={adForm.description}
                  cta={adForm.cta}
                  mediaColor={adForm.mediaColor}
                  mediaLabel={adForm.mediaLabel}
                  format={ad!.format}
                />
              </div>
            </>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--meta-border)] px-5 py-3">
          <button onClick={onClose} className="rounded-md border border-[var(--meta-border)] px-4 py-2 text-[13px] font-medium hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={save} className="rounded-md bg-[var(--meta-blue)] px-4 py-2 text-[13px] font-semibold text-white">
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
