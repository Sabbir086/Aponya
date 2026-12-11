"use client";

import * as React from "react";
import { Translate } from "@phosphor-icons/react";
import type { SupportedLocale } from "@/lib/i18n";

export function LanguageToggle({
  locale,
  onToggle,
}: {
  locale: SupportedLocale;
  onToggle: (next: SupportedLocale) => void;
}) {
  const nextLocale: SupportedLocale = locale === "bn" ? "en" : "bn";
  return (
    <button
      type="button"
      onClick={() => onToggle(nextLocale)}
      aria-label={
        locale === "bn" ? "Switch language to English" : "ভাষা বাংলায় পরিবর্তন করুন"
      }
      className="aponya-btn inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-sand-soft"
    >
      <Translate size={16} aria-hidden="true" />
      <span>{locale === "bn" ? "EN" : "বাংলা"}</span>
    </button>
  );
}
