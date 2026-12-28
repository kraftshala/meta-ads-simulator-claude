import { EntityLevel } from "./types";
import { SimContext, resolveAdsFor, statsForRange, costPerResult } from "./simulate";
import { rangeFor } from "./rng";

export type BreakdownKey = "none" | "age" | "gender" | "platform" | "device";

export const BREAKDOWN_LABELS: Record<BreakdownKey, string> = {
  none: "No breakdown",
  age: "Age",
  gender: "Gender",
  platform: "Platform",
  device: "Device",
};

const AGE_BUCKETS: [string, number, number][] = [
  ["18-24", 18, 24],
  ["25-34", 25, 34],
  ["35-44", 35, 44],
  ["45-54", 45, 54],
  ["55-64", 55, 64],
  ["65+", 65, 100],
];

export interface BreakdownRow {
  bucket: string;
  spend: number;
  impressions: number;
  clicks: number;
  results: number;
  costPerResult: number | null;
}

export function computeBreakdown(
  ctx: SimContext,
  level: EntityLevel,
  id: string,
  start: string,
  end: string,
  key: BreakdownKey
): BreakdownRow[] {
  const levelKey = level === "campaigns" ? "campaign" : level === "adsets" ? "adset" : "ad";
  const ads = resolveAdsFor(ctx, levelKey, id);
  const buckets = new Map<string, { spend: number; impressions: number; clicks: number; results: number }>();

  for (const ad of ads) {
    const adSet = ctx.adSets.find((as) => as.id === ad.adSetId);
    if (!adSet) continue;
    const { total } = statsForRange(ctx, "ad", ad.id, start, end);

    let weighted: { bucket: string; weight: number }[] = [];
    if (key === "age") {
      const eligible = AGE_BUCKETS.filter(
        ([, lo, hi]) => hi >= adSet.audience.ageMin && lo <= adSet.audience.ageMax
      );
      const raw = eligible.map(([label]) => ({
        bucket: label,
        weight: rangeFor(0.4, 1.6, ad.id, "age", label),
      }));
      weighted = raw.length ? raw : [{ bucket: "25-34", weight: 1 }];
    } else if (key === "gender") {
      if (adSet.audience.genders === "MEN") weighted = [{ bucket: "Male", weight: 1 }];
      else if (adSet.audience.genders === "WOMEN") weighted = [{ bucket: "Female", weight: 1 }];
      else
        weighted = [
          { bucket: "Female", weight: rangeFor(0.4, 0.6, ad.id, "gender-f") },
          { bucket: "Male", weight: rangeFor(0.4, 0.6, ad.id, "gender-m") },
        ];
    } else if (key === "platform") {
      const p = adSet.platforms;
      const active: string[] = [];
      if (p.facebook) active.push("Facebook");
      if (p.instagram) active.push("Instagram");
      if (p.messenger) active.push("Messenger");
      if (p.audienceNetwork) active.push("Audience Network");
      weighted = (active.length ? active : ["Facebook"]).map((bucket) => ({
        bucket,
        weight: rangeFor(0.3, 1.5, ad.id, "platform", bucket),
      }));
    } else if (key === "device") {
      weighted = [
        { bucket: "Mobile", weight: rangeFor(2.2, 3.2, ad.id, "device-mobile") },
        { bucket: "Desktop", weight: rangeFor(0.6, 1.2, ad.id, "device-desktop") },
        { bucket: "Tablet", weight: rangeFor(0.15, 0.4, ad.id, "device-tablet") },
      ];
    } else {
      weighted = [{ bucket: "All", weight: 1 }];
    }

    const totalWeight = weighted.reduce((s, w) => s + w.weight, 0) || 1;
    for (const w of weighted) {
      const frac = w.weight / totalWeight;
      const existing = buckets.get(w.bucket) ?? { spend: 0, impressions: 0, clicks: 0, results: 0 };
      buckets.set(w.bucket, {
        spend: existing.spend + total.spend * frac,
        impressions: existing.impressions + total.impressions * frac,
        clicks: existing.clicks + total.clicks * frac,
        results: existing.results + total.results * frac,
      });
    }
  }

  return Array.from(buckets.entries())
    .map(([bucket, v]) => ({
      bucket,
      spend: v.spend,
      impressions: Math.round(v.impressions),
      clicks: Math.round(v.clicks),
      results: Math.round(v.results),
      costPerResult: costPerResult({ ...v, reach: 0 }),
    }))
    .sort((a, b) => b.spend - a.spend);
}
