import * as React from "react";

export type BadgeTone =
  | "neutral"
  | "sage"
  | "moss"
  | "success"
  | "warning"
  | "critical";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  icon?: React.ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-sand-soft text-ink border-sand",
  sage: "bg-[#E7EDE0] text-ink border-sage",
  moss: "bg-moss text-canvas border-moss",
  success: "bg-[#E6F2E8] text-[#1E4627] border-[#B7D7BD]",
  warning: "bg-[#FEF3C7] text-[#78350F] border-[#FDE68A]",
  critical: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
};

export function Badge({
  tone = "neutral",
  icon,
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold leading-tight ${toneClasses[tone]} ${className}`}
      {...props}
    >
      {icon && (
        <span className="aponya-icon-box inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
