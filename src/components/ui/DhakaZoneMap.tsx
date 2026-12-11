"use client";

import * as React from "react";
import { MapPin } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import {
  DHAKA_OPERATIONAL_ZONES,
  type OperationalZone,
} from "@/lib/constants/zones";

export { DHAKA_OPERATIONAL_ZONES, type OperationalZone };

export interface DhakaZoneMapProps {
  selectedZoneId?: string | null;
  onSelectZone?: (zoneId: string) => void;
  locale?: SupportedLocale;
}

export function DhakaZoneMap({
  selectedZoneId,
  onSelectZone,
  locale = "bn",
}: DhakaZoneMapProps) {
  const [hoveredZoneId, setHoveredZoneId] = React.useState<string | null>(null);
  const dict = getDictionary(locale);
  const activeZone = DHAKA_OPERATIONAL_ZONES.find(
    (z) => z.id === (hoveredZoneId ?? selectedZoneId)
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-sand bg-surface p-4 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="relative rounded-xl bg-canvas p-3">
          <svg
            viewBox="0 0 380 370"
            role="img"
            aria-label={
              locale === "bn"
                ? "ঢাকার ৮টি আপন্যা কর্মাঞ্চলের মানচিত্র"
                : "Map of Dhaka's 8 Aponya operational zones"
            }
            className="mx-auto h-auto w-full max-w-[380px]"
          >
            {DHAKA_OPERATIONAL_ZONES.map((zone, idx) => {
              const isSelected = selectedZoneId === zone.id;
              const isHovered = hoveredZoneId === zone.id;
              return (
                <g
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={locale === "bn" ? zone.name_bn : zone.name_en}
                  onClick={() => onSelectZone?.(zone.id)}
                  onMouseEnter={() => setHoveredZoneId(zone.id)}
                  onMouseLeave={() => setHoveredZoneId(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectZone?.(zone.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <path
                    d={zone.svgPath}
                    fill={
                      isSelected
                        ? "#546B41"
                        : isHovered
                        ? "#99AD7A"
                        : "#DCCCAC"
                    }
                    fillOpacity={isSelected ? 1 : isHovered ? 0.85 : 0.72}
                    stroke="#FFF8EC"
                    strokeWidth={2.5}
                    className="aponya-zone-shape"
                  />
                  <text
                    x={zone.labelX}
                    y={zone.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isSelected ? "#FFF8EC" : "#1F2918"}
                    className="pointer-events-none select-none text-[12px] font-bold"
                  >
                    Z{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DHAKA_OPERATIONAL_ZONES.map((zone, idx) => {
              const isSelected = selectedZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone?.(zone.id)}
                  onMouseEnter={() => setHoveredZoneId(zone.id)}
                  onMouseLeave={() => setHoveredZoneId(null)}
                  aria-pressed={isSelected}
                  className={`aponya-tab flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                    isSelected
                      ? "border-moss bg-moss text-canvas"
                      : "border-sand bg-canvas text-ink hover:bg-sand-soft"
                  }`}
                >
                  <MapPin size={15} weight="fill" aria-hidden="true" className="shrink-0" />
                  <span className="truncate">
                    {idx + 1}. {locale === "bn" ? zone.name_bn : zone.name_en}
                  </span>
                </button>
              );
            })}
          </div>

          {activeZone && (
            <div className="rounded-xl border border-sand bg-sand-soft/70 px-3.5 py-2.5 text-xs text-ink">
              <span className="font-bold">
                {locale === "bn" ? activeZone.name_bn : activeZone.name_en}:
              </span>{" "}
              {locale === "bn" ? activeZone.coverage_bn : activeZone.coverage_en}
            </div>
          )}
        </div>
      </div>

      <p className="rounded-xl border border-sand-soft bg-canvas px-3.5 py-2.5 text-xs text-ink-muted">
        {dict.zoneDisclaimer}
      </p>
    </div>
  );
}
