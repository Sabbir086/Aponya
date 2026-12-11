"use client";

import * as React from "react";
import { CaretDown, Check } from "@phosphor-icons/react";
import { Input } from "@/components/ui/FormControls";

export interface IconInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ReactNode;
  hasError?: boolean;
}

export const IconInput = React.forwardRef<HTMLInputElement, IconInputProps>(
  function IconInput({ icon, hasError, className = "", ...props }, ref) {
    return (
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 text-ink-muted"
        >
          {icon}
        </span>
        <Input
          ref={ref}
          hasError={hasError}
          className={`pl-10 ${className}`}
          {...props}
        />
      </div>
    );
  }
);

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  icon: React.ReactNode;
  hasError?: boolean;
  showLabel: string;
  hideLabel: string;
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(function PasswordInput(
  { icon, hasError, showLabel, hideLabel, className = "", ...props },
  ref
) {
  const [visible, setVisible] = React.useState(false);

  return (
    <div className="relative flex items-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 text-ink-muted"
      >
        {icon}
      </span>
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        hasError={hasError}
        className={`pr-16 pl-10 ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? hideLabel : showLabel}
        className="absolute right-3 cursor-pointer rounded-md px-1.5 py-1 text-xs font-semibold text-ink-muted transition-colors hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      >
        {visible ? hideLabel : showLabel}
      </button>
    </div>
  );
});

export interface RoleOption<T extends string> {
  value: T;
  label: string;
  icon: React.ReactNode;
}

export function RoleDropdown<T extends string>({
  id,
  value,
  placeholder,
  placeholderIcon,
  options,
  hasError,
  onChange,
}: {
  id: string;
  value: T | "";
  placeholder: string;
  placeholderIcon: React.ReactNode;
  options: Array<RoleOption<T>>;
  hasError?: boolean;
  onChange: (next: T) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? null;

  React.useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
          hasError
            ? "border-[#B91C1C]"
            : open
              ? "border-moss ring-2 ring-moss/15"
              : "border-sand hover:border-moss/60"
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          <span aria-hidden="true" className="shrink-0 text-moss">
            {selected ? selected.icon : placeholderIcon}
          </span>
          <span
            className={
              selected ? "font-medium text-ink" : "text-ink-muted"
            }
          >
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <CaretDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-sand bg-surface py-1 shadow-(--shadow-panel)"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-sage-soft/50 font-semibold text-ink"
                      : "text-ink hover:bg-sand-soft/60"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="shrink-0 text-moss">
                      {opt.icon}
                    </span>
                    <span>{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check
                      size={16}
                      weight="bold"
                      className="shrink-0 text-moss"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
