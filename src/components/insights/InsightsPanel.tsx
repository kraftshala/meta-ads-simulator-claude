"use client";

import { useMemo, useState } from "react";
import { X, Folder, LayoutGrid, FileText, BarChart2, Wallet, History, Download } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAdsStore } from "@/lib/store";
import { SimContext, statsForRange, costPerResult, ctrOf } from "@/lib/simulate";
import { EntityLevel, OBJECTIVE_META } from "@/lib/types";
import { DateRangePicker, defaultDateRangeLabel, resolveDateRange } from "../DateRangePicker";
import { formatCurrency, formatCostPerResult, formatNumber, formatPercent } from "@/lib/format";
import { formatShortDate } from "@/lib/date";
import { exportTableCSV } from "@/lib/csv";

type Tab = "performance" | "budget" | "actions";

export function InsightsPanel({
  level,
  id,
  onClose,
}: {
  level: EntityLevel;
  id: string;
  onClose: () => void;
}) {
  const campaigns = useAdsStore((s) => s.campaigns);
  const adSets = useAdsStore((s) => s.adSets);
  const ads = useAdsStore((s) => s.ads);
  const simDate = useAdsStore((s) => s.simDate);
  const reportLog = useAdsStore((s) => s.reportLog);
  const ctx: SimContext = useMemo(() => ({ campaigns, adSets, ads }), [campaigns, adSets, ads]);

  const [focus, setFocus] = useState<{ level: EntityLevel; id: string }>({ level, id });
  const [tab, setTab] = useState<Tab>("performance");
  const [dateRangeLabel, setDateRangeLabel] = useState<string>(defaultDateRangeLabel());
  const dateRange = useMemo(() => resolveDateRange(simDate, dateRangeLabel), [simDate, dateRangeLabel]);
  const [metric, setMetric] = useState<"results" | "impressions" | "reach" | "clicks" | "spend">("results");

  const campaign =
    focus.level === "campaigns"
      ? campaigns.find((c) => c.id === focus.id)
      : focus.level === "adsets"
        ? campaigns.find((c) => c.id === adSets.find((a) => a.id === focus.id)?.campaignId)
        : campaigns.find(
            (c) => c.id === adSets.find((a) => a.id === ads.find((ad) => ad.id === focus.id)?.adSetId)?.campaignId
          );

  const levelKey = focus.level === "campaigns" ? "campaign" : focus.level === "adsets" ? "adset" : "ad";
  const { daily, total } = statsForRange(ctx, levelKey, focus.id, dateRange.start, dateRange.end);
  const meta = campaign ? OBJECTIVE_META[campaign.objective] : OBJECTIVE_META.TRAFFIC;

  const focusedName =
    focus.level === "campaigns"
      ? campaigns.find((c) => c.id === focus.id)?.name
      : focus.level === "adsets"
        ? adSets.find((a) => a.id === focus.id)?.name
        : ads.find((a) => a.id === focus.id)?.name;

  const rootCampaign = campaigns.find((c) => c.id === id) ?? campaign;

  return (
    <div className="fixed inset-0 z-40 flex bg-white">
      <button onClick={onClose} className="absolute right-4 top-3 z-10 rounded-full p-2 hover:bg-gray-100">
        <X size={20} />
      </button>

      {/* Tree nav */}
      <div className="w-72 shrink-0 overflow-y-auto border-r border-[var(--meta-border)] bg-[#fafbfc] p-3">
        {rootCampaign && (
          <TreeCampaign
            campaign={rootCampaign}
            adSets={adSets.filter((a) => a.campaignId === rootCampaign.id)}
            ads={ads}
            focus={focus}
            setFocus={setFocus}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--meta-border)] px-5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-medium text-[var(--meta-grey)]">
            <Folder size={14} />
            <span className="text-[#1c1e21]">{focusedName}</span>
          </div>
        </div>

        <div className="flex items-center gap-6 border-b border-[var(--meta-border)] px-5">
          <TabButton icon={BarChart2} label="Performance" active={tab === "performance"} onClick={() => setTab("performance")} />
          <TabButton icon={Wallet} label="Budget" active={tab === "budget"} onClick={() => setTab("budget")} />
          <TabButton icon={History} label="Actions" active={tab === "actions"} onClick={() => setTab("actions")} />
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex items-center justify-between">
            <DateRangePicker simDate={simDate} label={dateRangeLabel} onChange={setDateRangeLabel} />
            <button
              onClick={() =>
                exportTableCSV(
                  "campaigns",
                  [
                    {
                      name: focusedName ?? "",
                      status: "",
                      spend: total.spend,
                      impressions: total.impressions,
                      clicks: total.clicks,
                      results: total.results,
                      costPerResult: costPerResult(total),
                    },
                  ],
                  simDate
                )
              }
              className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium hover:bg-gray-50"
            >
              <Download size={14} />
              Export
            </button>
          </div>

          {tab === "performance" && (
            <div>
              <div className="mb-4 grid grid-cols-3 gap-4">
                <KpiCard label={meta.resultLabel} value={formatNumber(total.results)} />
                <KpiCard label={`Cost per ${meta.resultLabel}`} value={formatCostPerResult(costPerResult(total))} />
                <KpiCard label="Amount spent" value={formatCurrency(total.spend)} />
              </div>
              <div className="mb-3 flex gap-1.5">
                {(["results", "impressions", "reach", "clicks", "spend"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                      metric === m ? "bg-[#e7f3ff] text-[var(--meta-blue)]" : "bg-gray-100 text-[var(--meta-grey)]"
                    }`}
                  >
                    {m === "spend" ? "Amount spent" : m[0].toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
              <div className="h-72 rounded-lg border border-[var(--meta-border)] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={daily.map((d) => ({ ...d, label: formatShortDate(d.date) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="label" fontSize={11} stroke="#65676b" />
                    <YAxis fontSize={11} stroke="#65676b" />
                    <Tooltip />
                    <Line type="monotone" dataKey={metric} stroke="#1877f2" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 text-[13px]">
                <StatRow label="Impressions" value={formatNumber(total.impressions)} />
                <StatRow label="Reach" value={formatNumber(total.reach)} />
                <StatRow label="Link clicks" value={formatNumber(total.clicks)} />
                <StatRow label="CTR" value={formatPercent(ctrOf(total))} />
              </div>
            </div>
          )}

          {tab === "budget" && (
            <div>
              <div className="mb-4 grid grid-cols-3 gap-4">
                <KpiCard label="Amount spent" value={formatCurrency(total.spend)} />
                <KpiCard label={meta.resultLabel} value={formatNumber(total.results)} />
                <KpiCard label={`Cost per ${meta.resultLabel}`} value={formatCostPerResult(costPerResult(total))} />
              </div>
              <div className="h-64 rounded-lg border border-[var(--meta-border)] p-3">
                <div className="mb-2 text-[13px] font-semibold">Daily spend</div>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={daily.map((d) => ({ ...d, label: formatShortDate(d.date) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="label" fontSize={11} stroke="#65676b" />
                    <YAxis fontSize={11} stroke="#65676b" />
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                    <Area type="monotone" dataKey="spend" stroke="#31a24c" fill="#31a24c33" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {tab === "actions" && (
            <div>
              <div className="mb-2 text-[13px] font-semibold">Activity history</div>
              <div className="space-y-2">
                {reportLog.length === 0 && (
                  <div className="text-[13px] text-[var(--meta-grey)]">No activity recorded yet.</div>
                )}
                {reportLog.map((l) => (
                  <div key={l.id} className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px]">
                    <span>{l.message}</span>
                    <span className="text-[var(--meta-grey)]">{formatShortDate(l.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof BarChart2;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 py-3 text-[14px] font-medium ${
        active ? "border-[var(--meta-blue)] text-[var(--meta-blue)]" : "border-transparent text-[var(--meta-grey)]"
      }`}
    >
      <Icon size={15} />
      {label}
    </button>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--meta-border)] p-3">
      <div className="text-[12px] text-[var(--meta-grey)]">{label}</div>
      <div className="text-[20px] font-semibold">{value}</div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
      <span className="text-[var(--meta-grey)]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function TreeCampaign({
  campaign,
  adSets,
  ads,
  focus,
  setFocus,
}: {
  campaign: { id: string; name: string };
  adSets: { id: string; name: string; adIds: string[] }[];
  ads: { id: string; name: string; adSetId: string }[];
  focus: { level: EntityLevel; id: string };
  setFocus: (f: { level: EntityLevel; id: string }) => void;
}) {
  return (
    <div className="text-[13px]">
      <button
        onClick={() => setFocus({ level: "campaigns", id: campaign.id })}
        className={`mb-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${
          focus.id === campaign.id ? "bg-[#e7f3ff] text-[var(--meta-blue)] font-medium" : "hover:bg-gray-100"
        }`}
      >
        <Folder size={14} />
        <span className="truncate">{campaign.name}</span>
      </button>
      {adSets.map((as) => (
        <div key={as.id} className="ml-3">
          <button
            onClick={() => setFocus({ level: "adsets", id: as.id })}
            className={`mb-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${
              focus.id === as.id ? "bg-[#e7f3ff] text-[var(--meta-blue)] font-medium" : "hover:bg-gray-100"
            }`}
          >
            <LayoutGrid size={13} />
            <span className="truncate">{as.name}</span>
          </button>
          {ads
            .filter((ad) => ad.adSetId === as.id)
            .map((ad) => (
              <button
                key={ad.id}
                onClick={() => setFocus({ level: "ads", id: ad.id })}
                className={`mb-1 ml-3 flex w-[calc(100%-0.75rem)] items-center gap-2 rounded-md px-2 py-1.5 text-left ${
                  focus.id === ad.id ? "bg-[#e7f3ff] text-[var(--meta-blue)] font-medium" : "hover:bg-gray-100"
                }`}
              >
                <FileText size={13} />
                <span className="truncate">{ad.name}</span>
              </button>
            ))}
        </div>
      ))}
    </div>
  );
}
