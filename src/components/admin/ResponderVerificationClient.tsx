"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { verifyResponderAccountAction } from "@/app/actions/admin";
import type { HelpCategory, OrgType, VerificationStatus } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { FormField, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export interface VerificationItem {
  id: string;
  display_name: string;
  verification_status: VerificationStatus;
  verification_note: string | null;
  categories: HelpCategory[];
  // Volunteer fields
  nid_or_ref_note?: string | null;
  bio?: string | null;
  // Organization fields
  org_type?: OrgType;
  org_name_bn?: string | null;
  registration_no?: string | null;
  description?: string | null;
}

export function ResponderVerificationClient({
  kind,
  items,
  locale,
}: {
  kind: "volunteer" | "organization";
  items: VerificationItem[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [tab, setTab] = React.useState("pending");
  const [selected, setSelected] = React.useState<{
    item: VerificationItem;
    decision: "verified" | "rejected" | "suspended";
  } | null>(null);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (tab === "all") return items;
    return items.filter((i) => i.verification_status === tab);
  }, [items, tab]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    const res = await verifyResponderAccountAction({
      user_id: selected.item.id,
      decision: selected.decision,
      verification_note: note,
    });
    setBusy(false);

    if (!res.ok) {
      showToast(res.error ?? "Verification failed", "error");
      return;
    }

    showToast(`Account marked ${selected.decision}`, "success");
    setSelected(null);
    setNote("");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {kind === "volunteer"
            ? locale === "bn"
              ? "স্বেচ্ছাসেবক যাচাইকরণ"
              : "Volunteer Verification"
            : locale === "bn"
            ? "সংস্থা যাচাইকরণ"
            : "Organization Verification"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "তথ্য ও রেফারেন্স পরীক্ষা করে অ্যাকাউন্ট যাচাই বা প্রত্যাখ্যান করুন।"
            : "Manually review credentials and approve or reject accounts."}
        </p>
      </div>

      <FilterTabs
        ariaLabel="Filter verification queue"
        activeId={tab}
        onChange={setTab}
        items={[
          {
            id: "pending",
            label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
            count: items.filter((i) => i.verification_status === "pending").length,
          },
          {
            id: "verified",
            label: locale === "bn" ? "যাচাইকৃত" : "Verified",
            count: items.filter((i) => i.verification_status === "verified").length,
          },
          {
            id: "rejected",
            label: locale === "bn" ? "প্রত্যাখ্যাত" : "Rejected",
            count: items.filter((i) => i.verification_status === "rejected").length,
          },
          { id: "all", label: locale === "bn" ? "সব" : "All", count: items.length },
        ]}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn" ? "কোনো অ্যাকাউন্ট নেই।" : "No accounts in this status."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div>
                    <CardTitle>{item.display_name}</CardTitle>
                    {item.org_type && (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {dict.orgTypes[item.org_type]}
                        {item.registration_no && ` • Reg: ${item.registration_no}`}
                      </p>
                    )}
                    {item.nid_or_ref_note && (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Ref: {item.nid_or_ref_note}
                      </p>
                    )}
                  </div>
                  <Badge
                    tone={
                      item.verification_status === "verified"
                        ? "success"
                        : item.verification_status === "pending"
                        ? "warning"
                        : "critical"
                    }
                  >
                    {item.verification_status}
                  </Badge>
                </CardHeader>

                {(item.bio || item.description) && (
                  <p className="text-sm text-ink-muted">
                    {item.bio || item.description}
                  </p>
                )}

                {item.categories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.categories.map((c) => (
                      <Badge key={c} tone="neutral">
                        {dict.categories[c]}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <CardFooter className="mt-4">
                <span className="text-xs text-ink-muted">
                  {item.verification_note ?? ""}
                </span>
                <div className="flex flex-wrap gap-2">
                  {item.verification_status !== "verified" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setSelected({ item, decision: "verified" });
                        setNote("");
                      }}
                    >
                      {locale === "bn" ? "যাচাই করুন" : "Verify"}
                    </Button>
                  )}
                  {item.verification_status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelected({ item, decision: "rejected" });
                        setNote("");
                      }}
                    >
                      {locale === "bn" ? "প্রত্যাখ্যান" : "Reject"}
                    </Button>
                  )}
                  {item.verification_status === "verified" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelected({ item, decision: "suspended" });
                        setNote("");
                      }}
                    >
                      {locale === "bn" ? "স্থগিত" : "Suspend"}
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Confirm ${selected?.decision ?? ""}`}
        description={selected?.item.display_name}
      >
        <form onSubmit={handleConfirm} className="flex flex-col gap-4">
          <FormField
            id="ver-note"
            label={locale === "bn" ? "যাচাইকরণ নোট" : "Verification Note"}
          >
            <Textarea
              id="ver-note"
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
              variant={selected?.decision === "verified" ? "primary" : "destructive"}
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
