"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Copy,
  Pencil,
  FlaskConical,
  ChevronDown,
  Filter,
  Layers3,
  Download,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { EntityLevel } from "@/lib/types";
import { ColumnsMenu } from "./ColumnsMenu";
import { ColumnKey } from "@/lib/columns";
import { DateRangePicker } from "../DateRangePicker";
import { BreakdownKey, BREAKDOWN_LABELS } from "@/lib/breakdown";

export type StatusFilter = "ALL" | "ACTIVE" | "PAUSED";

export function LevelTabsRow({
  level,
  setLevel,
  counts,
  dateRangeLabel,
  setDateRangeLabel,
  simDate,
}: {
  level: EntityLevel;
  setLevel: (l: EntityLevel) => void;
  counts: Record<EntityLevel, number>;
  dateRangeLabel: string;
  setDateRangeLabel: (v: string) => void;
  simDate: string;
}) {
  const tabs: { key: EntityLevel; label: string; icon: string }[] = [
    { key: "campaigns", label: "Campaigns", icon: "▲" },
    { key: "adsets", label: "Ad sets", icon: "▦" },
    { key: "ads", label: "Ads", icon: "▭" },
  ];
  return (
    <div className="flex items-center justify-between border-b border-[var(--meta-border)] bg-white px-4 py-2">
      <div className="flex items-center gap-5">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setLevel(t.key)}
            className={`flex items-center gap-1.5 border-b-2 pb-2 pt-1 text-[14px] font-medium ${
              level === t.key
                ? "border-[var(--meta-blue)] text-[var(--meta-blue)]"
                : "border-transparent text-[var(--meta-grey)] hover:text-[#1c1e21]"
            }`}
          >
            {t.label} <span className="text-xs text-gray-400">({counts[t.key]})</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-[13px] text-[var(--meta-grey)]">
          <span>
            1-{counts[level]} of {counts[level]}
          </span>
          <button className="rounded p-1 hover:bg-gray-100" disabled>
            <ChevronLeft size={14} />
          </button>
          <button className="rounded p-1 hover:bg-gray-100" disabled>
            <ChevronRight size={14} />
          </button>
        </div>
        <DateRangePicker simDate={simDate} label={dateRangeLabel} onChange={setDateRangeLabel} />
      </div>
    </div>
  );
}

function SimpleMenu<T extends string>({
  label,
  icon,
  options,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const activeLabel = options.find((o) => o.value === value)?.label;
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] bg-white px-2.5 py-1.5 text-[13px] font-medium hover:bg-gray-50"
      >
        {icon}
        {label}
        {value !== options[0].value && (
          <span className="rounded bg-[#e7f3ff] px-1.5 text-[11px] font-semibold text-[var(--meta-blue)]">
            {activeLabel}
          </span>
        )}
        <ChevronDown size={14} className="text-gray-500" />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-1 w-52 rounded-md border border-[var(--meta-border)] bg-white py-1 shadow-lg">
          {options.map((o) => (
            <button
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`block w-full px-3 py-1.5 text-left text-[13px] hover:bg-gray-100 ${
                value === o.value ? "font-semibold text-[var(--meta-blue)]" : ""
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ActionToolbarRow({
  selectedCount,
  onCreate,
  onDuplicate,
  onEdit,
  onDelete,
  statusFilter,
  setStatusFilter,
  columns,
  setColumns,
  breakdown,
  setBreakdown,
  onExport,
}: {
  selectedCount: number;
  onCreate: () => void;
  onDuplicate: () => void;
  onEdit: () => void;
  onDelete: () => void;
  statusFilter: StatusFilter;
  setStatusFilter: (v: StatusFilter) => void;
  columns: ColumnKey[];
  setColumns: (c: ColumnKey[]) => void;
  breakdown: BreakdownKey;
  setBreakdown: (b: BreakdownKey) => void;
  onExport: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[var(--meta-border)] bg-white px-4 py-2">
      <button
        onClick={onCreate}
        className="flex items-center gap-1.5 rounded-md bg-[var(--meta-green)] px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[#2a8a41]"
      >
        <Plus size={15} />
        Create
      </button>
      <div className="mx-1 h-5 w-px bg-[var(--meta-border)]" />
      <button
        onClick={onDuplicate}
        disabled={selectedCount === 0}
        className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-gray-50"
      >
        <Copy size={14} />
        Duplicate
      </button>
      <button
        onClick={onEdit}
        disabled={selectedCount !== 1}
        className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-gray-50"
      >
        <Pencil size={14} />
        Edit
      </button>
      <button
        disabled
        title="A/B testing isn't available in the simulator yet"
        className="flex cursor-not-allowed items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium opacity-40"
      >
        <FlaskConical size={14} />
        A/B test
      </button>
      {selectedCount > 0 && (
        <button
          onClick={onDelete}
          className="flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 text-[13px] font-medium text-red-600 hover:bg-red-50"
        >
          <Trash2 size={14} />
          Delete
        </button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <SimpleMenu
          label="Filter"
          icon={<Filter size={14} />}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "ALL", label: "All statuses" },
            { value: "ACTIVE", label: "Active only" },
            { value: "PAUSED", label: "Paused only" },
          ]}
        />
        <ColumnsMenu columns={columns} onChange={setColumns} />
        <SimpleMenu
          label="Breakdown"
          icon={<Layers3 size={14} />}
          value={breakdown}
          onChange={setBreakdown}
          options={(Object.keys(BREAKDOWN_LABELS) as BreakdownKey[]).map((k) => ({
            value: k,
            label: BREAKDOWN_LABELS[k],
          }))}
        />
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium hover:bg-gray-50"
          title="Export this table view as CSV"
        >
          <Download size={14} />
          Export
        </button>
      </div>
    </div>
  );
}
