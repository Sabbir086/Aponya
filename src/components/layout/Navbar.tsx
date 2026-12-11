"use client";

import * as React from "react";
import Link from "next/link";
import { List } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";

export interface NavbarProps {
  activePath?: string;
  locale?: SupportedLocale;
  onLocaleChange?: (next: SupportedLocale) => void;
}

export function Navbar({
  activePath = "/",
  locale = "bn",
  onLocaleChange,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const dict = getDictionary(locale);

  const navLinks = [
    { href: "/", label: dict.nav.home },
    { href: "/explore", label: dict.nav.explore },
    { href: "/zones", label: dict.nav.zones },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-canvas/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center"
        >
          <BrandLogo priority />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              data-active={activePath === item.href}
              className="aponya-nav-link py-2 text-sm font-semibold text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {onLocaleChange && (
            <LanguageToggle locale={locale} onToggle={onLocaleChange} />
          )}
          <Link href="/login" prefetch={false}>
            <Button variant="outline" size="sm">
              {dict.nav.login}
            </Button>
          </Link>
          <Link href="/register" prefetch={false}>
            <Button variant="primary" size="sm">
              {dict.nav.register}
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {onLocaleChange && (
            <LanguageToggle locale={locale} onToggle={onLocaleChange} />
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-sand bg-surface text-ink"
          >
            <List size={22} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Dialog
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={dict.brand.name}
        mode="drawer"
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-base font-semibold text-ink hover:bg-sand-soft"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-4 flex flex-col gap-2 border-t border-sand pt-4">
            <Link href="/login" onClick={() => setDrawerOpen(false)}>
              <Button variant="outline" className="w-full">
                {dict.nav.login}
              </Button>
            </Link>
            <Link href="/register" onClick={() => setDrawerOpen(false)}>
              <Button variant="primary" className="w-full">
                {dict.nav.register}
              </Button>
            </Link>
          </div>
        </nav>
      </Dialog>
    </header>
  );
}
