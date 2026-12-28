"use client";

import { useMemo, useState } from "react";
import { BarChart2, Copy, Pencil, GitCompareArrows, CornerDownRight, ArrowUpDown } from "lucide-react";
import { RowData } from "@/lib/rows";
import { ColumnKey, COLUMN_LABELS } from "@/lib/columns";
import { formatCurrency, formatNumber, formatPercent, formatCostPerResult } from "@/lib/format";
import { DELIVERY_COLORS } from "@/lib/rows";
import { BreakdownKey, computeBreakdown } from "@/lib/breakdown";
import { SimContext } from "@/lib/simulate";
import { EntityLevel } from "@/lib/types";

type SortKey = "name" | "spend" | "results" | "costPerResult" | "impressions" | "reach";

function cellValue(row: RowData, col: ColumnKey): string {
  switch (col) {
    case "delivery":
      return row.delivery.label;
    case "bidStrategy":
      return row.bidStrategy;
    case "budget":
      return row.budgetLabel;
    case "attributionSetting":
      return row.attributionSetting;
    case "results":
      return row.results > 0 ? formatNumber(row.results) : "—";
    case "reach":
      return formatNumber(row.reach);
    case "impressions":
      return formatNumber(row.impressions);
    case "frequency":
      return row.frequency.toFixed(2);
    case "cpm":
      return formatCurrency(row.cpm);
    case "cpc":
      return formatCurrency(row.cpc);
    case "ctr":
      return formatPercent(row.ctr);
    case "costPerResult":
      return formatCostPerResult(row.costPerResult);
    case "amountSpent":
      return formatCurrency(row.spend);
    case "ends":
      return row.endsLabel;
  }
}

export function DataTable({
  rows,
  columns,
  level,
  selected,
  setSelected,
  onToggleStatus,
  onOpenInsights,
  onNameClick,
  onEdit,
  onDuplicate,
  breakdown,
  ctx,
  dateRange,
}: {
  rows: RowData[];
  columns: ColumnKey[];
  level: EntityLevel;
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  onToggleStatus: (row: RowData) => void;
  onOpenInsights: (row: RowData) => void;
  onNameClick: (row: RowData) => void;
  onEdit: (row: RowData) => void;
  onDuplicate: (row: RowData) => void;
  breakdown: BreakdownKey;
  ctx: SimContext;
  dateRange: { start: string; end: string };
}) {
  const [sortKey, setSortKey] = useState<SortKey>("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      let av: number | string = 0;
      let bv: number | string = 0;
      if (sortKey === "name") {
        av = a.name.toLowerCase();
        bv = b.name.toLowerCase();
      } else if (sortKey === "costPerResult") {
        av = a.costPerResult ?? Infinity;
        bv = b.costPerResult ?? Infinity;
      } else {
        av = a[sortKey];
        bv = b[sortKey];
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function toggleRow(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function toggleAll() {
    if (selected.size === rows.length) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.id)));
  }

  const totals = rows.reduce(
    (acc, r) => ({
      spend: acc.spend + r.spend,
      results: acc.results + r.results,
      impressions: acc.impressions + r.impressions,
      reach: acc.reach + r.reach,
      clicks: acc.clicks + r.clicks,
    }),
    { spend: 0, results: 0, impressions: 0, reach: 0, clicks: 0 }
  );

  const nameHeader = level === "campaigns" ? "Campaign" : level === "adsets" ? "Ad set" : "Ad";

  return (
    <div className="flex-1 overflow-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead className="sticky top-0 z-10 bg-white">
          <tr className="border-b border-[var(--meta-border)] text-left text-[var(--meta-grey)]">
            <th className="w-9 px-3 py-2">
              <input
                type="checkbox"
                checked={rows.length > 0 && selected.size === rows.length}
                onChange={toggleAll}
              />
            </th>
            <th className="w-16 px-2 py-2 font-medium">Off/On</th>
            <th className="min-w-[220px] px-2 py-2 font-medium">
              <button className="flex items-center gap-1 hover:text-[#1c1e21]" onClick={() => toggleSort("name")}>
                {nameHeader}
                <ArrowUpDown size={12} />
              </button>
            </th>
            {columns.map((col) => (
              <th key={col} className="min-w-[130px] px-3 py-2 font-medium whitespace-nowrap">
                {["results", "costPerResult", "amountSpent", "reach", "impressions"].includes(col) ? (
                  <button
                    className="flex items-center gap-1 hover:text-[#1c1e21]"
                    onClick={() =>
                      toggleSort(
                        col === "amountSpent"
                          ? "spend"
                          : (col as SortKey)
                      )
                    }
                  >
                    {COLUMN_LABELS[col]}
                    <ArrowUpDown size={12} />
                  </button>
                ) : (
                  COLUMN_LABELS[col]
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <RowBlock
              key={row.id}
              row={row}
              columns={columns}
              selected={selected.has(row.id)}
              onSelect={() => toggleRow(row.id)}
              onToggleStatus={() => onToggleStatus(row)}
              onOpenInsights={() => onOpenInsights(row)}
              onNameClick={() => onNameClick(row)}
              onEdit={() => onEdit(row)}
              onDuplicate={() => onDuplicate(row)}
              breakdown={breakdown}
              ctx={ctx}
              level={level}
              dateRange={dateRange}
            />
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 3} className="px-6 py-16 text-center text-[var(--meta-grey)]">
                Nothing here yet. Use <strong>+ Create</strong> to launch your first campaign.
              </td>
            </tr>
          )}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="border-t-2 border-[var(--meta-border)] bg-gray-50 font-medium">
              <td colSpan={3} className="px-3 py-2 text-[var(--meta-grey)]">
                Results from {rows.length} {level}
              </td>
              {columns.map((col) => (
                <td key={col} className="px-3 py-2 whitespace-nowrap">
                  {col === "results"
                    ? formatNumber(totals.results)
                    : col === "reach"
                      ? formatNumber(totals.reach)
                      : col === "impressions"
                        ? formatNumber(totals.impressions)
                        : col === "amountSpent"
                          ? formatCurrency(totals.spend)
                          : col === "costPerResult"
                            ? formatCostPerResult(totals.results > 0 ? totals.spend / totals.results : null)
                            : ""}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function RowBlock({
  row,
  columns,
  selected,
  onSelect,
  onToggleStatus,
  onOpenInsights,
  onNameClick,
  onEdit,
  onDuplicate,
  breakdown,
  ctx,
  level,
  dateRange,
}: {
  row: RowData;
  columns: ColumnKey[];
  selected: boolean;
  onSelect: () => void;
  onToggleStatus: () => void;
  onOpenInsights: () => void;
  onNameClick: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  breakdown: BreakdownKey;
  ctx: SimContext;
  level: EntityLevel;
  dateRange: { start: string; end: string };
}) {
  const [hover, setHover] = useState(false);
  const breakdownRows = useMemo(
    () => (breakdown === "none" ? [] : computeBreakdown(ctx, level, row.id, dateRange.start, dateRange.end, breakdown)),
    [breakdown, ctx, level, row.id, dateRange.start, dateRange.end]
  );

  return (
    <>
      <tr
        className={`border-b border-[var(--meta-border)] hover:bg-[#f7f8fa] ${selected ? "bg-[#e7f3ff]" : ""}`}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <td className="px-3 py-2 align-top">
          <input type="checkbox" checked={selected} onChange={onSelect} />
        </td>
        <td className="px-2 py-2 align-top">
          <button
            onClick={onToggleStatus}
            className={`relative h-5 w-9 rounded-full transition-colors ${
              row.status === "ACTIVE" ? "bg-[var(--meta-blue)]" : "bg-gray-300"
            }`}
            title={row.status === "ACTIVE" ? "Turn off" : "Turn on"}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                row.status === "ACTIVE" ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </button>
        </td>
        <td className="px-2 py-2 align-top">
          <button onClick={onNameClick} className="text-left font-medium text-[var(--meta-blue)] hover:underline">
            {row.name}
          </button>
          {hover && (
            <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--meta-grey)]">
              <button onClick={onOpenInsights} className="flex items-center gap-1 hover:text-[var(--meta-blue)]">
                <BarChart2 size={12} /> Charts
              </button>
              <button onClick={onEdit} className="flex items-center gap-1 hover:text-[var(--meta-blue)]">
                <Pencil size={12} /> Edit
              </button>
              <button onClick={onDuplicate} className="flex items-center gap-1 hover:text-[var(--meta-blue)]">
                <Copy size={12} /> Duplicate
              </button>
              <button disabled className="flex cursor-not-allowed items-center gap-1 opacity-50">
                <GitCompareArrows size={12} /> Compare
              </button>
            </div>
          )}
        </td>
        {columns.map((col) => (
          <td key={col} className="px-3 py-2 align-top whitespace-nowrap">
            {col === "delivery" ? (
              <span className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: DELIVERY_COLORS[row.delivery.state] }}
                />
                {row.delivery.label}
              </span>
            ) : col === "results" ? (
              <div>
                <div>{cellValue(row, col)}</div>
                {row.results > 0 && <div className="text-[11px] text-[var(--meta-grey)]">{row.resultLabel}</div>}
              </div>
            ) : col === "costPerResult" ? (
              <div>
                <div>{cellValue(row, col)}</div>
                {row.results > 0 && <div className="text-[11px] text-[var(--meta-grey)]">Per {row.resultLabel}</div>}
              </div>
            ) : (
              cellValue(row, col)
            )}
          </td>
        ))}
      </tr>
      {breakdownRows.map((br) => (
        <tr key={br.bucket} className="border-b border-dashed border-[var(--meta-border)] bg-[#fafbfc] text-[12px] text-[var(--meta-grey)]">
          <td />
          <td />
          <td className="px-2 py-1.5 pl-6">
            <span className="flex items-center gap-1">
              <CornerDownRight size={12} />
              {br.bucket}
            </span>
          </td>
          {columns.map((col) => (
            <td key={col} className="px-3 py-1.5 whitespace-nowrap">
              {col === "results"
                ? formatNumber(br.results)
                : col === "amountSpent"
                  ? formatCurrency(br.spend)
                  : col === "costPerResult"
                    ? formatCostPerResult(br.costPerResult)
                    : col === "impressions"
                      ? formatNumber(br.impressions)
                      : ""}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
