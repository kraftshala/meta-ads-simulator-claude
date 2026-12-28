"use client";

import { ChevronDown, RefreshCw, MoreHorizontal } from "lucide-react";

export function TopBar() {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--meta-border)] bg-white px-4">
      <div className="flex items-center gap-3">
        <h1 className="text-[20px] font-semibold text-[#1c1e21]">Campaigns</h1>
        <button className="flex items-center gap-2 rounded-md border border-[var(--meta-border)] px-2.5 py-1.5 text-sm hover:bg-gray-50">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-[10px] font-semibold text-gray-600">
            S
          </span>
          <span className="max-w-[160px] truncate font-medium">Student Practice Account</span>
          <ChevronDown size={14} className="text-gray-500" />
        </button>
        <button
          className="flex h-7 items-center gap-1.5 rounded-full border border-[var(--meta-border)] px-2 text-sm font-medium"
          title="Account score — a practice stand-in for Ads Manager's account quality score"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--meta-green)] text-[10px] font-bold text-[var(--meta-green)]">
            86
          </span>
          Account score
          <ChevronDown size={14} className="text-gray-500" />
        </button>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[13px] text-[var(--meta-grey)]">Updated just now</span>
        <button className="rounded-full p-1.5 hover:bg-gray-100" title="Refresh">
          <RefreshCw size={16} className="text-[var(--meta-grey)]" />
        </button>
        <button className="cursor-not-allowed rounded-md bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-400">
          Review and publish
        </button>
        <button className="rounded-full p-1.5 hover:bg-gray-100" title="More">
          <MoreHorizontal size={16} className="text-[var(--meta-grey)]" />
        </button>
        <div className="h-8 w-8 overflow-hidden rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-center text-sm font-semibold leading-8 text-white">
          S
        </div>
      </div>
    </div>
  );
}
