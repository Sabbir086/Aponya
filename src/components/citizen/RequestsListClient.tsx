"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarBlank, MapPin, PlusCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { CitizenRequestRow } from "@/lib/data/citizen";
import { getRequestStatusMeta } from "@/components/citizen/StatusLabels";
import { DHAKA_OPERATIONAL_ZONES } from "@/components/ui/DhakaZoneMap";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export function RequestsListClient({
  requests,
  locale,
}: {
  requests: CitizenRequestRow[];
  locale: SupportedLocale;
}) {
  const [filter, setFilter] = React.useState<string>("all");
  const dict = getDictionary(locale);
  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    if (filter === "all") return requests;
    if (filter === "active") {
      return requests.filter((r) =>
        ["approved", "matched", "in_progress"].includes(r.status)
      );
    }
    return requests.filter((r) => r.status === filter);
  }, [requests, filter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "আমার সহায়তা অনুরোধসমূহ" : "My Help Requests"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার জমা দেওয়া প্রতিটি অনুরোধের বর্তমান অবস্থা ও বিবরণ।"
              : "Track moderation and fulfillment status of your submitted requests."}
          </p>
        </div>
        <Link href="/dashboard/citizen/requests/new">
          <Button variant="primary">
            <PlusCircle size={18} weight="fill" aria-hidden="true" />
            <span>{locale === "bn" ? "নতুন অনুরোধ" : "New Request"}</span>
          </Button>
        </Link>
      </div>

      <FilterTabs
        ariaLabel="Filter requests by status"
        activeId={filter}
        onChange={setFilter}
        items={[
          {
            id: "all",
            label: locale === "bn" ? "সবগুলো" : "All",
            count: requests.length,
          },
          {
            id: "pending_review",
            label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
            count: requests.filter((r) => r.status === "pending_review").length,
          },
          {
            id: "active",
            label: locale === "bn" ? "অনুমোদিত / চলমান" : "Active",
            count: requests.filter((r) =>
              ["approved", "matched", "in_progress"].includes(r.status)
            ).length,
          },
          {
            id: "fulfilled",
            label: locale === "bn" ? "সম্পন্ন" : "Fulfilled",
            count: requests.filter((r) => r.status === "fulfilled").length,
          },
        ]}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center">
          <p className="font-heading text-lg font-bold text-ink">
            {locale === "bn"
              ? "এই বিভাগে কোনো অনুরোধ পাওয়া যায়নি"
              : "No requests found in this status"}
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            {locale === "bn"
              ? "নতুন অনুরোধ জমা দিলে তা অ্যাডমিন যাচাইয়ের পর প্রকাশিত হবে।"
              : "Submit a new request to start receiving verified community support."}
          </p>
          <div className="mt-5">
            <Link href="/dashboard/citizen/requests/new">
              <Button variant="primary" size="sm">
                {locale === "bn" ? "নতুন অনুরোধ তৈরি করুন" : "Create Request"}
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((req) => {
            const st = getRequestStatusMeta(req.status, locale);
            const z = zoneMap[req.zone_id];
            const dateLabel = new Date(req.created_at).toLocaleDateString(
              locale === "bn" ? "bn-BD" : "en-US",
              { year: "numeric", month: "short", day: "numeric" }
            );

            return (
              <Card key={req.id} interactive className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <Badge tone="sage">{dict.categories[req.category]}</Badge>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </CardHeader>
                  <CardTitle>{req.title}</CardTitle>
                  <CardContent className="mt-2 line-clamp-2">
                    {req.description}
                  </CardContent>
                </div>

                <CardFooter className="mt-5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} weight="fill" aria-hidden="true" />
                      {z ? (locale === "bn" ? z.name_bn : z.name_en) : req.zone_id}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarBlank size={14} aria-hidden="true" />
                      {dateLabel}
                    </span>
                  </div>
                  <Link href={`/dashboard/citizen/requests/${req.id}`}>
                    <Button size="sm" variant="primary">
                      {locale === "bn" ? "বিস্তারিত" : "Details"}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
