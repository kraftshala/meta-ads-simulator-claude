"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { todayISO, addDays } from "./date";
import { uid } from "./id";
import {
  Ad,
  AdSet,
  BidStrategy,
  Campaign,
  CallToAction,
  DestinationType,
  EntityStatus,
  Objective,
} from "./types";

export interface NewCampaignDraft {
  campaignName: string;
  objective: Objective;
  specialAdCategories: string[];
  advantageBudget: boolean;
  budgetType: "DAILY" | "LIFETIME";
  budget: number;

  adSetName: string;
  conversionLocation: string;
  performanceGoal: string;
  startDate: string;
  runContinuously: boolean;
  endDate: string | null;
  bidStrategy: BidStrategy;
  bidAmount: number | null;
  advantageAudience: boolean;
  ageMin: number;
  ageMax: number;
  genders: "ALL" | "MEN" | "WOMEN";
  locations: string[];
  languages: string[];
  interests: string[];
  excludedInterests: string[];
  placementType: "ADVANTAGE" | "MANUAL";
  platforms: { facebook: boolean; instagram: boolean; messenger: boolean; audienceNetwork: boolean };
  devices: "ALL" | "MOBILE" | "DESKTOP";
  placementTypes: string[];
  appStore: "GOOGLE_PLAY" | "APP_STORE" | null;
  appName: string;
  adSetBudget: number;

  adName: string;
  pageName: string;
  instagramAccount: string;
  primaryText: string;
  headline: string;
  description: string;
  cta: CallToAction;
  destinationType: DestinationType;
  destinationUrl: string;
  displayLink: string;
  mediaColor: string;
  mediaLabel: string;
  format: Ad["format"];
}

interface AdsState {
  simDate: string;
  campaigns: Campaign[];
  adSets: AdSet[];
  ads: Ad[];
  reportLog: { id: string; date: string; message: string }[];

  // simulator clock
  advanceTime: (days: number) => void;

  // status toggles
  setCampaignStatus: (id: string, status: EntityStatus) => void;
  setAdSetStatus: (id: string, status: EntityStatus) => void;
  setAdStatus: (id: string, status: EntityStatus) => void;

  // mutation
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  updateAdSet: (id: string, patch: Partial<AdSet>) => void;
  updateAd: (id: string, patch: Partial<Ad>) => void;

  deleteCampaign: (id: string) => void;
  deleteAdSet: (id: string) => void;
  deleteAd: (id: string) => void;

  duplicateCampaign: (id: string) => void;

  createCampaignFlow: (draft: NewCampaignDraft) => string;

  resetToSeed: () => void;
  log: (message: string) => void;
}

function buildInitialState(): Pick<AdsState, "simDate" | "campaigns" | "adSets" | "ads" | "reportLog"> {
  // Students start from a brand-new, empty ad account — just like a real
  // one would look the first time you open Ads Manager.
  return { simDate: todayISO(), campaigns: [], adSets: [], ads: [], reportLog: [] };
}

export const useAdsStore = create<AdsState>()(
  persist(
    (set, get) => ({
      ...buildInitialState(),

      advanceTime: (days) =>
        set((s) => {
          const simDate = addDays(s.simDate, days);
          return {
            simDate,
            reportLog: [
              { id: uid("log"), date: simDate, message: `Advanced simulator clock by ${days} day${days === 1 ? "" : "s"}.` },
              ...s.reportLog,
            ].slice(0, 50),
          };
        }),

      setCampaignStatus: (id, status) =>
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id
              ? { ...c, status, statusHistory: [...c.statusHistory, { date: s.simDate, status }] }
              : c
          ),
        })),

      setAdSetStatus: (id, status) =>
        set((s) => ({
          adSets: s.adSets.map((a) =>
            a.id === id
              ? { ...a, status, statusHistory: [...a.statusHistory, { date: s.simDate, status }] }
              : a
          ),
        })),

      setAdStatus: (id, status) =>
        set((s) => ({
          ads: s.ads.map((a) =>
            a.id === id
              ? { ...a, status, statusHistory: [...a.statusHistory, { date: s.simDate, status }] }
              : a
          ),
        })),

      updateCampaign: (id, patch) =>
        set((s) => ({ campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      updateAdSet: (id, patch) =>
        set((s) => ({ adSets: s.adSets.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      updateAd: (id, patch) => set((s) => ({ ads: s.ads.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),

      deleteCampaign: (id) =>
        set((s) => {
          const adSetIds = s.adSets.filter((a) => a.campaignId === id).map((a) => a.id);
          return {
            campaigns: s.campaigns.filter((c) => c.id !== id),
            adSets: s.adSets.filter((a) => a.campaignId !== id),
            ads: s.ads.filter((a) => !adSetIds.includes(a.adSetId)),
          };
        }),
      deleteAdSet: (id) =>
        set((s) => ({
          adSets: s.adSets.filter((a) => a.id !== id),
          ads: s.ads.filter((a) => a.adSetId !== id),
          campaigns: s.campaigns.map((c) => ({ ...c, adSetIds: c.adSetIds.filter((x) => x !== id) })),
        })),
      deleteAd: (id) =>
        set((s) => ({
          ads: s.ads.filter((a) => a.id !== id),
          adSets: s.adSets.map((a) => ({ ...a, adIds: a.adIds.filter((x) => x !== id) })),
        })),

      duplicateCampaign: (id) =>
        set((s) => {
          const original = s.campaigns.find((c) => c.id === id);
          if (!original) return {};
          const newCampaign: Campaign = {
            ...original,
            id: uid("cmp"),
            name: `${original.name} - Copy`,
            statusHistory: [{ date: s.simDate, status: "PAUSED" }],
            status: "PAUSED",
            createdAt: s.simDate,
            adSetIds: [],
          };
          const newAdSets: AdSet[] = [];
          const newAds: Ad[] = [];
          for (const asId of original.adSetIds) {
            const as = s.adSets.find((a) => a.id === asId);
            if (!as) continue;
            const newAs: AdSet = {
              ...as,
              id: uid("ads"),
              campaignId: newCampaign.id,
              statusHistory: [{ date: s.simDate, status: "PAUSED" }],
              status: "PAUSED",
              createdAt: s.simDate,
              adIds: [],
            };
            newCampaign.adSetIds.push(newAs.id);
            for (const adId of as.adIds) {
              const ad = s.ads.find((a) => a.id === adId);
              if (!ad) continue;
              const newAd: Ad = {
                ...ad,
                id: uid("ad"),
                adSetId: newAs.id,
                statusHistory: [{ date: s.simDate, status: "PAUSED" }],
                status: "PAUSED",
                createdAt: s.simDate,
              };
              newAs.adIds.push(newAd.id);
              newAds.push(newAd);
            }
            newAdSets.push(newAs);
          }
          return {
            campaigns: [...s.campaigns, newCampaign],
            adSets: [...s.adSets, ...newAdSets],
            ads: [...s.ads, ...newAds],
          };
        }),

      createCampaignFlow: (draft) => {
        const simDate = get().simDate;
        const campaignId = uid("cmp");
        const adSetId = uid("ads");
        const adId = uid("ad");

        const campaign: Campaign = {
          id: campaignId,
          name: draft.campaignName,
          objective: draft.objective,
          buyingType: "AUCTION",
          status: "ACTIVE",
          statusHistory: [{ date: simDate, status: "ACTIVE" }],
          advantageBudget: draft.advantageBudget,
          budgetType: draft.budgetType,
          budget: draft.budget,
          specialAdCategories: draft.specialAdCategories,
          createdAt: simDate,
          endDate: null,
          adSetIds: [adSetId],
        };

        const adSet: AdSet = {
          id: adSetId,
          campaignId,
          name: draft.adSetName,
          status: "ACTIVE",
          statusHistory: [{ date: simDate, status: "ACTIVE" }],
          createdAt: simDate,
          endDate: draft.runContinuously ? null : draft.endDate,
          performanceGoal: draft.performanceGoal,
          conversionLocation: draft.conversionLocation,
          budgetType: draft.budgetType,
          budget: draft.advantageBudget ? draft.budget : draft.adSetBudget,
          startDate: draft.startDate,
          runContinuously: draft.runContinuously,
          bidStrategy: draft.bidStrategy,
          bidAmount: draft.bidStrategy === "LOWEST_COST" ? null : draft.bidAmount,
          advantageAudience: draft.advantageAudience,
          audience: {
            locations: draft.locations,
            ageMin: draft.ageMin,
            ageMax: draft.ageMax,
            genders: draft.genders,
            interests: draft.interests,
            excludedInterests: draft.excludedInterests,
            languages: draft.languages,
          },
          placementType: draft.placementType,
          platforms: draft.platforms,
          devices: draft.devices,
          placementTypes: draft.placementTypes,
          appStore: draft.objective === "APP_PROMOTION" ? draft.appStore : null,
          appName: draft.objective === "APP_PROMOTION" ? draft.appName : "",
          adIds: [adId],
        };

        const ad: Ad = {
          id: adId,
          adSetId,
          name: draft.adName,
          status: "ACTIVE",
          statusHistory: [{ date: simDate, status: "ACTIVE" }],
          createdAt: simDate,
          format: draft.format,
          pageName: draft.pageName,
          instagramAccount: draft.instagramAccount,
          creative: {
            primaryText: draft.primaryText,
            headline: draft.headline,
            description: draft.description,
            cta: draft.cta,
            destinationType: draft.destinationType,
            destinationUrl: draft.destinationUrl,
            displayLink: draft.displayLink,
            mediaColor: draft.mediaColor,
            mediaLabel: draft.mediaLabel,
          },
        };

        set((s) => ({
          campaigns: [...s.campaigns, campaign],
          adSets: [...s.adSets, adSet],
          ads: [...s.ads, ad],
          reportLog: [
            { id: uid("log"), date: simDate, message: `Published campaign "${campaign.name}".` },
            ...s.reportLog,
          ].slice(0, 50),
        }));

        return campaignId;
      },

      resetToSeed: () => set(buildInitialState()),

      log: (message) =>
        set((s) => ({
          reportLog: [{ id: uid("log"), date: s.simDate, message }, ...s.reportLog].slice(0, 50),
        })),
    }),
    {
      name: "meta-ads-simulator-store",
      version: 3,
      // v2 added scheduling, bid amounts, Advantage+ audience, and ad
      // identity/destination fields. v3 switched the starting account from
      // pre-seeded demo campaigns to a blank account. Older persisted saves
      // don't match either shape, so start fresh rather than risk crashing
      // or showing stale demo data.
      migrate: (persisted, version) =>
        (version < 3 ? buildInitialState() : persisted) as AdsState,
    }
  )
);
