"use client";

import { Folder, Search, Plus, SlidersHorizontal } from "lucide-react";

const SAVED_VIEWS = ["Campaigns – Today", "ROAS reporting", "Had delivery"];

export function SubNav({
  searchText,
  onSearchChange,
  activeView,
  onViewChange,
}: {
  searchText: string;
  onSearchChange: (v: string) => void;
  activeView: string;
  onViewChange: (v: string) => void;
}) {
  return (
    <div className="border-b border-[var(--meta-border)] bg-white px-4 pt-2">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => onViewChange("All ads")}
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium ${
            activeView === "All ads" ? "bg-[#e7f3ff] text-[var(--meta-blue)]" : "text-[var(--meta-grey)] hover:bg-gray-100"
          }`}
        >
          <Folder size={14} />
          All ads
        </button>
        {SAVED_VIEWS.map((v) => (
          <button
            key={v}
            onClick={() => onViewChange(v)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium ${
              activeView === v ? "bg-[#e7f3ff] text-[var(--meta-blue)]" : "text-[var(--meta-grey)] hover:bg-gray-100"
            }`}
          >
            {v}
          </button>
        ))}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-[13px] font-medium hover:bg-gray-50">
            <Plus size={14} />
            Create a view
          </button>
          <button className="rounded-md border border-[var(--meta-border)] p-1.5 hover:bg-gray-50">
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>
      <div className="relative pb-2">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Describe what you're looking for, or search by name"
          className="w-full rounded-md border border-[var(--meta-border)] bg-gray-50 py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[var(--meta-blue)] focus:bg-white"
        />
      </div>
    </div>
  );
}
