import * as React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-moss text-canvas hover:bg-moss-hover border border-transparent shadow-xs",
  secondary:
    "bg-sand text-ink hover:bg-sand-soft border border-sand",
  outline:
    "bg-surface text-ink hover:bg-sand-soft border border-sand",
  ghost:
    "bg-transparent text-ink hover:bg-sand-soft border border-transparent",
  destructive:
    "bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-3.5 py-2 text-sm rounded-lg",
  md: "min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-xl",
  lg: "min-h-[48px] px-6 py-3 text-base font-semibold rounded-xl",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`aponya-btn inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-55 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
