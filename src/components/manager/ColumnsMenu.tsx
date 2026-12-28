"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Columns3 } from "lucide-react";
import {
  ALL_COLUMNS,
  COLUMN_LABELS,
  ColumnKey,
  DEFAULT_COLUMNS,
  DELIVERY_PRESET,
  ENGAGEMENT_PRESET,
  PERFORMANCE_PRESET,
} from "@/lib/columns";

export function ColumnsMenu({
  columns,
  onChange,
}: {
  columns: ColumnKey[];
  onChange: (cols: ColumnKey[]) => void;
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

  function toggle(key: ColumnKey) {
    if (columns.includes(key)) onChange(columns.filter((c) => c !== key));
    else onChange([...columns, key]);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] bg-white px-2.5 py-1.5 text-[13px] font-medium hover:bg-gray-50"
      >
        <Columns3 size={14} />
        Columns
        <ChevronDown size={14} className="text-gray-500" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-72 rounded-md border border-[var(--meta-border)] bg-white py-2 shadow-lg">
          <div className="flex gap-1.5 border-b border-[var(--meta-border)] px-3 pb-2">
            <button
              onClick={() => onChange(DEFAULT_COLUMNS)}
              className="rounded-full border border-[var(--meta-border)] px-2 py-1 text-xs hover:bg-gray-50"
            >
              Default
            </button>
            <button
              onClick={() => onChange(PERFORMANCE_PRESET)}
              className="rounded-full border border-[var(--meta-border)] px-2 py-1 text-xs hover:bg-gray-50"
            >
              Performance
            </button>
            <button
              onClick={() => onChange(ENGAGEMENT_PRESET)}
              className="rounded-full border border-[var(--meta-border)] px-2 py-1 text-xs hover:bg-gray-50"
            >
              Engagement
            </button>
            <button
              onClick={() => onChange(DELIVERY_PRESET)}
              className="rounded-full border border-[var(--meta-border)] px-2 py-1 text-xs hover:bg-gray-50"
            >
              Delivery
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {ALL_COLUMNS.map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-[13px] hover:bg-gray-50"
              >
                <input type="checkbox" checked={columns.includes(key)} onChange={() => toggle(key)} />
                {COLUMN_LABELS[key]}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
