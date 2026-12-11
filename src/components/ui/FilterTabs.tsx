"use client";

import * as React from "react";

export interface FilterTabItem {
  id: string;
  label: string;
  count?: number;
}

export interface FilterTabsProps {
  items: FilterTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}

export function FilterTabs({
  items,
  activeId,
  onChange,
  ariaLabel,
}: FilterTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex max-w-full flex-wrap gap-1.5 rounded-2xl border border-sand bg-sand-soft/70 p-1.5"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`aponya-tab inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              isActive
                ? "bg-moss text-canvas shadow-xs"
                : "bg-transparent text-ink hover:bg-surface/80"
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  isActive
                    ? "bg-canvas/20 text-canvas"
                    : "bg-sand/70 text-ink"
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
