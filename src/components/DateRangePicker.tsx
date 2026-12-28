"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { addDays, formatDisplayDate } from "@/lib/date";

export interface DateRangeValue {
  start: string;
  end: string;
  label: string;
}

export function presetsFor(today: string): { label: string; start: string; end: string }[] {
  return [
    { label: "Today", start: today, end: today },
    { label: "Yesterday", start: addDays(today, -1), end: addDays(today, -1) },
    { label: "Last 7 days", start: addDays(today, -6), end: today },
    { label: "Last 14 days", start: addDays(today, -13), end: today },
    { label: "Last 30 days", start: addDays(today, -29), end: today },
    { label: "Maximum", start: addDays(today, -365), end: today },
  ];
}

/**
 * The value stored by callers is just a preset label; the concrete start/end
 * is re-derived from the current simulated date every render so that
 * advancing the simulator clock keeps "Last N days" anchored to "now"
 * instead of freezing at whatever date the preset was first picked.
 */
export function resolveDateRange(simDate: string, label: string): DateRangeValue {
  const found = presetsFor(simDate).find((p) => p.label === label);
  return found ?? presetsFor(simDate)[4];
}

export function defaultDateRangeLabel(): string {
  return "Last 30 days";
}

// Kept for any caller that still wants a concrete default value immediately.
export function defaultDateRange(simDate: string): DateRangeValue {
  return resolveDateRange(simDate, defaultDateRangeLabel());
}

export function DateRangePicker({
  simDate,
  label,
  onChange,
}: {
  simDate: string;
  label: string;
  onChange: (label: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const value = useMemo(() => resolveDateRange(simDate, label), [simDate, label]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-md border border-[var(--meta-border)] bg-white px-3 py-1.5 text-[13px] hover:bg-gray-50"
      >
        <Calendar size={14} className="text-[var(--meta-grey)]" />
        <span>
          {value.label}: {formatDisplayDate(value.start)} – {formatDisplayDate(value.end)}
        </span>
        <ChevronDown size={14} className="text-gray-500" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-56 rounded-md border border-[var(--meta-border)] bg-white py-1 shadow-lg">
          {presetsFor(simDate).map((p) => (
            <button
              key={p.label}
              onClick={() => {
                onChange(p.label);
                setOpen(false);
              }}
              className={`block w-full px-3 py-1.5 text-left text-[13px] hover:bg-gray-100 ${
                value.label === p.label ? "font-semibold text-[var(--meta-blue)]" : ""
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
