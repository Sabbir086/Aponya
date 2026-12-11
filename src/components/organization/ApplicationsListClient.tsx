"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SupportedLocale } from "@/lib/i18n";
import type { OrgApplicationRow } from "@/lib/data/organization";
import {
  cancelProgramApplicationByOrgAction,
  reviewProgramApplicationAction,
} from "@/app/actions/organization";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { useToast } from "@/components/ui/Toast";

export function ApplicationsListClient({
  applications,
  locale,
}: {
  applications: OrgApplicationRow[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = React.useState("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    if (tab === "all") return applications;
    return applications.filter((a) => a.status === tab);
  }, [applications, tab]);

  async function handleReview(
    id: string,
    decision: "approved" | "waitlisted" | "declined"
  ) {
    setBusyId(id);
    const res = await reviewProgramApplicationAction(id, decision);
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Review failed", "error");
      return;
    }
    showToast(`Application ${decision}`, "success");
    router.refresh();
  }

  async function handleCancel(id: string) {
    setBusyId(id);
    const res = await cancelProgramApplicationByOrgAction(id);
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Cancellation failed", "error");
      return;
    }
    showToast(
      locale === "bn"
        ? "আবেদন বাতিল হয়েছে এবং সক্ষমতা মুক্ত হয়েছে"
        : "Application cancelled and capacity released",
      "info"
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "কর্মসূচির আবেদনসমূহ" : "Program Applications"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "আবেদন অনুমোদন, ওয়েটলিস্ট, প্রত্যাখ্যান বা বাতিল করুন (সক্ষমতা ডেটাবেস স্তরে সুরক্ষিত)।"
            : "Review applications using atomic database capacity locking."}
        </p>
      </div>

      <FilterTabs
        ariaLabel="Filter applications"
        activeId={tab}
        onChange={setTab}
        items={[
          { id: "all", label: locale === "bn" ? "সব" : "All", count: applications.length },
          {
            id: "pending",
            label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
            count: applications.filter((a) => a.status === "pending").length,
          },
          {
            id: "approved",
            label: locale === "bn" ? "অনুমোদিত" : "Approved",
            count: applications.filter((a) => a.status === "approved").length,
          },
          {
            id: "waitlisted",
            label: locale === "bn" ? "অপেক্ষমাণ তালিকা" : "Waitlisted",
            count: applications.filter((a) => a.status === "waitlisted").length,
          },
          {
            id: "cancelled",
            label: locale === "bn" ? "বাতিল" : "Cancelled",
            count: applications.filter((a) => a.status === "cancelled").length,
          },
        ]}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এই অবস্থায় কোনো আবেদন নেই।"
            : "No applications in this status."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((app) => (
            <Card key={app.id} className="flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div>
                    <CardTitle>
                      {app.applicant?.display_name ?? "Citizen"} (
                      {app.requested_beneficiaries}{" "}
                      {locale === "bn" ? "জন" : "beneficiaries"})
                    </CardTitle>
                    {app.program && (
                      <Link
                        href={`/dashboard/organization/programs/${app.program.id}`}
                        className="mt-0.5 block text-xs font-semibold text-moss hover:underline"
                      >
                        {app.program.title} ({app.program.capacity_used}/
                        {app.program.capacity_total})
                      </Link>
                    )}
                  </div>
                  <Badge
                    tone={
                      app.status === "approved"
                        ? "success"
                        : app.status === "pending"
                        ? "warning"
                        : app.status === "cancelled" || app.status === "declined"
                        ? "critical"
                        : "neutral"
                    }
                  >
                    {app.status}
                  </Badge>
                </CardHeader>
                {app.note && (
                  <p className="text-sm text-ink-muted">{app.note}</p>
                )}
              </div>

              {(app.status === "pending" ||
                app.status === "approved" ||
                app.status === "waitlisted") && (
                <CardFooter className="mt-4">
                  <span className="text-xs text-ink-muted">
                    {new Date(app.created_at).toLocaleDateString(
                      locale === "bn" ? "bn-BD" : "en-US"
                    )}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {app.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          loading={busyId === app.id}
                          onClick={() => handleReview(app.id, "approved")}
                        >
                          {locale === "bn" ? "অনুমোদন" : "Approve"}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={busyId === app.id}
                          onClick={() => handleReview(app.id, "waitlisted")}
                        >
                          {locale === "bn" ? "ওয়েটলিস্ট" : "Waitlist"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          loading={busyId === app.id}
                          onClick={() => handleReview(app.id, "declined")}
                        >
                          {locale === "bn" ? "প্রত্যাখ্যান" : "Decline"}
                        </Button>
                      </>
                    )}
                    {(app.status === "approved" ||
                      app.status === "waitlisted") && (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busyId === app.id}
                        onClick={() => handleCancel(app.id)}
                      >
                        {locale === "bn"
                          ? "বাতিল ও স্লট মুক্ত করুন"
                          : "Cancel & Release"}
                      </Button>
                    )}
                  </div>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
