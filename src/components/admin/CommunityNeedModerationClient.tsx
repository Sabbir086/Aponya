"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { moderateCommunityNeedAction } from "@/app/actions/admin";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory, UrgencyLevel } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { useToast } from "@/components/ui/Toast";

interface AdminNeedItem {
  id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  locality_landmark: string;
  affected_households: number | null;
  urgency: UrgencyLevel;
  status: string;
  moderation_note: string | null;
  created_at: string;
  reporter_name: string;
}

export function CommunityNeedModerationClient({
  needs,
  locale,
}: {
  needs: AdminNeedItem[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);
  const [tab, setTab] = React.useState("pending_review");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    if (tab === "all") return needs;
    return needs.filter((n) => n.status === tab);
  }, [needs, tab]);

  async function handleAction(
    id: string,
    decision: "published" | "rejected" | "addressed"
  ) {
    setBusyId(id);
    const res = await moderateCommunityNeedAction({ need_id: id, decision });
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Action failed", "error");
      return;
    }
    showToast(`Community need ${decision}`, "success");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "কমিউনিটি প্রয়োজন মডারেশন" : "Community Need Moderation"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "এলাকাভিত্তিক কমিউনিটি প্রয়োজন প্রতিবেদন যাচাই ও প্রকাশ করুন।"
            : "Review and publish neighborhood-level Community Need Reports."}
        </p>
      </div>

      <FilterTabs
        ariaLabel="Filter community needs"
        activeId={tab}
        onChange={setTab}
        items={[
          {
            id: "pending_review",
            label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
            count: needs.filter((n) => n.status === "pending_review").length,
          },
          {
            id: "published",
            label: locale === "bn" ? "প্রকাশিত" : "Published",
            count: needs.filter((n) => n.status === "published").length,
          },
          {
            id: "rejected",
            label: locale === "bn" ? "প্রত্যাখ্যাত" : "Rejected",
            count: needs.filter((n) => n.status === "rejected").length,
          },
          { id: "all", label: locale === "bn" ? "সব" : "All", count: needs.length },
        ]}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn" ? "কোনো প্রতিবেদন নেই।" : "No community needs in this queue."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((n) => {
            const z = zoneMap[n.zone_id];
            return (
              <Card key={n.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <Badge tone="sage">{dict.categories[n.category]}</Badge>
                    <Badge tone={n.status === "published" ? "success" : n.status === "rejected" ? "critical" : "warning"}>
                      {n.status}
                    </Badge>
                  </CardHeader>
                  <CardTitle>{n.title}</CardTitle>
                  <CardContent className="mt-2">{n.description}</CardContent>
                  <p className="mt-2 text-xs text-ink-muted">
                    <MapPin size={13} weight="fill" className="mr-1 inline" aria-hidden="true" />
                    {z ? (locale === "bn" ? z.name_bn : z.name_en) : n.zone_id} •{" "}
                    {n.locality_landmark} • {n.reporter_name}
                  </p>
                </div>

                {(n.status === "pending_review" || n.status === "published") && (
                  <CardFooter className="mt-4">
                    <span className="text-xs text-ink-muted">
                      {dict.urgency[n.urgency]}
                    </span>
                    <div className="flex gap-2">
                      {n.status === "pending_review" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            loading={busyId === n.id}
                            onClick={() => handleAction(n.id, "rejected")}
                          >
                            {locale === "bn" ? "প্রত্যাখ্যান" : "Reject"}
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            loading={busyId === n.id}
                            onClick={() => handleAction(n.id, "published")}
                          >
                            {locale === "bn" ? "প্রকাশ করুন" : "Publish"}
                          </Button>
                        </>
                      )}
                      {n.status === "published" && (
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={busyId === n.id}
                          onClick={() => handleAction(n.id, "addressed")}
                        >
                          {locale === "bn" ? "সমাধানকৃত" : "Mark Addressed"}
                        </Button>
                      )}
                    </div>
                  </CardFooter>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
