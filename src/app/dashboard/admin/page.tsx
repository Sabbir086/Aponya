import Link from "next/link";
import {
  Buildings,
  CheckCircle,
  ClipboardText,
  EnvelopeSimple,
  Flag,
  Lightning,
  MapPin,
  ShieldCheck,
  Stack,
  Users,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { getAdminOverviewData } from "@/lib/data/admin";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { UserDistributionChart } from "@/components/admin/UserDistributionChart";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function AdminOverviewPage() {
  const { profile, locale, stats, recentLogs, hasError } =
    await getAdminOverviewData();

  const isSuperAdmin = Boolean(profile.is_super_admin);
  const assignedZone = profile.primary_zone_id
    ? DHAKA_OPERATIONAL_ZONES.find((z) => z.id === profile.primary_zone_id)
    : null;

  const statCards = [
    {
      label: locale === "bn" ? "অপেক্ষমাণ অনুরোধ" : "Pending Help Requests",
      value: stats.pendingRequests,
      icon: <EnvelopeSimple size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-sage-soft/55 text-moss",
    },
    {
      label:
        locale === "bn"
          ? "অপেক্ষমাণ কমিউনিটি প্রয়োজন"
          : "Pending Community Needs",
      value: stats.pendingNeeds,
      icon: <Flag size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-[#FEF3C7] text-[#92400E]",
    },
    {
      label: locale === "bn" ? "অপেক্ষমাণ স্বেচ্ছাসেবক" : "Pending Volunteers",
      value: stats.pendingVolunteers,
      icon: <UsersThree size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-sage-soft/55 text-moss",
    },
    {
      label: locale === "bn" ? "অপেক্ষমাণ সংস্থা" : "Pending Organizations",
      value: stats.pendingOrgs,
      icon: <Buildings size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-[#FEF3C7] text-[#92400E]",
    },
    {
      label: locale === "bn" ? "মোট ব্যবহারকারী" : "Total Users",
      value: stats.totalUsers,
      icon: <Users size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-sage-soft/55 text-moss",
    },
    {
      label: locale === "bn" ? "সক্রিয় কর্মসূচি" : "Active Aid Programs",
      value: stats.activePrograms,
      icon: <Stack size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-[#FEF3C7] text-[#92400E]",
    },
    {
      label: locale === "bn" ? "সফল সহায়তা" : "Completed Assistance",
      value: stats.fulfilledRequests,
      icon: <Lightning size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-[#FEF3C7] text-[#92400E]",
    },
    {
      label: locale === "bn" ? "যাচাইকৃত সংস্থা" : "Verified Organizations",
      value: stats.verifiedOrgsCount,
      icon: <CheckCircle size={22} weight="duotone" aria-hidden="true" />,
      toneClass: "bg-sage-soft/55 text-moss",
    },
  ];

  const distributionSlices = [
    {
      key: "citizen",
      label:
        locale === "bn" ? "নাগরিক / সহায়তাপ্রার্থী" : "Citizen / Help Seeker",
      count: stats.citizensCount,
      color: "#546B41",
    },
    {
      key: "volunteer",
      label: locale === "bn" ? "স্বেচ্ছাসেবক" : "Volunteer",
      count: stats.volunteersCount,
      color: "#E0A938",
    },
    {
      key: "organization",
      label: locale === "bn" ? "সংস্থা" : "Organization",
      count: stats.orgsCount,
      color: "#99AD7A",
    },
    {
      key: "admin",
      label: locale === "bn" ? "অ্যাডমিন" : "Admin",
      count: stats.adminsCount,
      color: "#768D61",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner with Subtle Dhaka Architectural Accent */}
      <section className="relative overflow-hidden rounded-2xl border border-sand bg-surface p-6 shadow-(--shadow-card) sm:p-7">
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="moss" icon={<ShieldCheck size={14} weight="fill" />}>
              {locale === "bn" ? "প্ল্যাটফর্ম প্রশাসন" : "Platform Administration"}
            </Badge>
            <Badge tone="sage" icon={<MapPin size={13} weight="fill" />}>
              {isSuperAdmin
                ? locale === "bn"
                  ? "সুপার অ্যাডমিন · সকল ৮টি অঞ্চল"
                  : "Super Admin · All Zones"
                : assignedZone
                  ? `${locale === "bn" ? assignedZone.name_bn : assignedZone.name_en}`
                  : locale === "bn"
                    ? "জোন অ্যাডমিন"
                    : "Zone Admin"}
            </Badge>
          </div>

          <h1 className="mt-3.5 font-heading text-2xl font-bold text-ink sm:text-3xl">
            {locale === "bn"
              ? `স্বাগতম, ${profile.display_name}`
              : `Welcome, ${profile.display_name}`}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {locale === "bn"
              ? "অনুরোধ পর্যালোচনা, স্বেচ্ছাসেবক ও সংস্থা যাচাইকরণ এবং প্ল্যাটফর্মের সামগ্রিক কার্যক্রম পরিচালনা করুন।"
              : "Review help requests, verify volunteers and organizations, and oversee platform-wide coordination."}
          </p>
          {assignedZone && !isSuperAdmin && (
            <p className="mt-1.5 text-xs font-medium text-moss">
              {locale === "bn"
                ? `দায়িত্বপ্রাপ্ত এলাকা: ${assignedZone.coverage_bn}`
                : `Assigned coverage: ${assignedZone.coverage_en}`}
            </p>
          )}
        </div>

        {/* Subtle Dhaka Landscape Silhouette (Decorative, Low-Contrast) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 hidden h-full w-80 overflow-hidden md:block"
        >
          <svg
            viewBox="0 0 360 170"
            fill="none"
            className="h-full w-full object-cover opacity-75"
            preserveAspectRatio="xMaxYMax slice"
          >
            <defs>
              <linearGradient id="dhakaFade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Soft greenery hills */}
            <path
              d="M40 170 Q130 118 220 142 T360 128 L360 170 Z"
              fill="#E8EFE0"
            />
            <path
              d="M110 170 Q210 132 300 148 T360 138 L360 170 Z"
              fill="#C7D5B5"
            />
            {/* Stylized Jatiya Sangsad Bhaban silhouette */}
            <g fill="#DCCCAC" opacity="0.85">
              <rect x="178" y="68" width="96" height="72" rx="4" />
              <rect x="196" y="48" width="60" height="92" rx="4" />
              <rect x="162" y="84" width="22" height="56" rx="2" />
              <rect x="268" y="84" width="22" height="56" rx="2" />
            </g>
            <g fill="#FFF8EC" opacity="0.9">
              <polygon points="226,64 218,86 234,86" />
              <circle cx="209" cy="78" r="5" />
              <circle cx="243" cy="78" r="5" />
              <rect x="219" y="102" width="14" height="38" rx="2" />
            </g>
            {/* Foreground tree canopies */}
            <circle cx="145" cy="128" r="24" fill="#99AD7A" opacity="0.6" />
            <circle cx="122" cy="140" r="18" fill="#546B41" opacity="0.4" />
            <circle cx="315" cy="126" r="26" fill="#99AD7A" opacity="0.55" />
            <circle cx="342" cy="138" r="20" fill="#546B41" opacity="0.35" />
            <rect x="0" y="0" width="360" height="170" fill="url(#dhakaFade)" />
          </svg>
        </div>
      </section>

      {hasError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-sand bg-surface p-4 text-sm text-ink-muted"
        >
          <WarningCircle
            size={20}
            className="shrink-0 text-moss"
            aria-hidden="true"
          />
          <span>
            {locale === "bn"
              ? "কিছু তথ্য লোড করতে সমস্যা হয়েছে।"
              : "Some platform metrics could not be loaded."}
          </span>
        </div>
      )}

      {/* 8 Statistic Cards */}
      <section
        aria-label="Moderation and platform statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            className="flex items-center gap-3.5 rounded-2xl border border-sand bg-surface p-4 shadow-2xs transition-colors hover:border-moss/40"
          >
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.toneClass}`}
            >
              {card.icon}
            </span>
            <div className="min-w-0">
              <p className="font-heading text-2xl font-bold leading-none text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-1.5 truncate text-xs font-medium text-ink-muted">
                {card.label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Lower Analytics Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Card — User Distribution Donut */}
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users size={20} className="text-moss" aria-hidden="true" />
              <CardTitle>
                {locale === "bn"
                  ? "ভূমিকা অনুযায়ী ব্যবহারকারী"
                  : "Users by Role"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/admin/users"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন →" : "View All →"}
            </Link>
          </CardHeader>

          <div className="mt-2">
            <UserDistributionChart
              total={stats.totalUsers}
              slices={distributionSlices}
              locale={locale}
            />
          </div>
        </Card>

        {/* Right Card — Recent Audit Logs */}
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardText
                size={20}
                className="text-moss"
                aria-hidden="true"
              />
              <CardTitle>
                {locale === "bn" ? "সাম্প্রতিক অডিট লগ" : "Recent Audit Logs"}
              </CardTitle>
            </div>
            <Link
              href="/dashboard/admin/audit-logs"
              className="text-xs font-semibold text-moss hover:underline"
            >
              {locale === "bn" ? "সব দেখুন →" : "View All →"}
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
                  className="flex items-center justify-between gap-3 rounded-xl border border-sand-soft bg-canvas/80 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft/55 text-moss">
                      <ShieldCheck
                        size={16}
                        weight="duotone"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {log.action}
                      </p>
                      <p className="truncate text-ink-muted">
                        {log.actor_name} · {log.target_type}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                    {new Date(log.created_at).toLocaleDateString(
                      locale === "bn" ? "bn-BD" : "en-US",
                      {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      }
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
