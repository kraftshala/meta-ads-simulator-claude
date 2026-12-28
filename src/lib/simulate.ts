import { addDays, dateRange, diffDays } from "./date";
import { rangeFor } from "./rng";
import {
  Ad,
  AdSet,
  AggregateStats,
  Campaign,
  DailyStats,
  EntityStatus,
  OBJECTIVE_META,
  StatusEvent,
} from "./types";

export interface SimContext {
  campaigns: Campaign[];
  adSets: AdSet[];
  ads: Ad[];
}

function statusOn(history: StatusEvent[], createdAt: string, date: string): EntityStatus {
  if (date < createdAt) return "PAUSED";
  let current: EntityStatus = "PAUSED";
  for (const ev of history) {
    if (ev.date <= date) current = ev.status;
    else break;
  }
  return current;
}

function withinSchedule(createdAt: string, endDate: string | null, date: string): boolean {
  if (date < createdAt) return false;
  if (endDate && date > endDate) return false;
  return true;
}

export function isAdActiveOn(ad: Ad, adSet: AdSet, campaign: Campaign, date: string): boolean {
  if (!withinSchedule(ad.createdAt, null, date)) return false;
  if (!withinSchedule(adSet.createdAt, adSet.endDate, date)) return false;
  if (!withinSchedule(campaign.createdAt, campaign.endDate, date)) return false;
  if (statusOn(campaign.statusHistory, campaign.createdAt, date) !== "ACTIVE") return false;
  if (statusOn(adSet.statusHistory, adSet.createdAt, date) !== "ACTIVE") return false;
  if (statusOn(ad.statusHistory, ad.createdAt, date) !== "ACTIVE") return false;
  return true;
}

function weight(id: string): number {
  return rangeFor(0.5, 1.5, id, "weight");
}

function scheduleDaySpan(createdAt: string, endDate: string | null): number {
  if (!endDate) return 30; // assume a 30-day planning horizon for lifetime pacing
  return Math.max(1, diffDays(createdAt, endDate) + 1);
}

/** Daily budget pool (in currency units) available to a campaign's children. */
function campaignBudgetPool(campaign: Campaign): number {
  if (!campaign.advantageBudget) return 0;
  if (campaign.budgetType === "DAILY") return campaign.budget;
  return campaign.budget / scheduleDaySpan(campaign.createdAt, campaign.endDate);
}

function adSetOwnBudget(adSet: AdSet): number {
  if (adSet.budgetType === "DAILY") return adSet.budget;
  return adSet.budget / scheduleDaySpan(adSet.createdAt, adSet.endDate);
}

/** Resolves how much budget an ad set has to spend on a given day. */
function adSetDailyBudget(adSet: AdSet, campaign: Campaign, siblingAdSets: AdSet[], date: string): number {
  if (statusOn(adSet.statusHistory, adSet.createdAt, date) !== "ACTIVE") return 0;
  if (!withinSchedule(adSet.createdAt, adSet.endDate, date)) return 0;
  if (statusOn(campaign.statusHistory, campaign.createdAt, date) !== "ACTIVE") return 0;

  if (campaign.advantageBudget) {
    const pool = campaignBudgetPool(campaign);
    const activeSiblings = siblingAdSets.filter(
      (as) =>
        statusOn(as.statusHistory, as.createdAt, date) === "ACTIVE" &&
        withinSchedule(as.createdAt, as.endDate, date)
    );
    const totalWeight = activeSiblings.reduce((sum, as) => sum + weight(as.id), 0) || 1;
    return pool * (weight(adSet.id) / totalWeight);
  }
  return adSetOwnBudget(adSet);
}

function adDailyBudget(ad: Ad, adSet: AdSet, campaign: Campaign, siblingAds: Ad[], adSetBudget: number, date: string): number {
  if (statusOn(ad.statusHistory, ad.createdAt, date) !== "ACTIVE") return 0;
  if (!withinSchedule(ad.createdAt, null, date)) return 0;
  const activeSiblings = siblingAds.filter(
    (a) => statusOn(a.statusHistory, a.createdAt, date) === "ACTIVE" && withinSchedule(a.createdAt, null, date)
  );
  const totalWeight = activeSiblings.reduce((sum, a) => sum + weight(a.id), 0) || 1;
  return adSetBudget * (weight(ad.id) / totalWeight);
}

const EMPTY_STATS: DailyStats = {
  date: "",
  impressions: 0,
  reach: 0,
  clicks: 0,
  spend: 0,
  results: 0,
  frequency: 0,
};

/** Core per-ad, per-day performance simulation. Deterministic given inputs. */
export function adDailyStats(ad: Ad, adSet: AdSet, campaign: Campaign, budget: number, date: string): DailyStats {
  if (budget <= 0.01 || !isAdActiveOn(ad, adSet, campaign, date)) {
    return { ...EMPTY_STATS, date };
  }

  const meta = OBJECTIVE_META[campaign.objective];
  const daysLive = Math.max(0, diffDays(ad.createdAt, date));
  // Learning phase: first few days cost more per outcome and deliver less efficiently.
  const learningMultiplier = daysLive < 3 ? 1.5 - daysLive * 0.15 : 1;

  // Daily pacing noise around the budget (Meta commonly over/under-delivers daily).
  const pace = rangeFor(0.65, 1.15, ad.id, date, "pace");
  const spend = Math.round(budget * pace * 100) / 100;

  const qualityMult = rangeFor(0.75, 1.25, ad.id, "quality");
  const cpm = rangeFor(meta.cpmRange[0], meta.cpmRange[1], ad.id, date, "cpm") * qualityMult * learningMultiplier;
  const impressions = Math.max(0, Math.round((spend / cpm) * 1000));

  // Frequency creeps up slightly the longer the ad has been live (fatigue).
  const frequency = Math.min(3.5, 1 + daysLive * 0.02 + rangeFor(0, 0.15, ad.id, date, "freq"));
  const reach = Math.max(1, Math.round(impressions / frequency));

  const ctr = rangeFor(meta.ctrRange[0], meta.ctrRange[1], ad.id, date, "ctr") * qualityMult;
  const clicks = Math.round(impressions * ctr);

  let results: number;
  if (campaign.objective === "AWARENESS") {
    results = reach;
  } else if (campaign.objective === "ENGAGEMENT") {
    results = Math.round(clicks * rangeFor(0.9, 1.15, ad.id, date, "eng"));
  } else {
    const convRate =
      rangeFor(meta.conversionRateRange[0], meta.conversionRateRange[1], ad.id, date, "conv") /
      learningMultiplier;
    results = Math.max(0, Math.round(clicks * convRate));
  }

  return { date, impressions, reach, clicks, spend, results, frequency };
}

function sumStats(list: DailyStats[]): AggregateStats {
  return list.reduce(
    (acc, s) => ({
      impressions: acc.impressions + s.impressions,
      reach: acc.reach + s.reach,
      clicks: acc.clicks + s.clicks,
      spend: acc.spend + s.spend,
      results: acc.results + s.results,
    }),
    { impressions: 0, reach: 0, clicks: 0, spend: 0, results: 0 }
  );
}

/** Returns the ads that roll up under the given entity. */
export function resolveAdsFor(ctx: SimContext, level: "campaign" | "adset" | "ad", id: string): Ad[] {
  if (level === "ad") {
    const ad = ctx.ads.find((a) => a.id === id);
    return ad ? [ad] : [];
  }
  if (level === "adset") {
    return ctx.ads.filter((a) => a.adSetId === id);
  }
  const adSetIds = new Set(ctx.adSets.filter((as) => as.campaignId === id).map((as) => as.id));
  return ctx.ads.filter((a) => adSetIds.has(a.adSetId));
}

/** Aggregates performance for one ad across a date range (inclusive), with daily series. */
export function adStatsForRange(ctx: SimContext, ad: Ad, start: string, end: string): DailyStats[] {
  const adSet = ctx.adSets.find((as) => as.id === ad.adSetId);
  const campaign = adSet ? ctx.campaigns.find((c) => c.id === adSet.campaignId) : undefined;
  if (!adSet || !campaign) return dateRange(start, end).map((d) => ({ ...EMPTY_STATS, date: d }));

  const siblingAds = ctx.ads.filter((a) => a.adSetId === adSet.id);
  const siblingAdSets = ctx.adSets.filter((as) => as.campaignId === campaign.id);

  return dateRange(start, end).map((date) => {
    const adSetBudget = adSetDailyBudget(adSet, campaign, siblingAdSets, date);
    const budget = adDailyBudget(ad, adSet, campaign, siblingAds, adSetBudget, date);
    return adDailyStats(ad, adSet, campaign, budget, date);
  });
}

/** Aggregates performance for any entity level across a date range, with a daily series. */
export function statsForRange(
  ctx: SimContext,
  level: "campaign" | "adset" | "ad",
  id: string,
  start: string,
  end: string
): { daily: DailyStats[]; total: AggregateStats } {
  const ads = resolveAdsFor(ctx, level, id);
  const days = dateRange(start, end);
  const perAdDaily = ads.map((ad) => adStatsForRange(ctx, ad, start, end));

  const daily: DailyStats[] = days.map((date, i) => {
    const row = perAdDaily.map((series) => series[i]);
    const agg = sumStats(row);
    const frequency =
      agg.reach > 0 ? Math.round((agg.impressions / agg.reach) * 100) / 100 : 0;
    return { date, ...agg, frequency };
  });

  const total = sumStats(daily);
  return { daily, total };
}

export function costPerResult(total: AggregateStats): number | null {
  if (total.results <= 0) return null;
  return total.spend / total.results;
}

export function ctrOf(total: AggregateStats): number {
  return total.impressions > 0 ? total.clicks / total.impressions : 0;
}

export function cpmOf(total: AggregateStats): number {
  return total.impressions > 0 ? (total.spend / total.impressions) * 1000 : 0;
}

export function cpcOf(total: AggregateStats): number {
  return total.clicks > 0 ? total.spend / total.clicks : 0;
}

export type DeliveryState = "off" | "learning" | "active" | "inactive" | "scheduled";

export function deliveryStateFor(
  status: EntityStatus,
  createdAt: string,
  endDate: string | null,
  today: string
): DeliveryState {
  if (status !== "ACTIVE") return "off";
  if (today < createdAt) return "scheduled";
  if (endDate && today > endDate) return "inactive";
  const daysLive = diffDays(createdAt, today);
  if (daysLive < 3) return "learning";
  return "active";
}

export { statusOn, weight, adSetDailyBudget, adDailyBudget, campaignBudgetPool };
export function nextDate(date: string, days = 1): string {
  return addDays(date, days);
}
