"use client";

import {
  Home,
  Bell,
  BarChart2,
  LayoutGrid,
  Image as ImageIcon,
  Users,
  CreditCard,
  UserCog,
  Menu,
  HelpCircle,
  Settings,
  Search,
} from "lucide-react";

function RailIcon({
  icon: Icon,
  active,
  badge,
}: {
  icon: typeof Home;
  active?: boolean;
  badge?: number;
}) {
  return (
    <button
      className={`relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
        active ? "bg-white text-[#0b1420]" : "text-[#b6c2cc] hover:bg-white/10"
      }`}
    >
      <Icon size={19} strokeWidth={2} />
      {badge ? (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

export function LeftRail() {
  return (
    <div className="flex h-full w-14 shrink-0 flex-col items-center justify-between bg-[#0b1420] py-3">
      <div className="flex flex-col items-center gap-2">
        <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0081fb] to-[#a033ff] text-white font-bold text-lg">
          M
        </div>
        <RailIcon icon={Home} />
        <RailIcon icon={Bell} badge={3} />
        <RailIcon icon={BarChart2} />
        <RailIcon icon={LayoutGrid} active />
        <RailIcon icon={ImageIcon} />
        <RailIcon icon={Users} />
        <RailIcon icon={CreditCard} />
        <RailIcon icon={UserCog} />
      </div>
      <div className="flex flex-col items-center gap-2">
        <RailIcon icon={Search} />
        <RailIcon icon={HelpCircle} />
        <RailIcon icon={Settings} />
        <RailIcon icon={Menu} />
      </div>
    </div>
  );
}
