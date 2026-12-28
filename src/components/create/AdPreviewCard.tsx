"use client";

import { ThumbsUp, MessageCircle, Share2, Image as ImageIcon, Play } from "lucide-react";
import { CTA_LABELS, CallToAction, AdFormat } from "@/lib/types";

export function AdPreviewCard({
  pageName,
  primaryText,
  headline,
  description,
  cta,
  mediaColor,
  mediaLabel,
  format,
}: {
  pageName: string;
  primaryText: string;
  headline: string;
  description: string;
  cta: CallToAction;
  mediaColor: string;
  mediaLabel: string;
  format: AdFormat;
}) {
  return (
    <div className="w-full max-w-[340px] overflow-hidden rounded-lg border border-[var(--meta-border)] bg-white shadow-sm">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500" />
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold">{pageName || "Your Page"}</div>
          <div className="text-[11px] text-[var(--meta-grey)]">Sponsored · 🌐</div>
        </div>
      </div>
      <div className="px-3 pb-2 text-[13px] leading-snug">
        {primaryText || <span className="text-gray-400">Your primary text will appear here.</span>}
      </div>
      <div
        className="relative flex h-44 w-full items-center justify-center text-white"
        style={{ background: mediaColor || "#dbdfe3" }}
      >
        {format === "SINGLE_VIDEO" ? <Play size={34} /> : <ImageIcon size={34} />}
        {format === "CAROUSEL" && (
          <>
            <div className="absolute left-2 top-2 rounded bg-black/30 px-1.5 py-0.5 text-[10px]">1/3</div>
          </>
        )}
        <span className="absolute bottom-2 right-2 rounded bg-black/30 px-1.5 py-0.5 text-[10px]">
          {mediaLabel || "Media placeholder"}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 border-b border-[var(--meta-border)] bg-gray-50 px-3 py-2">
        <div className="min-w-0">
          <div className="truncate text-[11px] uppercase text-[var(--meta-grey)]">example.com</div>
          <div className="truncate text-[13px] font-semibold">
            {headline || "Your headline"}
          </div>
          {description && <div className="truncate text-[12px] text-[var(--meta-grey)]">{description}</div>}
        </div>
        <button className="shrink-0 rounded-md bg-gray-200 px-3 py-1.5 text-[12px] font-semibold text-[#1c1e21]">
          {CTA_LABELS[cta]}
        </button>
      </div>
      <div className="flex items-center justify-around px-2 py-1.5 text-[12px] text-[var(--meta-grey)]">
        <span className="flex items-center gap-1">
          <ThumbsUp size={14} /> Like
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle size={14} /> Comment
        </span>
        <span className="flex items-center gap-1">
          <Share2 size={14} /> Share
        </span>
      </div>
    </div>
  );
}
