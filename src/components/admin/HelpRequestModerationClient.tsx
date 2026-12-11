"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { moderateHelpRequestAction } from "@/app/actions/admin";
import { getRequestStatusMeta } from "@/components/citizen/StatusLabels";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory, RequestStatus, UrgencyLevel } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { FormField, Input, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

interface AdminRequestItem {
  id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  urgency: UrgencyLevel;
  beneficiary_count: number;
  status: RequestStatus;
  moderation_note: string | null;
  created_at: string;
  requester_name: string;
}

export function HelpRequestModerationClient({
  requests,
  locale,
}: {
  requests: AdminRequestItem[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [tab, setTab] = React.useState("pending_review");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<{
    item: AdminRequestItem;
    decision: "approved" | "rejected" | "fulfilled";
  } | null>(null);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      if (tab !== "all" && r.status !== tab) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.requester_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [requests, tab, query]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    const res = await moderateHelpRequestAction({
      request_id: selected.item.id,
      decision: selected.decision,
      moderation_note: note,
    });
    setBusy(false);

    if (!res.ok) {
      showToast(res.error ?? "Moderation failed", "error");
      return;
    }

    showToast(
      selected.decision === "approved"
        ? locale === "bn"
          ? "অনুরোধটি অনুমোদিত হয়েছে"
          : "Help request approved"
        : selected.decision === "fulfilled"
          ? locale === "bn"
            ? "অনুরোধটি সম্পন্ন হিসেবে চিহ্নিত হয়েছে"
            : "Help request marked completed"
          : locale === "bn"
            ? "অনুরোধটি প্রত্যাখ্যাত হয়েছে"
            : "Help request rejected",
      selected.decision === "rejected" ? "info" : "success"
    );
    setSelected(null);
    setNote("");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "সহায়তা অনুরোধ মডারেশন" : "Help Request Moderation"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "পাবলিক ডিরেক্টরিতে প্রকাশের আগে নাগরিকদের অনুরোধ যাচাই ও অনুমোদন করুন।"
            : "Review and approve Citizen Help Requests before public publication."}
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs
          ariaLabel="Filter moderation queue"
          activeId={tab}
          onChange={setTab}
          items={[
            {
              id: "pending_review",
              label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
              count: requests.filter((r) => r.status === "pending_review").length,
            },
            {
              id: "approved",
              label: locale === "bn" ? "অনুমোদিত" : "Approved",
              count: requests.filter((r) => r.status === "approved").length,
            },
            {
              id: "fulfilled",
              label: locale === "bn" ? "সম্পন্ন" : "Completed",
              count: requests.filter((r) => r.status === "fulfilled").length,
            },
            {
              id: "rejected",
              label: locale === "bn" ? "প্রত্যাখ্যাত" : "Rejected",
              count: requests.filter((r) => r.status === "rejected").length,
            },
            { id: "all", label: locale === "bn" ? "সব" : "All", count: requests.length },
          ]}
        />

        <div className="relative sm:w-64">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            aria-label="Search requests"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === "bn" ? "খুঁজুন..." : "Search..."}
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এই তালিকায় কোনো অনুরোধ নেই।"
            : "No help requests in this queue."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((req) => {
            const st = getRequestStatusMeta(req.status, locale);
            const z = zoneMap[req.zone_id];
            const canModerate =
              req.status === "pending_review" || req.status === "rejected";
            const canComplete =
              req.status === "approved" ||
              req.status === "matched" ||
              req.status === "in_progress";
            return (
              <Card key={req.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <Badge tone="sage">{dict.categories[req.category]}</Badge>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </CardHeader>
                  <CardTitle>{req.title}</CardTitle>
                  <CardContent className="mt-2">{req.description}</CardContent>
                  <p className="mt-3 text-xs text-ink-muted">
                    <MapPin size={13} weight="fill" className="mr-1 inline" aria-hidden="true" />
                    {z ? (locale === "bn" ? z.name_bn : z.name_en) : req.zone_id} •{" "}
                    {req.requester_name} • {req.beneficiary_count}{" "}
                    {locale === "bn" ? "জন" : "people"}
                  </p>
                </div>

                {(canModerate || canComplete) && (
                  <CardFooter className="mt-4">
                    <span className="text-xs text-ink-muted">
                      {dict.urgency[req.urgency]}
                    </span>
                    <div className="flex gap-2">
                      {canModerate && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected({ item: req, decision: "rejected" });
                              setNote("");
                            }}
                          >
                            {locale === "bn" ? "প্রত্যাখ্যান" : "Reject"}
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setSelected({ item: req, decision: "approved" });
                              setNote("");
                            }}
                          >
                            {locale === "bn" ? "অনুমোদন" : "Approve"}
                          </Button>
                        </>
                      )}
                      {canComplete && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setSelected({ item: req, decision: "fulfilled" });
                            setNote("");
                          }}
                        >
                          {locale === "bn"
                            ? "সম্পন্ন হিসেবে চিহ্নিত করুন"
                            : "Mark Completed"}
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

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected?.decision === "approved"
            ? locale === "bn"
              ? "অনুরোধ অনুমোদন নিশ্চিত করুন"
              : "Approve Help Request"
            : selected?.decision === "fulfilled"
              ? locale === "bn"
                ? "সহায়তা সম্পন্ন নিশ্চিত করুন"
                : "Mark Help Request Completed"
              : locale === "bn"
                ? "অনুরোধ প্রত্যাখ্যান করুন"
                : "Reject Help Request"
        }
        description={selected?.item.title}
      >
        <form onSubmit={handleConfirm} className="flex flex-col gap-4">
          <FormField
            id="mod-note"
            label={locale === "bn" ? "মডারেশন নোট (ঐচ্ছিক)" : "Moderation Note"}
          >
            <Textarea
              id="mod-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelected(null)}>
              {locale === "bn" ? "বাতিল" : "Cancel"}
            </Button>
            <Button
              type="submit"
              variant={selected?.decision === "rejected" ? "destructive" : "primary"}
              loading={busy}
            >
              {locale === "bn" ? "নিশ্চিত করুন" : "Confirm"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
