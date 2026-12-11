"use client";

import * as React from "react";
import { ShieldCheck } from "@phosphor-icons/react";
import type { SupportedLocale } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";

export interface AuthBenefitItem {
  icon: React.ReactNode;
  text: string;
}

export interface AuthSplitLayoutProps {
  activePath: "/login" | "/register";
  locale: SupportedLocale;
  onLocaleChange: (next: SupportedLocale) => void;
  eyebrow: string;
  headline: string;
  description: string;
  benefits: AuthBenefitItem[];
  trustFooter?: string;
  stickyLeft?: boolean;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  activePath,
  locale,
  onLocaleChange,
  eyebrow,
  headline,
  description,
  benefits,
  trustFooter,
  stickyLeft = false,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar
        activePath={activePath}
        locale={locale}
        onLocaleChange={onLocaleChange}
      />

      <main className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:py-14">
          <div
            className={`grid gap-8 lg:grid-cols-[1.15fr_0.9fr] lg:gap-12 xl:gap-16 ${
              stickyLeft ? "lg:items-start" : "lg:items-center"
            }`}
          >
            {/* Left Column — Editorial Welcome / Brand Content */}
            <section
              aria-label={eyebrow}
              className={`flex flex-col ${
                stickyLeft ? "lg:sticky lg:top-24" : ""
              }`}
            >
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sand bg-surface px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-moss uppercase">
                <span
                  className="h-2 w-2 rounded-full bg-moss"
                  aria-hidden="true"
                />
                <span>{eyebrow}</span>
              </div>

              <h1 className="mt-4 font-heading text-3xl font-bold leading-[1.2] text-ink sm:text-4xl lg:text-[2.65rem]">
                {headline}
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {description}
              </p>

              <ul className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-3.5">
                {benefits.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3.5 rounded-xl border border-sand/80 bg-surface/75 px-4 py-3 shadow-2xs"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sand bg-sage-soft/50 text-moss">
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium text-ink sm:text-[15px]">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>

              {trustFooter && (
                <div className="mt-6 hidden items-center gap-2 border-t border-sand pt-5 text-xs font-medium text-ink-muted sm:flex">
                  <ShieldCheck
                    size={16}
                    weight="fill"
                    className="shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <span>{trustFooter}</span>
                </div>
              )}
            </section>

            {/* Right Column — Authentication Card */}
            <section aria-label={activePath === "/login" ? "Login form" : "Registration form"}>
              <Card className="mx-auto w-full max-w-xl p-6 shadow-(--shadow-card) sm:p-8 lg:max-w-none">
                {children}
              </Card>
            </section>
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
