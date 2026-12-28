"use client";

import dynamic from "next/dynamic";

const App = dynamic(() => import("@/components/App").then((m) => m.App), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen w-screen items-center justify-center bg-[#0b1420]">
      <div className="flex items-center gap-3 text-white">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0081fb] to-[#a033ff] font-bold">
          M
        </div>
        <span className="text-lg font-medium">Loading Ads Manager Simulator…</span>
      </div>
    </div>
  ),
});

export default function Page() {
  return <App />;
}
