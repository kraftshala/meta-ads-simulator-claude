"use client";

import { MousePointer2, Plus } from "lucide-react";

export function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <div className="relative h-28 w-32">
        <div className="absolute left-1 top-4 h-20 w-24 -rotate-6 rounded-lg bg-[#cfe3fd]" />
        <div className="absolute left-3 top-2 h-20 w-24 rotate-3 rounded-lg bg-[#bcd6fb] shadow-sm" />
        <div className="absolute left-2 top-0 flex h-20 w-24 flex-col overflow-hidden rounded-lg bg-white shadow-md ring-1 ring-black/5">
          <div className="flex h-4 items-center gap-1 bg-[#eef3fb] px-1.5">
            <span className="h-1 w-1 rounded-full bg-rose-300" />
            <span className="h-1 w-1 rounded-full bg-amber-300" />
          </div>
          <div className="flex flex-1 gap-1 p-1.5">
            <div className="h-full flex-1 rounded bg-[#eef3fb]" />
            <div className="h-full flex-1 rounded bg-[#1877f2]/70" />
          </div>
        </div>
        <MousePointer2
          size={22}
          className="absolute -bottom-1 right-0 fill-[#1c1e21] text-[#1c1e21] drop-shadow"
        />
      </div>

      <div>
        <h2 className="text-[17px] font-semibold text-[#1c1e21]">Ready to grow your business?</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-[var(--meta-grey)]">
          Start your first campaign to connect with more customers and grow your business.
          <br />
          Not sure how to get started?{" "}
          <span className="cursor-pointer text-[var(--meta-blue)] hover:underline">
            Learn about creating ad campaigns.
          </span>
        </p>
      </div>

      <button
        onClick={onCreate}
        className="flex items-center gap-1.5 rounded-md bg-[var(--meta-green)] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#2a8a41]"
      >
        <Plus size={16} />
        Create campaign
      </button>
    </div>
  );
}
