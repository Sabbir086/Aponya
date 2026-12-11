"use client";

import * as React from "react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DhakaZoneMap } from "@/components/ui/DhakaZoneMap";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function ZonesClient({
  zoneCounts,
}: {
  zoneCounts: Record<string, { requests: number; needs: number }>;
}) {
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [selectedZone, setSelectedZone] = React.useState<string | null>(null);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar activePath="/zones" locale={locale} onLocaleChange={setLocale} />
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            {locale === "bn" ? "ঢাকার ৮টি আপন্যা কর্মাঞ্চল" : "Dhaka's 8 Aponya Operational Zones"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-ink-muted">{dict.zoneDisclaimer}</p>
        </div>

        <DhakaZoneMap
          locale={locale}
          selectedZoneId={selectedZone}
          onSelectZone={(z) => setSelectedZone((prev) => (prev === z ? null : z))}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
            const c = zoneCounts[z.id] ?? { requests: 0, needs: 0 };
            return (
              <Card key={z.id} className={selectedZone === z.id ? "border-moss" : ""}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
                  </CardTitle>
                  <Badge tone="sage">{c.requests} req</Badge>
                </CardHeader>
                <p className="text-xs text-ink-muted">
                  {locale === "bn" ? z.coverage_bn : z.coverage_en}
                </p>
                <p className="mt-2 text-xs font-semibold text-moss">
                  {c.needs} {locale === "bn" ? "টি কমিউনিটি প্রয়োজন" : "community needs"}
                </p>
              </Card>
            );
          })}
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
