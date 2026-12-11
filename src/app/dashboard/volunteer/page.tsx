import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Handshake,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { getDictionary } from "@/lib/i18n";
import { getVolunteerOverviewData } from "@/lib/data/volunteer";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { getOfferStatusMeta } from "@/components/citizen/StatusLabels";
import { AnimatedStat } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function VolunteerOverviewPage() {
  const { profile, locale, stats, topMatches, recentOffers, hasError } =
    await getVolunteerOverviewData();
  const dict = getDictionary(locale);
  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone="success" icon={<ShieldCheck size={14} weight="fill" />}>
            {locale === "bn" ? "যাচাইকৃত স্বেচ্ছাসেবক" : "Verified Volunteer"}
          </Badge>
          <h1 className="mt-3 font-heading text-2xl font-bold text-ink sm:text-3xl">
            {locale === "bn"
              ? `স্বাগতম, ${profile.display_name}`
              : `Welcome, ${profile.display_name}`}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার দক্ষতা ও কর্মাঞ্চল অনুযায়ী প্রস্তাবিত অনুরোধগুলো দেখুন এবং সহায়তা সমন্বয় করুন।"
              : "Review deterministically matched requests in your zones and coordinate active deliveries."}
          </p>
        </div>
        <Link href="/dashboard/volunteer/requests">
          <Button variant="primary">
            <Compass size={18} weight="fill" aria-hidden="true" />
            <span>{locale === "bn" ? "অনুরোধ খুঁজুন" : "Discover Requests"}</span>
          </Button>
        </Link>
      </section>

      {hasError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-sand bg-surface p-4 text-sm text-ink-muted"
        >
          <WarningCircle size={20} className="shrink-0 text-moss" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "কিছু তথ্য লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে রিফ্রেশ করুন।"
              : "Some data could not be loaded. Please refresh."}
          </span>
        </div>
      )}

      <section aria-label="Volunteer statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <AnimatedStat
          value={stats.eligibleRequests}
          label={locale === "bn" ? "উপযুক্ত অনুরোধ" : "Eligible Requests"}
        />
        <AnimatedStat
          value={stats.pendingOffers}
          label={locale === "bn" ? "অপেক্ষমাণ প্রস্তাব" : "Pending Offers"}
        />
        <AnimatedStat
          value={stats.acceptedOffers}
          label={locale === "bn" ? "গৃহীত প্রস্তাব" : "Accepted Offers"}
        />
        <AnimatedStat
          value={stats.activeDeliveries}
          label={locale === "bn" ? "চলমান সহায়তা" : "Active Deliveries"}
        />
        <AnimatedStat
          value={stats.completedAssistance}
          label={locale === "bn" ? "সম্পন্ন সহায়তা" : "Completed"}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Compass size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "প্রস্তাবিত সহায়তা অনুরোধ" : "Suggested Eligible Requests"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/volunteer/requests"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {topMatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "আপনার বিভাগ ও কর্মাঞ্চলের সাথে সামঞ্জস্যপূর্ণ অনুমোদিত অনুরোধ এলে এখানে দেখা যাবে।"
                : "Approved requests matching your categories or zones will appear here."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {topMatches.map((req) => {
                const z = zoneMap[req.zone_id];
                return (
                  <li key={req.id}>
                    <Link
                      href={`/dashboard/volunteer/requests/${req.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas p-3.5 transition-colors hover:border-sage hover:bg-sand-soft/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold text-ink">
                          {req.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {dict.categories[req.category]} •{" "}
                          {z ? (locale === "bn" ? z.name_bn : z.name_en) : req.zone_id}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge tone="sage">Match {req.match.score}%</Badge>
                        <ArrowRight size={14} className="text-ink-muted" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Handshake size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক প্রস্তাবসমূহ" : "Recent Activity"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/volunteer/offers"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentOffers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "আপনি এখনো কোনো সহায়তা প্রস্তাব পাঠাননি।"
                : "You haven't submitted any support offers yet."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentOffers.map((offer) => {
                const st = getOfferStatusMeta(offer.status, locale);
                return (
                  <li key={offer.id}>
                    <Link
                      href={`/dashboard/volunteer/requests/${offer.request_id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas p-3.5 transition-colors hover:border-sage hover:bg-sand-soft/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold text-ink">
                          {offer.request?.title ?? "Help Request"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {offer.message}
                        </p>
                      </div>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
