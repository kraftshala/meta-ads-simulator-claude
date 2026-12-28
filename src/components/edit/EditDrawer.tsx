"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useAdsStore } from "@/lib/store";
import { EntityLevel, CallToAction, CTA_LABELS } from "@/lib/types";
import { AdPreviewCard } from "../create/AdPreviewCard";

const inputCls =
  "w-full rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--meta-blue)]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-[13px] font-medium text-[#1c1e21]">{label}</div>
      {children}
    </label>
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

  const campaign = level === "campaigns" ? campaigns.find((c) => c.id === id) : undefined;
  const adSet = level === "adsets" ? adSets.find((a) => a.id === id) : undefined;
  const ad = level === "ads" ? ads.find((a) => a.id === id) : undefined;

  const [campaignForm, setCampaignForm] = useState(() =>
    campaign ? { name: campaign.name, budget: campaign.budget, advantageBudget: campaign.advantageBudget } : null
  );
  const [adSetForm, setAdSetForm] = useState(() =>
    adSet
      ? {
          name: adSet.name,
          budget: adSet.budget,
          ageMin: adSet.audience.ageMin,
          ageMax: adSet.audience.ageMax,
          genders: adSet.audience.genders,
          interests: adSet.audience.interests.join(", "),
        }
      : null
  );
  const [adForm, setAdForm] = useState(() =>
    ad
      ? {
          name: ad.name,
          pageName: ad.pageName,
          primaryText: ad.creative.primaryText,
          headline: ad.creative.headline,
          description: ad.creative.description,
          cta: ad.creative.cta,
          destinationUrl: ad.creative.destinationUrl,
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
      });
      log(`Edited campaign "${campaignForm.name}".`);
    }
    if (adSet && adSetForm) {
      updateAdSet(adSet.id, {
        name: adSetForm.name,
        budget: adSetForm.budget,
        audience: {
          ...adSet.audience,
          ageMin: adSetForm.ageMin,
          ageMax: adSetForm.ageMax,
          genders: adSetForm.genders,
          interests: adSetForm.interests.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      log(`Edited ad set "${adSetForm.name}".`);
    }
    if (ad && adForm) {
      updateAd(ad.id, {
        name: adForm.name,
        pageName: adForm.pageName,
        creative: {
          ...ad.creative,
          primaryText: adForm.primaryText,
          headline: adForm.headline,
          description: adForm.description,
          cta: adForm.cta,
          destinationUrl: adForm.destinationUrl,
          mediaColor: adForm.mediaColor,
          mediaLabel: adForm.mediaLabel,
        },
      });
      log(`Edited ad "${adForm.name}".`);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--meta-border)] px-5 py-3">
          <div className="text-[15px] font-semibold">
            Edit {level === "campaigns" ? "campaign" : level === "adsets" ? "ad set" : "ad"}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {campaignForm && (
            <>
              <Field label="Campaign name">
                <input
                  className={inputCls}
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                />
              </Field>
              <div className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2">
                <span className="text-[13px]">Advantage+ campaign budget</span>
                <button
                  onClick={() => setCampaignForm({ ...campaignForm, advantageBudget: !campaignForm.advantageBudget })}
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    campaignForm.advantageBudget ? "bg-[var(--meta-blue)]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      campaignForm.advantageBudget ? "translate-x-4" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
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

          {adSetForm && (
            <>
              <Field label="Ad set name">
                <input
                  className={inputCls}
                  value={adSetForm.name}
                  onChange={(e) => setAdSetForm({ ...adSetForm, name: e.target.value })}
                />
              </Field>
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
              <Field label="Detailed targeting">
                <input
                  className={inputCls}
                  value={adSetForm.interests}
                  onChange={(e) => setAdSetForm({ ...adSetForm, interests: e.target.value })}
                />
              </Field>
            </>
          )}

          {adForm && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Ad name">
                  <input
                    className={inputCls}
                    value={adForm.name}
                    onChange={(e) => setAdForm({ ...adForm, name: e.target.value })}
                  />
                </Field>
                <Field label="Page name">
                  <input
                    className={inputCls}
                    value={adForm.pageName}
                    onChange={(e) => setAdForm({ ...adForm, pageName: e.target.value })}
                  />
                </Field>
              </div>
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
                <Field label="Destination URL">
                  <input
                    className={inputCls}
                    value={adForm.destinationUrl}
                    onChange={(e) => setAdForm({ ...adForm, destinationUrl: e.target.value })}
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
        <div className="flex items-center justify-end gap-2 border-t border-[var(--meta-border)] px-5 py-3">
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
