import { Ad, AdSet, Campaign } from "./types";
import { statsForRange, costPerResult } from "./simulate";
import { addDays } from "./date";

function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAccountCSV(campaigns: Campaign[], adSets: AdSet[], ads: Ad[], simDate: string) {
  const start = addDays(simDate, -30);
  const ctx = { campaigns, adSets, ads };
  const rows: (string | number)[][] = [
    [
      "Campaign",
      "Objective",
      "Status",
      "Amount Spent",
      "Impressions",
      "Reach",
      "Clicks",
      "Results",
      "Cost Per Result",
      "Budget",
    ],
  ];
  for (const c of campaigns) {
    const { total } = statsForRange(ctx, "campaign", c.id, start, simDate);
    rows.push([
      c.name,
      c.objective,
      c.status,
      total.spend.toFixed(2),
      total.impressions,
      total.reach,
      total.clicks,
      total.results,
      costPerResult(total)?.toFixed(2) ?? "-",
      c.advantageBudget ? c.budget : "Using ad set budgets",
    ]);
  }
  downloadCSV(`ads-manager-report-${simDate}.csv`, rows);
}

export function exportTableCSV(
  level: "campaigns" | "adsets" | "ads",
  rows: { name: string; status: string; spend: number; impressions: number; clicks: number; results: number; costPerResult: number | null }[],
  simDate: string
) {
  const header = ["Name", "Status", "Amount Spent", "Impressions", "Clicks", "Results", "Cost Per Result"];
  const body = rows.map((r) => [
    r.name,
    r.status,
    r.spend.toFixed(2),
    r.impressions,
    r.clicks,
    r.results,
    r.costPerResult?.toFixed(2) ?? "-",
  ]);
  downloadCSV(`${level}-report-${simDate}.csv`, [header, ...body]);
}
