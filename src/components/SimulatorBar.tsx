"use client";

import { useState } from "react";
import { Rocket, FastForward, RotateCcw, Download, GraduationCap } from "lucide-react";
import { useAdsStore } from "@/lib/store";
import { formatDisplayDate } from "@/lib/date";
import { exportAccountCSV } from "@/lib/csv";

export function SimulatorBar() {
  const simDate = useAdsStore((s) => s.simDate);
  const advanceTime = useAdsStore((s) => s.advanceTime);
  const resetToSeed = useAdsStore((s) => s.resetToSeed);
  const campaigns = useAdsStore((s) => s.campaigns);
  const adSets = useAdsStore((s) => s.adSets);
  const ads = useAdsStore((s) => s.ads);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex h-9 shrink-0 items-center justify-between bg-gradient-to-r from-[#5b2a86] to-[#1877f2] px-3 text-white text-[13px]">
      <div className="flex items-center gap-2 font-medium">
        <GraduationCap size={15} />
        <span>Ads Manager Simulator</span>
        <span className="hidden sm:inline opacity-75">— practice sandbox, no real money or ads involved</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-1.5 rounded-md bg-white/15 px-2 py-1">
          <Rocket size={13} />
          <span>
            Simulated date: <strong>{formatDisplayDate(simDate)}</strong>
          </span>
        </div>
        <button
          onClick={() => advanceTime(1)}
          className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 hover:bg-white/25"
          title="Advance the simulator clock by 1 day"
        >
          <FastForward size={13} />
          +1 day
        </button>
        <button
          onClick={() => advanceTime(7)}
          className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 hover:bg-white/25"
          title="Advance the simulator clock by 7 days"
        >
          <FastForward size={13} />
          +7 days
        </button>
        <button
          onClick={() => exportAccountCSV(campaigns, adSets, ads, simDate)}
          className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 hover:bg-white/25"
          title="Download a CSV report of the whole account"
        >
          <Download size={13} />
          Export report
        </button>
        {confirmReset ? (
          <div className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1">
            <span>Reset all data?</span>
            <button
              className="rounded bg-red-500 px-1.5 py-0.5 font-semibold hover:bg-red-600"
              onClick={() => {
                resetToSeed();
                setConfirmReset(false);
              }}
            >
              Yes
            </button>
            <button
              className="rounded bg-white/20 px-1.5 py-0.5 hover:bg-white/30"
              onClick={() => setConfirmReset(false)}
            >
              No
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 hover:bg-white/25"
            title="Reset the simulator to its original demo data"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
