"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { moderateProgramStatusAction } from "@/app/actions/admin";
import type { HelpCategory } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

interface AdminProgramItem {
  id: string;
  title: string;
  category: HelpCategory;
  capacity_total: number;
  capacity_used: number;
  schedule_text: string;
  status: "active" | "paused" | "completed" | "suspended";
  org_name: string;
}

export function AdminProgramsClient({
  programs,
  locale,
}: {
  programs: AdminProgramItem[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function toggleSuspend(p: AdminProgramItem) {
    const decision = p.status === "suspended" ? "active" : "suspended";
    setBusyId(p.id);
    const res = await moderateProgramStatusAction({ program_id: p.id, decision });
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Action failed", "error");
      return;
    }
    showToast(`Program ${decision}`, "success");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "সহায়তা কর্মসূচি পর্যবেক্ষণ" : "Aid Program Oversight"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "সংস্থাগুলোর প্রকাশিত কর্মসূচির সক্ষমতা ও অবস্থা পর্যবেক্ষণ করুন।"
            : "Platform-wide visibility into Organization Aid Programs and capacity usage."}
        </p>
      </div>

      {programs.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn" ? "কোনো কর্মসূচি নেই।" : "No Aid Programs found."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <div>
                  <CardTitle>{p.title}</CardTitle>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {p.org_name} • {dict.categories[p.category]}
                  </p>
                </div>
                <Badge
                  tone={
                    p.status === "active"
                      ? "success"
                      : p.status === "suspended"
                      ? "critical"
                      : "neutral"
                  }
                >
                  {p.status}
                </Badge>
              </CardHeader>
              <p className="text-xs text-ink-muted">
                {locale === "bn" ? "সক্ষমতা:" : "Capacity:"}{" "}
                <strong className="text-ink">
                  {p.capacity_used} / {p.capacity_total}
                </strong>{" "}
                • {p.schedule_text}
              </p>
              <CardFooter className="mt-4">
                <span className="text-xs text-ink-muted" />
                {(p.status === "active" || p.status === "suspended") && (
                  <Button
                    size="sm"
                    variant="outline"
                    loading={busyId === p.id}
                    onClick={() => toggleSuspend(p)}
                  >
                    {p.status === "suspended"
                      ? locale === "bn"
                        ? "পুনরায় সক্রিয় করুন"
                        : "Reinstate"
                      : locale === "bn"
                      ? "স্থগিত করুন"
                      : "Suspend"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
