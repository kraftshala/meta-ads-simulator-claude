export type ColumnKey =
  | "delivery"
  | "bidStrategy"
  | "budget"
  | "attributionSetting"
  | "results"
  | "reach"
  | "impressions"
  | "frequency"
  | "cpm"
  | "cpc"
  | "ctr"
  | "costPerResult"
  | "amountSpent"
  | "ends";

export const COLUMN_LABELS: Record<ColumnKey, string> = {
  delivery: "Delivery",
  bidStrategy: "Bid Strategy",
  budget: "Budget",
  attributionSetting: "Attribution Setting",
  results: "Results",
  reach: "Reach",
  impressions: "Impressions",
  frequency: "Frequency",
  cpm: "CPM (Cost per 1,000 Impressions)",
  cpc: "CPC (Cost per Link Click)",
  ctr: "CTR (Link Click-Through Rate)",
  costPerResult: "Cost per Result",
  amountSpent: "Amount Spent",
  ends: "Ends",
};

export const ALL_COLUMNS: ColumnKey[] = [
  "delivery",
  "bidStrategy",
  "attributionSetting",
  "results",
  "reach",
  "impressions",
  "frequency",
  "cpm",
  "cpc",
  "ctr",
  "costPerResult",
  "budget",
  "amountSpent",
  "ends",
];

export const DEFAULT_COLUMNS: ColumnKey[] = [
  "delivery",
  "results",
  "costPerResult",
  "budget",
  "amountSpent",
  "attributionSetting",
  "ends",
];

export const PERFORMANCE_PRESET: ColumnKey[] = [
  "delivery",
  "results",
  "reach",
  "impressions",
  "costPerResult",
  "amountSpent",
  "ends",
];

export const ENGAGEMENT_PRESET: ColumnKey[] = [
  "delivery",
  "results",
  "frequency",
  "cpm",
  "ctr",
  "costPerResult",
  "amountSpent",
];

export const DELIVERY_PRESET: ColumnKey[] = ["delivery", "bidStrategy", "budget", "attributionSetting", "ends"];
