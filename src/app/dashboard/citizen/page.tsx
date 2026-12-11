import Link from "next/link";
import {
  ArrowRight,
  ClipboardText,
  Handshake,
  PlusCircle,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { getDictionary } from "@/lib/i18n";
import { getCitizenOverviewData } from "@/lib/data/citizen";
import {
  getOfferStatusMeta,
  getRequestStatusMeta,
} from "@/components/citizen/StatusLabels";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { AnimatedStat } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function CitizenOverviewPage() {
  const { profile, locale, stats, recentRequests, recentOffers, hasError } =
    await getCitizenOverviewData();
  const dict = getDictionary(locale);
  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            {locale === "bn"
              ? `স্বাগতম, ${profile.display_name}`
              : `Welcome, ${profile.display_name}`}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার সহায়তা অনুরোধের অবস্থা, স্বেচ্ছাসেবকের প্রস্তাব ও নিরাপদ যোগাযোগ এখান থেকে পরিচালনা করুন।"
              : "Track your help requests, review volunteer offers, and coordinate support safely."}
          </p>
        </div>
        <Link href="/dashboard/citizen/requests/new">
          <Button variant="primary" size="md">
            <PlusCircle size={18} weight="fill" aria-hidden="true" />
            <span>
              {locale === "bn" ? "নতুন সহায়তা অনুরোধ" : "Create Help Request"}
            </span>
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
              : "Some dashboard data could not be loaded. Please refresh."}
          </span>
        </div>
      )}

      {/* Live Statistics */}
      <section aria-label="Request statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AnimatedStat
          value={stats.total}
          label={locale === "bn" ? "মোট অনুরোধ" : "Total Requests"}
        />
        <AnimatedStat
          value={stats.pendingReview}
          label={locale === "bn" ? "যাচাইয়ের অপেক্ষায়" : "Pending Review"}
        />
        <AnimatedStat
          value={stats.activeOrMatched}
          label={locale === "bn" ? "সক্রিয় / চলমান" : "Active / Matched"}
        />
        <AnimatedStat
          value={stats.fulfilled}
          label={locale === "bn" ? "সম্পন্ন সহায়তা" : "Fulfilled"}
        />
      </section>

      {/* Recent Requests & Recent Offers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardText size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক অনুরোধসমূহ" : "Recent Help Requests"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/citizen/requests"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentRequests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              <p>
                {locale === "bn"
                  ? "আপনি এখনো কোনো সহায়তা অনুরোধ জমা দেননি।"
                  : "You haven't submitted any help requests yet."}
              </p>
              <Link href="/dashboard/citizen/requests/new" className="mt-3 inline-block">
                <Button size="sm" variant="primary">
                  {locale === "bn" ? "প্রথম অনুরোধ তৈরি করুন" : "Create First Request"}
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentRequests.map((req) => {
                const st = getRequestStatusMeta(req.status, locale);
                const z = zoneMap[req.zone_id];
                return (
                  <li key={req.id}>
                    <Link
                      href={`/dashboard/citizen/requests/${req.id}`}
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
                        <Badge tone={st.tone}>{st.label}</Badge>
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
                {locale === "bn" ? "সাম্প্রতিক সহায়তা প্রস্তাব" : "Recent Volunteer Offers"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/citizen/offers"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentOffers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "আপনার অনুমোদিত অনুরোধে কোনো স্বেচ্ছাসেবক প্রস্তাব এলে এখানে দেখা যাবে।"
                : "Volunteer or organization offers on your approved requests will appear here."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentOffers.map((offer) => {
                const st = getOfferStatusMeta(offer.status, locale);
                return (
                  <li key={offer.id}>
                    <Link
                      href={`/dashboard/citizen/requests/${offer.request_id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas p-3.5 transition-colors hover:border-sage hover:bg-sand-soft/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold text-ink">
                          {offer.responder?.display_name ?? "Responder"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {offer.request_title}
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
