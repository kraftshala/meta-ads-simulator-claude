"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { LOCATION_SUGGESTIONS, searchLocations, estimateLocationReach } from "@/lib/targetingData";
import { searchInterests, estimateInterestSize, interestCategory } from "@/lib/targetingData";

const rowCls =
  "flex w-full items-center justify-between px-3 py-2 text-left text-[13px] hover:bg-[#f2f3f5]";

/** Matches Ads Manager's Locations field: an "Include" selector, a search
 * box with live suggestions (country/city, typeahead), and the chosen
 * locations listed below with an estimated reach and a remove control. */
export function LocationPicker({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const suggestions = searchLocations(query, value);

  function add(name: string) {
    onChange([...value, name]);
    setQuery("");
    setOpen(false);
  }
  function remove(name: string) {
    onChange(value.filter((v) => v !== name));
  }

  return (
    <div>
      <div className="flex items-center gap-2 rounded-md border border-[var(--meta-border)] px-3 py-1.5">
        <span className="shrink-0 text-[13px] font-medium text-[#1c1e21]">Include</span>
        <div className="relative flex-1">
          <input
            disabled={disabled}
            className="w-full py-1 text-[13px] outline-none disabled:bg-transparent"
            placeholder="Search locations"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
          {open && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-56 overflow-y-auto rounded-md border border-[var(--meta-border)] bg-white shadow-lg">
              {suggestions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => add(s.name)}
                  className={rowCls}
                >
                  <span>{s.context ?? s.name}</span>
                  <span className="text-[12px] text-[var(--meta-grey)]">{s.type}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {value.length === 0 && LOCATION_SUGGESTIONS.length > 0 && (
        <div className="mt-1 text-[12px] text-[var(--meta-grey)]">
          Start typing a country or city — e.g. &quot;United States&quot;, &quot;Mumbai&quot;.
        </div>
      )}
      {value.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {value.map((name) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px]"
            >
              <div>
                <div className="font-medium">{name}</div>
                <div className="text-[12px] text-[var(--meta-grey)]">Reach: {estimateLocationReach(name)}</div>
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(name)}
                  className="rounded-full p-1 hover:bg-gray-100"
                  aria-label={`Remove ${name}`}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Matches Ads Manager's Detailed targeting field: a search box with
 * suggestions grouped the way Meta's own taxonomy groups them (e.g.
 * "Interests > Fitness and wellness"), each with an estimated audience
 * size, and the chosen terms listed below with a remove control. Reused
 * for both the include and exclude lists. */
export function DetailedTargetingPicker({
  label,
  hint,
  value,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const suggestions = searchInterests(query, value);

  function add(name: string) {
    onChange([...value, name]);
    setQuery("");
    setOpen(false);
  }
  function remove(name: string) {
    onChange(value.filter((v) => v !== name));
  }

  return (
    <div>
      <div className="mb-1 text-[13px] font-medium text-[#1c1e21]">{label}</div>
      <div className="relative">
        <input
          disabled={disabled}
          className="w-full rounded-md border border-[var(--meta-border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--meta-blue)] disabled:bg-gray-100 disabled:text-gray-400"
          placeholder="Add demographics, interests or behaviors"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
        {open && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-64 overflow-y-auto rounded-md border border-[var(--meta-border)] bg-white shadow-lg">
            {suggestions.map((s) => (
              <button
                key={s.name}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => add(s.name)}
                className={rowCls}
              >
                <div>
                  <div>{s.name}</div>
                  <div className="text-[12px] text-[var(--meta-grey)]">Size: {estimateInterestSize(s.name)}</div>
                </div>
                <span className="shrink-0 text-[12px] text-[var(--meta-grey)]">Interests</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {hint && <div className="mt-1 text-[12px] text-[var(--meta-grey)]">{hint}</div>}
      {value.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {value.map((name) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-md border border-[var(--meta-border)] bg-[#f0f2f5] px-3 py-2 text-[13px]"
            >
              <div>
                <div className="font-medium">
                  {name}
                  {interestCategory(name) && (
                    <span className="font-normal text-[var(--meta-grey)]"> ({interestCategory(name)})</span>
                  )}
                </div>
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(name)}
                  className="rounded-full p-1 hover:bg-gray-200"
                  aria-label={`Remove ${name}`}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
