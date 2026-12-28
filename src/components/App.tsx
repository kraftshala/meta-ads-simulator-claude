"use client";

import { useMemo, useState } from "react";
import { LeftRail } from "./LeftRail";
import { TopBar } from "./TopBar";
import { SimulatorBar } from "./SimulatorBar";
import { SubNav } from "./manager/SubNav";
import { LevelTabsRow, ActionToolbarRow, StatusFilter } from "./manager/Toolbar";
import { DataTable } from "./manager/DataTable";
import { EmptyState } from "./manager/EmptyState";
import { CreateCampaignModal } from "./create/CreateCampaignModal";
import { InsightsPanel } from "./insights/InsightsPanel";
import { EditDrawer } from "./edit/EditDrawer";
import { useAdsStore } from "@/lib/store";
import { EntityLevel } from "@/lib/types";
import { buildRows, RowData } from "@/lib/rows";
import { SimContext } from "@/lib/simulate";
import { ColumnKey, DEFAULT_COLUMNS } from "@/lib/columns";
import { BreakdownKey } from "@/lib/breakdown";
import { defaultDateRangeLabel, resolveDateRange } from "./DateRangePicker";
import { exportTableCSV } from "@/lib/csv";

export function App() {
  const simDate = useAdsStore((s) => s.simDate);
  const campaigns = useAdsStore((s) => s.campaigns);
  const adSets = useAdsStore((s) => s.adSets);
  const ads = useAdsStore((s) => s.ads);
  const setCampaignStatus = useAdsStore((s) => s.setCampaignStatus);
  const setAdSetStatus = useAdsStore((s) => s.setAdSetStatus);
  const setAdStatus = useAdsStore((s) => s.setAdStatus);
  const deleteCampaign = useAdsStore((s) => s.deleteCampaign);
  const deleteAdSet = useAdsStore((s) => s.deleteAdSet);
  const deleteAd = useAdsStore((s) => s.deleteAd);
  const duplicateCampaign = useAdsStore((s) => s.duplicateCampaign);
  const log = useAdsStore((s) => s.log);

  const ctx: SimContext = useMemo(() => ({ campaigns, adSets, ads }), [campaigns, adSets, ads]);

  const [level, setLevel] = useState<EntityLevel>("campaigns");
  const [searchText, setSearchText] = useState("");
  const [activeView, setActiveView] = useState("All ads");
  const [dateRangeLabel, setDateRangeLabel] = useState<string>(defaultDateRangeLabel());
  const dateRange = useMemo(() => resolveDateRange(simDate, dateRangeLabel), [simDate, dateRangeLabel]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [columns, setColumns] = useState<ColumnKey[]>(DEFAULT_COLUMNS);
  const [breakdown, setBreakdown] = useState<BreakdownKey>("none");

  const [createOpen, setCreateOpen] = useState(false);
  const [insightsTarget, setInsightsTarget] = useState<{ level: EntityLevel; id: string } | null>(null);
  const [editTarget, setEditTarget] = useState<{ level: EntityLevel; id: string } | null>(null);
  // Set when drilling into a campaign's ad sets or an ad set's ads by
  // clicking its name — scopes the table to just that parent's children,
  // the way Ads Manager's "Ad sets for 1 campaign" selection filter does.
  const [drillFilter, setDrillFilter] = useState<{ parentLevel: EntityLevel; parentId: string; parentName: string } | null>(
    null
  );

  function changeLevel(l: EntityLevel) {
    setLevel(l);
    setSelected(new Set());
    setDrillFilter(null);
  }

  const allRows = useMemo(
    () => buildRows(ctx, level, dateRange.start, dateRange.end, simDate),
    [ctx, level, dateRange.start, dateRange.end, simDate]
  );

  const rows = useMemo(() => {
    let r = allRows;
    if (drillFilter) {
      if (drillFilter.parentLevel === "campaigns" && level === "adsets") {
        r = r.filter((row) => row.campaignId === drillFilter.parentId);
      } else if (drillFilter.parentLevel === "adsets" && level === "ads") {
        r = r.filter((row) => row.parentId === drillFilter.parentId);
      }
    }
    if (statusFilter !== "ALL") r = r.filter((row) => row.status === statusFilter);
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      r = r.filter((row) => row.name.toLowerCase().includes(q));
    }
    return r;
  }, [allRows, drillFilter, level, statusFilter, searchText]);

  const counts: Record<EntityLevel, number> = {
    campaigns: campaigns.length,
    adsets: adSets.length,
    ads: ads.length,
  };

  function handleToggleStatus(row: RowData) {
    const next = row.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    if (row.level === "campaigns") setCampaignStatus(row.id, next);
    if (row.level === "adsets") setAdSetStatus(row.id, next);
    if (row.level === "ads") setAdStatus(row.id, next);
    log(`${next === "ACTIVE" ? "Turned on" : "Turned off"} "${row.name}".`);
  }

  function handleDeleteSelected() {
    for (const id of selected) {
      if (level === "campaigns") deleteCampaign(id);
      if (level === "adsets") deleteAdSet(id);
      if (level === "ads") deleteAd(id);
    }
    log(`Deleted ${selected.size} ${level}.`);
    setSelected(new Set());
  }

  function handleDuplicateSelected() {
    if (level !== "campaigns") return;
    for (const id of selected) duplicateCampaign(id);
    setSelected(new Set());
  }

  function handleEditSelected() {
    const id = Array.from(selected)[0];
    if (id) setEditTarget({ level, id });
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--background)]">
      <SimulatorBar />
      <div className="flex min-h-0 flex-1">
        <LeftRail />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <SubNav
            searchText={searchText}
            onSearchChange={setSearchText}
            activeView={activeView}
            onViewChange={setActiveView}
          />
          <LevelTabsRow
            level={level}
            setLevel={changeLevel}
            counts={counts}
            dateRangeLabel={dateRangeLabel}
            setDateRangeLabel={setDateRangeLabel}
            simDate={simDate}
          />
          {drillFilter && (
            <div className="flex items-center gap-2 border-b border-[var(--meta-border)] bg-[#e7f3ff] px-4 py-1.5 text-[12px] text-[#1c1e21]">
              <span>
                Showing {level === "adsets" ? "ad sets" : "ads"} for{" "}
                <strong>{drillFilter.parentName}</strong>
              </span>
              <button
                onClick={() => setDrillFilter(null)}
                className="font-medium text-[var(--meta-blue)] hover:underline"
              >
                Clear ✕
              </button>
            </div>
          )}
          <ActionToolbarRow
            selectedCount={selected.size}
            onCreate={() => setCreateOpen(true)}
            onDuplicate={handleDuplicateSelected}
            onEdit={handleEditSelected}
            onDelete={handleDeleteSelected}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            columns={columns}
            setColumns={setColumns}
            breakdown={breakdown}
            setBreakdown={setBreakdown}
            onExport={() =>
              exportTableCSV(
                level,
                rows.map((r) => ({
                  name: r.name,
                  status: r.status,
                  spend: r.spend,
                  impressions: r.impressions,
                  clicks: r.clicks,
                  results: r.results,
                  costPerResult: r.costPerResult,
                })),
                simDate
              )
            }
          />
          {campaigns.length === 0 ? (
            <EmptyState onCreate={() => setCreateOpen(true)} />
          ) : (
            <DataTable
              rows={rows}
              columns={columns}
              level={level}
              selected={selected}
              setSelected={setSelected}
              onToggleStatus={handleToggleStatus}
              onOpenInsights={(row) => setInsightsTarget({ level, id: row.id })}
              onNameClick={(row) => {
                if (level === "ads") {
                  // Ads are the leaf level — there's nothing to drill into,
                  // so clicking the name opens performance charts instead.
                  setInsightsTarget({ level, id: row.id });
                  return;
                }
                const nextLevel: EntityLevel = level === "campaigns" ? "adsets" : "ads";
                setDrillFilter({ parentLevel: level, parentId: row.id, parentName: row.name });
                setSelected(new Set());
                setLevel(nextLevel);
              }}
              onEdit={(row) => setEditTarget({ level, id: row.id })}
              onDuplicate={(row) => {
                if (level === "campaigns") duplicateCampaign(row.id);
              }}
              breakdown={breakdown}
              ctx={ctx}
              dateRange={dateRange}
            />
          )}
        </div>
      </div>

      {createOpen && <CreateCampaignModal onClose={() => setCreateOpen(false)} />}
      {insightsTarget && (
        <InsightsPanel
          level={insightsTarget.level}
          id={insightsTarget.id}
          onClose={() => setInsightsTarget(null)}
        />
      )}
      {editTarget && (
        <EditDrawer level={editTarget.level} id={editTarget.id} onClose={() => setEditTarget(null)} />
      )}
    </div>
  );
}
