import { Ad, AdSet, Campaign, EntityLevel, OBJECTIVE_META } from "./types";
import {
  SimContext,
  costPerResult,
  cpcOf,
  cpmOf,
  ctrOf,
  deliveryStateFor,
  statsForRange,
  DeliveryState,
} from "./simulate";
import { formatDisplayDate } from "./date";

export interface RowData {
  id: string;
  level: EntityLevel;
  name: string;
  status: "ACTIVE" | "PAUSED";
  objective?: Campaign["objective"];
  delivery: { state: DeliveryState; label: string };
  bidStrategy: string;
  budgetLabel: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  results: number;
  resultLabel: string;
  frequency: number;
  cpm: number;
  cpc: number;
  ctr: number;
  costPerResult: number | null;
  attributionSetting: string;
  endsLabel: string;
  parentId?: string;
  campaignId: string;
}

const BID_LABELS: Record<AdSet["bidStrategy"], string> = {
  LOWEST_COST: "Highest volume",
  COST_CAP: "Cost per result goal",
  BID_CAP: "Bid cap",
};

function attributionFor(objective: Campaign["objective"]): string {
  switch (objective) {
    case "AWARENESS":
      return "1-day view";
    case "ENGAGEMENT":
    case "APP_PROMOTION":
      return "7-day click";
    default:
      return "7-day click or 1-day view";
  }
}

function deliveryLabel(state: DeliveryState): string {
  switch (state) {
    case "off":
      return "Off";
    case "learning":
      return "Learning";
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
    case "scheduled":
      return "Scheduled";
  }
}

export function buildCampaignRow(
  ctx: SimContext,
  campaign: Campaign,
  start: string,
  end: string,
  today: string
): RowData {
  const { total } = statsForRange(ctx, "campaign", campaign.id, start, end);
  const meta = OBJECTIVE_META[campaign.objective];
  const state = deliveryStateFor(campaign.status, campaign.createdAt, campaign.endDate, today);
  return {
    id: campaign.id,
    level: "campaigns",
    name: campaign.name,
    status: campaign.status,
    objective: campaign.objective,
    delivery: { state, label: deliveryLabel(state) },
    bidStrategy: "—",
    budgetLabel: campaign.advantageBudget
      ? `$${campaign.budget.toFixed(2)} ${campaign.budgetType === "DAILY" ? "Daily" : "Lifetime"}`
      : "Using ad set budget",
    spend: total.spend,
    impressions: total.impressions,
    reach: total.reach,
    clicks: total.clicks,
    results: total.results,
    resultLabel: meta.resultLabel,
    frequency: total.reach > 0 ? total.impressions / total.reach : 0,
    cpm: cpmOf(total),
    cpc: cpcOf(total),
    ctr: ctrOf(total),
    costPerResult: costPerResult(total),
    attributionSetting: attributionFor(campaign.objective),
    endsLabel: campaign.endDate ? formatDisplayDate(campaign.endDate) : "Ongoing",
    campaignId: campaign.id,
  };
}

export function buildAdSetRow(
  ctx: SimContext,
  adSet: AdSet,
  campaign: Campaign,
  start: string,
  end: string,
  today: string
): RowData {
  const { total } = statsForRange(ctx, "adset", adSet.id, start, end);
  const meta = OBJECTIVE_META[campaign.objective];
  let delivery: { state: DeliveryState; label: string };
  if (adSet.status === "ACTIVE" && campaign.status !== "ACTIVE") {
    // Pausing a campaign doesn't change its ad sets' own toggle — Meta
    // surfaces this as "Campaign off" so it's clear which level caused it.
    delivery = { state: "off", label: "Campaign off" };
  } else {
    const state = deliveryStateFor(adSet.status, adSet.createdAt, adSet.endDate, today);
    delivery = { state, label: deliveryLabel(state) };
  }
  return {
    id: adSet.id,
    level: "adsets",
    name: adSet.name,
    status: adSet.status,
    objective: campaign.objective,
    delivery,
    bidStrategy: BID_LABELS[adSet.bidStrategy],
    budgetLabel: campaign.advantageBudget
      ? "Using campaign budget"
      : `$${adSet.budget.toFixed(2)} ${adSet.budgetType === "DAILY" ? "Daily" : "Lifetime"}`,
    spend: total.spend,
    impressions: total.impressions,
    reach: total.reach,
    clicks: total.clicks,
    results: total.results,
    resultLabel: meta.resultLabel,
    frequency: total.reach > 0 ? total.impressions / total.reach : 0,
    cpm: cpmOf(total),
    cpc: cpcOf(total),
    ctr: ctrOf(total),
    costPerResult: costPerResult(total),
    attributionSetting: attributionFor(campaign.objective),
    endsLabel: adSet.endDate ? formatDisplayDate(adSet.endDate) : "Ongoing",
    parentId: campaign.id,
    campaignId: campaign.id,
  };
}

export function buildAdRow(
  ctx: SimContext,
  ad: Ad,
  adSet: AdSet,
  campaign: Campaign,
  start: string,
  end: string,
  today: string
): RowData {
  const { total } = statsForRange(ctx, "ad", ad.id, start, end);
  const meta = OBJECTIVE_META[campaign.objective];
  let delivery: { state: DeliveryState; label: string };
  if (ad.status === "ACTIVE" && adSet.status !== "ACTIVE") {
    delivery = { state: "off", label: "Ad set off" };
  } else if (ad.status === "ACTIVE" && campaign.status !== "ACTIVE") {
    delivery = { state: "off", label: "Campaign off" };
  } else {
    const state = deliveryStateFor(ad.status, ad.createdAt, null, today);
    delivery = { state, label: deliveryLabel(state) };
  }
  return {
    id: ad.id,
    level: "ads",
    name: ad.name,
    status: ad.status,
    objective: campaign.objective,
    delivery,
    bidStrategy: BID_LABELS[adSet.bidStrategy],
    budgetLabel: "—",
    spend: total.spend,
    impressions: total.impressions,
    reach: total.reach,
    clicks: total.clicks,
    results: total.results,
    resultLabel: meta.resultLabel,
    frequency: total.reach > 0 ? total.impressions / total.reach : 0,
    cpm: cpmOf(total),
    cpc: cpcOf(total),
    ctr: ctrOf(total),
    costPerResult: costPerResult(total),
    attributionSetting: attributionFor(campaign.objective),
    endsLabel: "Ongoing",
    parentId: adSet.id,
    campaignId: campaign.id,
  };
}

export function buildRows(
  ctx: SimContext,
  level: EntityLevel,
  start: string,
  end: string,
  today: string
): RowData[] {
  if (level === "campaigns") {
    return ctx.campaigns.map((c) => buildCampaignRow(ctx, c, start, end, today));
  }
  if (level === "adsets") {
    return ctx.adSets.map((as) => {
      const campaign = ctx.campaigns.find((c) => c.id === as.campaignId)!;
      return buildAdSetRow(ctx, as, campaign, start, end, today);
    });
  }
  return ctx.ads.map((ad) => {
    const adSet = ctx.adSets.find((as) => as.id === ad.adSetId)!;
    const campaign = ctx.campaigns.find((c) => c.id === adSet.campaignId)!;
    return buildAdRow(ctx, ad, adSet, campaign, start, end, today);
  });
}

export const DELIVERY_COLORS: Record<DeliveryState, string> = {
  off: "#8a8d91",
  learning: "#8a3ffc",
  active: "#31a24c",
  inactive: "#f0b429",
  scheduled: "#1877f2",
};
