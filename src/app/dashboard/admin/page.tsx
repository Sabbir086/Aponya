import Link from "next/link";
import {
  ClipboardText,
  ShieldCheck,
  Users,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { getAdminOverviewData } from "@/lib/data/admin";
import { AnimatedStat } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function AdminOverviewPage() {
  const { profile, locale, stats, recentLogs, hasError } =
    await getAdminOverviewData();

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-2xl border border-sand bg-surface p-6">
        <Badge tone="moss" icon={<ShieldCheck size={14} weight="fill" />}>
          {locale === "bn" ? "প্ল্যাটফর্ম প্রশাসন" : "Platform Administration"}
        </Badge>
        <h1 className="mt-3 font-heading text-2xl font-bold text-ink sm:text-3xl">
          {locale === "bn"
            ? `স্বাগতম, ${profile.display_name}`
            : `Welcome, ${profile.display_name}`}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "অনুরোধ মডারেশন, স্বেচ্ছাসেবক ও সংস্থা যাচাইকরণ এবং প্ল্যাটফর্মের সামগ্রিক কার্যক্রম পরিচালনা করুন।"
            : "Moderate requests, verify volunteers and organizations, and monitor platform integrity."}
        </p>
      </section>

      {hasError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-sand bg-surface p-4 text-sm text-ink-muted"
        >
          <WarningCircle size={20} className="shrink-0 text-moss" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "কিছু তথ্য লোড করতে সমস্যা হয়েছে।"
              : "Some platform metrics could not be loaded."}
          </span>
        </div>
      )}

      <section aria-label="Moderation and platform statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AnimatedStat
          value={stats.pendingRequests}
          label={locale === "bn" ? "অপেক্ষমাণ অনুরোধ" : "Pending Requests"}
        />
        <AnimatedStat
          value={stats.pendingNeeds}
          label={locale === "bn" ? "অপেক্ষমাণ কমিউনিটি প্রয়োজন" : "Pending Needs"}
        />
        <AnimatedStat
          value={stats.pendingVolunteers}
          label={locale === "bn" ? "অপেক্ষমাণ স্বেচ্ছাসেবক" : "Pending Volunteers"}
        />
        <AnimatedStat
          value={stats.pendingOrgs}
          label={locale === "bn" ? "অপেক্ষমাণ সংস্থা" : "Pending Organizations"}
        />
        <AnimatedStat
          value={stats.totalUsers}
          label={locale === "bn" ? "মোট ব্যবহারকারী" : "Total Users"}
        />
        <AnimatedStat
          value={stats.activePrograms}
          label={locale === "bn" ? "সক্রিয় কর্মসূচি" : "Active Programs"}
        />
        <AnimatedStat
          value={stats.fulfilledRequests}
          label={locale === "bn" ? "সম্পন্ন সহায়তা" : "Fulfilled Requests"}
        />
        <AnimatedStat
          value={stats.orgsCount}
          label={locale === "bn" ? "নিবন্ধিত সংস্থা" : "Organizations"}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "ভূমিকা অনুযায়ী ব্যবহারকারী" : "Users by Role"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/admin/users"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-canvas p-3">
              <p className="font-heading text-xl font-bold text-ink">
                {stats.citizensCount}
              </p>
              <p className="text-xs text-ink-muted">
                {locale === "bn" ? "নাগরিক" : "Citizens"}
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-3">
              <p className="font-heading text-xl font-bold text-ink">
                {stats.volunteersCount}
              </p>
              <p className="text-xs text-ink-muted">
                {locale === "bn" ? "স্বেচ্ছাসেবক" : "Volunteers"}
              </p>
            </div>
            <div className="rounded-xl bg-canvas p-3">
              <p className="font-heading text-xl font-bold text-ink">
                {stats.orgsCount}
              </p>
              <p className="text-xs text-ink-muted">
                {locale === "bn" ? "সংস্থা" : "Organizations"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardText size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক অডিট লগ" : "Recent Audit Activity"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/admin/audit-logs"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentLogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "এখনো কোনো প্রশাসনিক কার্যক্রম নথিভুক্ত হয়নি।"
                : "No administrative audit logs yet."}
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {log.action}
                    </p>
                    <p className="truncate text-ink-muted">
                      {log.actor_name} • {log.target_type}
                    </p>
                  </div>
                  <span className="shrink-0 text-ink-muted">
                    {new Date(log.created_at).toLocaleDateString(
                      locale === "bn" ? "bn-BD" : "en-US"
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
