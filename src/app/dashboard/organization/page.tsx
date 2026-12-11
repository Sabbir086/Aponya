import Link from "next/link";
import {
  ArrowRight,
  ClipboardText,
  PlusCircle,
  ShieldCheck,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { getDictionary } from "@/lib/i18n";
import { getOrgOverviewData } from "@/lib/data/organization";
import { AnimatedStat } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function OrganizationOverviewPage() {
  const {
    profile,
    orgProfile,
    locale,
    stats,
    recentPrograms,
    recentApplications,
    hasError,
  } = await getOrgOverviewData();
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success" icon={<ShieldCheck size={14} weight="fill" />}>
              {locale === "bn" ? "যাচাইকৃত সংস্থা" : "Verified Organization"}
            </Badge>
            <Badge tone="sage">{dict.orgTypes[orgProfile.org_type]}</Badge>
          </div>
          <h1 className="mt-3 font-heading text-2xl font-bold text-ink sm:text-3xl">
            {profile.display_name}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "সহায়তা কর্মসূচি, সুবিধাভোগী আবেদন এবং কমিউনিটি প্রয়োজন সমন্বয় করুন।"
              : "Manage Aid Programs, review beneficiary applications, and pledge to Community Needs."}
          </p>
        </div>
        <Link href="/dashboard/organization/programs/new">
          <Button variant="primary">
            <PlusCircle size={18} weight="fill" aria-hidden="true" />
            <span>{locale === "bn" ? "নতুন কর্মসূচি" : "Create Program"}</span>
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
              ? "কিছু তথ্য লোড করতে সমস্যা হয়েছে।"
              : "Some dashboard data could not be loaded."}
          </span>
        </div>
      )}

      <section aria-label="Organization statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <AnimatedStat
          value={stats.activeCommunityNeeds}
          label={locale === "bn" ? "প্রকাশিত কমিউনিটি প্রয়োজন" : "Published Needs"}
        />
        <AnimatedStat
          value={stats.activeAidPrograms}
          label={locale === "bn" ? "সক্রিয় কর্মসূচি" : "Active Programs"}
        />
        <AnimatedStat
          value={stats.pendingApplications}
          label={locale === "bn" ? "অপেক্ষমাণ আবেদন" : "Pending Apps"}
        />
        <AnimatedStat
          value={stats.approvedBeneficiaries}
          label={locale === "bn" ? "অনুমোদিত উপকৃত" : "Approved Slots"}
        />
        <AnimatedStat
          value={stats.remainingCapacity}
          label={locale === "bn" ? "অবশিষ্ট সক্ষমতা" : "Remaining Slots"}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardText size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক কর্মসূচিসমূহ" : "Recent Aid Programs"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/organization/programs"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentPrograms.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "আপনার সংস্থা এখনো কোনো সহায়তা কর্মসূচি তৈরি করেনি।"
                : "Your organization hasn't created any Aid Programs yet."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentPrograms.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/dashboard/organization/programs/${p.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas p-3.5 transition-colors hover:border-sage"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-bold text-ink">
                        {p.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {dict.categories[p.category]} • {p.capacity_used}/{p.capacity_total}{" "}
                        {locale === "bn" ? "স্লট ব্যবহৃত" : "slots used"}
                      </p>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-ink-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <UsersThree size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক আবেদনসমূহ" : "Recent Applications"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/organization/applications"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন" : "View All"}
            </Link>
          </CardHeader>

          {recentApplications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand bg-canvas p-6 text-center text-sm text-ink-muted">
              {locale === "bn"
                ? "নাগরিকদের আবেদন এখানে দেখা যাবে।"
                : "Citizen applications to your Aid Programs will appear here."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentApplications.map((app) => (
                <li
                  key={app.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-ink">
                      {app.applicant?.display_name ?? "Citizen"} ({app.requested_beneficiaries})
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {app.program?.title}
                    </p>
                  </div>
                  <Badge tone={app.status === "approved" ? "success" : app.status === "pending" ? "warning" : "neutral"}>
                    {app.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
