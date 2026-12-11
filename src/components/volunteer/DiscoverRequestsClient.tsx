"use client";

import * as React from "react";
import Link from "next/link";
import { MagnifyingGlass, MapPin, Sparkle, Users } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { VolunteerDiscoverRequest } from "@/lib/data/volunteer";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { URGENCY_LEVELS } from "@/lib/validators/citizen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/FormControls";

export function DiscoverRequestsClient({
  requests,
  locale,
}: {
  requests: VolunteerDiscoverRequest[];
  locale: SupportedLocale;
}) {
  const dict = getDictionary(locale);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [zoneId, setZoneId] = React.useState("all");
  const [urgency, setUrgency] = React.useState("all");

  const zoneMap = React.useMemo(
    () => Object.fromEntries(DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])),
    []
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (zoneId !== "all" && r.zone_id !== zoneId) return false;
      if (urgency !== "all" && r.urgency !== urgency) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [requests, query, category, zoneId, urgency]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "সহায়তা অনুরোধ খুঁজুন" : "Discover Eligible Requests"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "আপনার বিভাগ ও কর্মাঞ্চলের সাথে সামঞ্জস্যপূর্ণ অ্যাডমিন-অনুমোদিত অনুরোধসমূহ (নির্ধারিত ম্যাচিং ইঞ্জিন দ্বারা সাজানো)।"
            : "Admin-approved requests eligible for your categories or operational zones, ranked deterministically."}
        </p>
      </div>

      {/* Filters */}
      <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            aria-label={locale === "bn" ? "অনুসন্ধান" : "Search requests"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === "bn" ? "শিরোনাম বা বিবরণ খুঁজুন..." : "Search title or description..."}
            className="pl-9"
          />
        </div>

        <Select
          aria-label={locale === "bn" ? "বিভাগ" : "Filter by category"}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব বিভাগ" : "All Categories"}</option>
          {HELP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {dict.categories[c]}
            </option>
          ))}
        </Select>

        <Select
          aria-label={locale === "bn" ? "কর্মাঞ্চল" : "Filter by zone"}
          value={zoneId}
          onChange={(e) => setZoneId(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব ঢাকা অঞ্চল" : "All Dhaka Zones"}</option>
          {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
            <option key={z.id} value={z.id}>
              {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
            </option>
          ))}
        </Select>

        <Select
          aria-label={locale === "bn" ? "জরুরি অবস্থা" : "Filter by urgency"}
          value={urgency}
          onChange={(e) => setUrgency(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব জরুরি অবস্থা" : "All Urgency Levels"}</option>
          {URGENCY_LEVELS.map((u) => (
            <option key={u} value={u}>
              {dict.urgency[u]}
            </option>
          ))}
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center">
          <p className="font-heading text-lg font-bold text-ink">
            {locale === "bn"
              ? "কোনো উপযুক্ত অনুরোধ পাওয়া যায়নি"
              : "No matching eligible requests found"}
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            {locale === "bn"
              ? "ফিল্টার পরিবর্তন করে দেখতে পারেন অথবা প্রোফাইলে আপনার কর্মাঞ্চল ও বিভাগ হালনাগাদ করুন।"
              : "Try adjusting your filters or updating your served zones and categories in Volunteer Profile."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((req) => {
            const z = zoneMap[req.zone_id];
            const reasons =
              locale === "bn" ? req.match.reasonsBn : req.match.reasonsEn;
            return (
              <Card key={req.id} interactive className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="moss">{dict.categories[req.category]}</Badge>
                      <Badge tone={req.urgency === "critical" ? "critical" : "warning"}>
                        {dict.urgency[req.urgency]}
                      </Badge>
                    </div>
                    <Badge tone="sage" icon={<Sparkle size={12} weight="fill" />}>
                      {req.match.score}%
                    </Badge>
                  </CardHeader>

                  <CardTitle>{req.title}</CardTitle>
                  <CardContent className="mt-2 line-clamp-2">
                    {req.description}
                  </CardContent>

                  {reasons.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {reasons.map((r) => (
                        <span
                          key={r}
                          className="rounded-lg bg-sand-soft/80 px-2.5 py-1 text-[11px] font-semibold text-ink"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <CardFooter className="mt-5">
                  <div className="flex flex-col text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      <MapPin size={13} weight="fill" aria-hidden="true" />
                      {z ? (locale === "bn" ? z.name_bn : z.name_en) : req.zone_id}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} aria-hidden="true" />
                      {req.requester_masked_name} • {req.beneficiary_count}{" "}
                      {locale === "bn" ? "জন" : "people"}
                    </span>
                  </div>
                  <Link href={`/dashboard/volunteer/requests/${req.id}`}>
                    <Button size="sm" variant="primary">
                      {req.existing_offer_status
                        ? locale === "bn"
                          ? "প্রস্তাব দেখুন"
                          : "View Offer"
                        : locale === "bn"
                        ? "বিস্তারিত ও প্রস্তাব"
                        : "Review & Offer"}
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
