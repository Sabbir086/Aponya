"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import type { HelpCategory, UrgencyLevel } from "@/types/database";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { Select } from "@/components/ui/FormControls";

export interface PublicDirectoryData {
  requests: Array<{
    id: string;
    title: string;
    description: string;
    category: HelpCategory;
    zone_id: string;
    urgency: UrgencyLevel;
    beneficiary_count: number;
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

export function ExploreClient({ data }: { data: PublicDirectoryData }) {
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [tab, setTab] = React.useState("requests");
  const [category, setCategory] = React.useState("all");
  const [zoneId, setZoneId] = React.useState("all");
  const dict = getDictionary(locale);

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filteredRequests = data.requests.filter(
    (r) =>
      (category === "all" || r.category === category) &&
      (zoneId === "all" || r.zone_id === zoneId)
  );
  const filteredNeeds = data.needs.filter(
    (n) =>
      (category === "all" || n.category === category) &&
      (zoneId === "all" || n.zone_id === zoneId)
  );
  const filteredPrograms = data.programs.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      (zoneId === "all" || p.target_zone_ids.includes(zoneId))
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar activePath="/explore" locale={locale} onLocaleChange={setLocale} />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="font-heading text-3xl font-bold text-ink">
          {locale === "bn" ? "সহায়তা বোর্ড" : "Help Board"}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {locale === "bn"
            ? "অ্যাডমিন-অনুমোদিত চলমান সহায়তা অনুরোধ, কমিউনিটি প্রয়োজন এবং সংস্থার সহায়তা কর্মসূচি। সহায়তা সম্পন্ন হলে তালিকা থেকে সরে যাবে।"
            : "Active Admin-approved Help Requests, published Community Needs, and Aid Programs. Fulfilled requests are automatically removed."}
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <FilterTabs
            ariaLabel="Directory concept tabs"
            activeId={tab}
            onChange={setTab}
            items={[
              { id: "requests", label: dict.concepts.individual_request, count: filteredRequests.length },
              { id: "needs", label: dict.concepts.community_need, count: filteredNeeds.length },
              { id: "programs", label: dict.concepts.aid_program, count: filteredPrograms.length },
            ]}
          />
          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <Select aria-label="Category filter" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">{locale === "bn" ? "সব বিভাগ" : "All Categories"}</option>
              {HELP_CATEGORIES.map((c) => (
                <option key={c} value={c}>{dict.categories[c]}</option>
              ))}
            </Select>
            <Select aria-label="Zone filter" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
              <option value="all">{locale === "bn" ? "সব অঞ্চল" : "All Zones"}</option>
              {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
                <option key={z.id} value={z.id}>{idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-8">
          {tab === "requests" && (
            filteredRequests.length === 0 ? (
              <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
                {locale === "bn" ? "কোনো অনুমোদিত সহায়তা অনুরোধ পাওয়া যায়নি।" : "No approved help requests match this filter."}
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredRequests.map((r) => {
                  const z = zoneMap[r.zone_id];
                  return (
                    <Card key={r.id} interactive className="flex flex-col justify-between">
                      <div>
                        <CardHeader>
                          <Badge tone="moss">{dict.categories[r.category]}</Badge>
                          <Badge tone="warning">{dict.urgency[r.urgency]}</Badge>
                        </CardHeader>
                        <CardTitle>{r.title}</CardTitle>
                        <CardContent className="mt-2 line-clamp-3">{r.description}</CardContent>
                      </div>
                      <CardFooter className="mt-4">
                        <span className="text-xs text-ink-muted">
                          <MapPin size={13} weight="fill" className="mr-1 inline" aria-hidden="true" />
                          {z ? (locale === "bn" ? z.name_bn : z.name_en) : r.zone_id} • {r.requester_masked_name}
                        </span>
                        <Link href="/login">
                          <Button size="sm" variant="primary">{locale === "bn" ? "সহায়তা দিন" : "Respond"}</Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )
          )}

          {tab === "needs" && (
            filteredNeeds.length === 0 ? (
              <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
                {locale === "bn" ? "কোনো প্রকাশিত কমিউনিটি প্রয়োজন পাওয়া যায়নি।" : "No published community needs match this filter."}
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredNeeds.map((n) => {
                  const z = zoneMap[n.zone_id];
                  return (
                    <Card key={n.id} className="flex flex-col justify-between">
                      <div>
                        <CardHeader>
                          <Badge tone="sage">{dict.categories[n.category]}</Badge>
                          <Badge tone="warning">{dict.urgency[n.urgency]}</Badge>
                        </CardHeader>
                        <CardTitle>{n.title}</CardTitle>
                        <CardContent className="mt-2">{n.description}</CardContent>
                      </div>
                      <CardFooter className="mt-4">
                        <span className="text-xs text-ink-muted">
                          {z ? (locale === "bn" ? z.name_bn : z.name_en) : n.zone_id} • {n.locality_landmark}
                        </span>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )
          )}

          {tab === "programs" && (
            filteredPrograms.length === 0 ? (
              <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
                {locale === "bn" ? "কোনো সক্রিয় কর্মসূচি পাওয়া যায়নি।" : "No active aid programs match this filter."}
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredPrograms.map((p) => (
                  <Card key={p.id} className="flex flex-col justify-between">
                    <div>
                      <CardHeader>
                        <Badge tone="moss">{dict.categories[p.category]}</Badge>
                        <Badge tone="success">{p.capacity_used}/{p.capacity_total}</Badge>
                      </CardHeader>
                      <CardTitle>{p.title}</CardTitle>
                      <CardContent className="mt-2">{p.description}</CardContent>
                    </div>
                    <CardFooter className="mt-4">
                      <span className="text-xs text-ink-muted">{p.org_name} • {p.schedule_text}</span>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )
          )}
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
