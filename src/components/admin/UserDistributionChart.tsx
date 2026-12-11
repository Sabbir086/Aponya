import type { SupportedLocale } from "@/lib/i18n";

export interface RoleDistributionSlice {
  key: string;
  label: string;
  count: number;
  color: string;
}

export function UserDistributionChart({
  total,
  slices,
  locale,
}: {
  total: number;
  slices: RoleDistributionSlice[];
  locale: SupportedLocale;
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = total > 0 ? total : 1;

  let cumulativeFraction = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      {/* Lightweight SVG Donut Chart */}
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={
            locale === "bn"
              ? "ভূমিকা অনুযায়ী ব্যবহারকারীর ডোনাট চার্ট"
              : "Users by role donut chart"
          }
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#F4EBDA"
            strokeWidth="22"
          />
          {total > 0 &&
            slices.map((slice) => {
              if (slice.count <= 0) return null;
              const fraction = slice.count / safeTotal;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeFraction * circumference;
              cumulativeFraction += fraction;

              return (
                <circle
                  key={slice.key}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="22"
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl font-bold leading-none text-ink">
            {total}
          </span>
          <span className="mt-1 text-[11px] font-medium text-ink-muted">
            {locale === "bn" ? "মোট ব্যবহারকারী" : "Total Users"}
          </span>
        </div>
      </div>

      {/* Legend */}
      <ul className="flex w-full min-w-0 flex-1 flex-col gap-2.5">
        {slices.map((slice) => {
          const pct = total > 0 ? ((slice.count / total) * 100).toFixed(1) : "0.0";
          return (
            <li
              key={slice.key}
              className="flex items-center justify-between gap-3 text-xs sm:text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate font-medium text-ink">
                  {slice.label}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2 tabular-nums">
                <span className="font-bold text-ink">{slice.count}</span>
                <span className="w-12 text-right text-xs text-ink-muted">
                  ({pct}%)
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
