"use client";

import * as React from "react";
import Link from "next/link";
import { Buildings, HandHeart, MapPin, Megaphone, X } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory, RequestStatus, UrgencyLevel } from "@/types/database";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DhakaZoneMap } from "@/components/ui/DhakaZoneMap";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FilterTabs } from "@/components/ui/FilterTabs";

export interface ZonesDirectoryData {
  requests: Array<{
    id: string;
    title: string;
    description: string;
    category: HelpCategory;
    zone_id: string;
    urgency: UrgencyLevel;
    beneficiary_count: number;
    status: RequestStatus;
    requester_masked_name: string;
  }>;
  needs: Array<{
    id: string;
    title: string;
    description: string;
    category: HelpCategory;
    zone_id: string;
    locality_landmark: string;
    urgency: UrgencyLevel;
  }>;
  programs: Array<{
    id: string;
    title: string;
    description: string;
    category: HelpCategory;
    target_zone_ids: string[];
    capacity_total: number;
    capacity_used: number;
    schedule_text: string;
    org_name: string;
  }>;
}

export function ZonesClient({
  zoneCounts,
  data,
}: {
  zoneCounts: Record<string, { requests: number; needs: number; programs: number }>;
  data: ZonesDirectoryData;
}) {
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [selectedZone, setSelectedZone] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState("requests");
  const dict = getDictionary(locale);

  const activeZoneMeta = selectedZone
    ? DHAKA_OPERATIONAL_ZONES.find((z) => z.id === selectedZone) ?? null
    : null;

  const zoneRequests = React.useMemo(
    () =>
      selectedZone
        ? data.requests.filter((r) => r.zone_id === selectedZone)
        : [],
    [data.requests, selectedZone]
  );

  const zoneNeeds = React.useMemo(
    () =>
      selectedZone ? data.needs.filter((n) => n.zone_id === selectedZone) : [],
    [data.needs, selectedZone]
  );

  const zonePrograms = React.useMemo(
    () =>
      selectedZone
        ? data.programs.filter((p) => p.target_zone_ids.includes(selectedZone))
        : [],
    [data.programs, selectedZone]
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar activePath="/zones" locale={locale} onLocaleChange={setLocale} />
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            {locale === "bn"
              ? "ঢাকার ৮টি আপন্যা কর্মাঞ্চল"
              : "Dhaka's 8 Aponya Operational Zones"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-ink-muted">
            {dict.zoneDisclaimer}
          </p>
        </div>

        <DhakaZoneMap
          locale={locale}
          selectedZoneId={selectedZone}
          onSelectZone={(z) =>
            setSelectedZone((prev) => (prev === z ? null : z))
          }
        />

        {/* Selected Zone Details: Help Requests, Community Needs, NGO Programs */}
        {activeZoneMeta && (
          <section
            aria-label="Selected zone activities"
            className="rounded-2xl border border-moss/35 bg-surface p-5 shadow-(--shadow-card) sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand pb-4">
              <div>
                <Badge tone="moss" icon={<MapPin size={13} weight="fill" />}>
                  {activeZoneMeta.id}
                </Badge>
                <h2 className="mt-2 font-heading text-xl font-bold text-ink sm:text-2xl">
                  {locale === "bn"
                    ? `${activeZoneMeta.name_bn} — চলমান কার্যক্রম`
                    : `${activeZoneMeta.name_en} — Active Support & Programs`}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {locale === "bn"
                    ? activeZoneMeta.coverage_bn
                    : activeZoneMeta.coverage_en}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedZone(null)}
              >
                <X size={15} aria-hidden="true" />
                {locale === "bn" ? "নির্বাচন সরান" : "Clear Selection"}
              </Button>
            </div>

            <div className="mt-4">
              <FilterTabs
                ariaLabel="Selected zone tabs"
                activeId={activeTab}
                onChange={setActiveTab}
                items={[
                  {
                    id: "requests",
                    label:
                      locale === "bn" ? "সহায়তার আবেদন" : "Help Requests",
                    count: zoneRequests.length,
                  },
                  {
                    id: "needs",
                    label:
                      locale === "bn" ? "কমিউনিটি প্রয়োজন" : "Community Needs",
                    count: zoneNeeds.length,
                  },
                  {
                    id: "programs",
                    label:
                      locale === "bn"
                        ? "এনজিও ও সংস্থার কাজ"
                        : "NGO & Org Programs",
                    count: zonePrograms.length,
                  },
                ]}
              />
            </div>

            {activeTab === "requests" && (
              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {zoneRequests.length === 0 ? (
                  <Card className="col-span-full border-dashed bg-canvas py-10 text-center text-sm text-ink-muted">
                    {locale === "bn"
                      ? "এই অঞ্চলে বর্তমানে কোনো চলমান সহায়তার আবেদন নেই।"
                      : "No active help requests in this zone right now."}
                  </Card>
                ) : (
                  zoneRequests.map((r) => (
                    <Card
                      key={r.id}
                      interactive
                      className="flex flex-col justify-between bg-canvas"
                    >
                      <div>
                        <CardHeader>
                          <Badge tone="moss">{dict.categories[r.category]}</Badge>
                          <Badge
                            tone={r.urgency === "critical" ? "critical" : "warning"}
                          >
                            {dict.urgency[r.urgency]}
                          </Badge>
                        </CardHeader>
                        <CardTitle>{r.title}</CardTitle>
                        <CardContent className="mt-2 line-clamp-3">
                          {r.description}
                        </CardContent>
                      </div>
                      <CardFooter className="mt-4">
                        <span className="text-xs text-ink-muted">
                          {r.requester_masked_name} · {r.beneficiary_count}{" "}
                          {locale === "bn" ? "জন" : "people"}
                        </span>
                        <Link href="/register?role=volunteer">
                          <Button size="sm" variant="primary">
                            <HandHeart size={15} aria-hidden="true" />
                            {locale === "bn" ? "সহায়তা দিন" : "Offer Help"}
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </div>
            )}

            {activeTab === "needs" && (
              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {zoneNeeds.length === 0 ? (
                  <Card className="col-span-full border-dashed bg-canvas py-10 text-center text-sm text-ink-muted">
                    {locale === "bn"
                      ? "এই অঞ্চলে বর্তমানে কোনো কমিউনিটি প্রয়োজন প্রতিবেদন নেই।"
                      : "No published community needs in this zone right now."}
                  </Card>
                ) : (
                  zoneNeeds.map((n) => (
                    <Card key={n.id} className="bg-canvas">
                      <CardHeader>
                        <Badge tone="sage">{dict.categories[n.category]}</Badge>
                        <Badge
                          tone={n.urgency === "critical" ? "critical" : "warning"}
                        >
                          {dict.urgency[n.urgency]}
                        </Badge>
                      </CardHeader>
                      <CardTitle>{n.title}</CardTitle>
                      <CardContent className="mt-2">{n.description}</CardContent>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
                        <Megaphone size={13} aria-hidden="true" />
                        {n.locality_landmark}
                      </p>
                    </Card>
                  ))
                )}
              </div>
            )}

            {activeTab === "programs" && (
              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {zonePrograms.length === 0 ? (
                  <Card className="col-span-full border-dashed bg-canvas py-10 text-center text-sm text-ink-muted">
                    {locale === "bn"
                      ? "এই অঞ্চলে বর্তমানে কোনো সংস্থার সহায়তা কর্মসূচি নেই।"
                      : "No active organization aid programs covering this zone."}
                  </Card>
                ) : (
                  zonePrograms.map((p) => (
                    <Card
                      key={p.id}
                      className="flex flex-col justify-between bg-canvas"
                    >
                      <div>
                        <CardHeader>
                          <Badge tone="moss">{dict.categories[p.category]}</Badge>
                          <Badge tone="sage">
                            {p.capacity_used}/{p.capacity_total}
                          </Badge>
                        </CardHeader>
                        <CardTitle>{p.title}</CardTitle>
                        <CardContent className="mt-2">{p.description}</CardContent>
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ink">
                          <Buildings size={14} className="text-moss" aria-hidden="true" />
                          {p.org_name}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                          {p.schedule_text}
                        </p>
                      </div>
                      <CardFooter className="mt-4">
                        <span className="text-xs text-ink-muted">
                          {p.capacity_total - p.capacity_used}{" "}
                          {locale === "bn" ? "টি স্লট বাকি" : "slots left"}
                        </span>
                        <Link href="/register?role=citizen">
                          <Button size="sm" variant="outline">
                            {locale === "bn" ? "আবেদন করুন" : "Apply"}
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {/* 8 Clickable Zone Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
            const c = zoneCounts[z.id] ?? { requests: 0, needs: 0, programs: 0 };
            const active = selectedZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() =>
                  setSelectedZone((prev) => (prev === z.id ? null : z.id))
                }
                aria-pressed={active}
                className="cursor-pointer text-left"
              >
                <Card
                  interactive
                  className={`h-full ${
                    active ? "border-moss ring-2 ring-moss/20" : ""
                  }`}
                >
                  <CardHeader>
                    <CardTitle className="text-base">
                      {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
                    </CardTitle>
                    <Badge tone={active ? "moss" : "sage"}>
                      {c.requests} {locale === "bn" ? "আবেদন" : "req"}
                    </Badge>
                  </CardHeader>
                  <p className="text-xs text-ink-muted">
                    {locale === "bn" ? z.coverage_bn : z.coverage_en}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-moss">
                    <span>
                      {c.needs}{" "}
                      {locale === "bn" ? "টি প্রয়োজন" : "needs"}
                    </span>
                    <span>•</span>
                    <span>
                      {c.programs}{" "}
                      {locale === "bn" ? "টি এনজিও কর্মসূচি" : "NGO programs"}
                    </span>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
