"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { toggleZoneEnabledAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

interface ZoneSettingRow {
  id: string;
  name_en: string;
  name_bn: string;
  coverage_en: string;
  coverage_bn: string;
  is_enabled: boolean;
  display_order: number;
}

export function AdminSettingsClient({
  zones,
  locale,
}: {
  zones: ZoneSettingRow[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function handleToggle(z: ZoneSettingRow) {
    setBusyId(z.id);
    const res = await toggleZoneEnabledAction({
      zone_id: z.id,
      is_enabled: !z.is_enabled,
    });
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Failed to update zone", "error");
      return;
    }
    showToast(
      `${locale === "bn" ? z.name_bn : z.name_en} ${
        !z.is_enabled ? "enabled" : "disabled"
      }`,
      "success"
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "প্ল্যাটফর্ম ও কর্মাঞ্চল সেটিংস" : "Platform & Zone Settings"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {dict.zoneDisclaimer}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {zones.map((z) => (
          <Card key={z.id} className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold text-ink">
                  {z.display_order}. {locale === "bn" ? z.name_bn : z.name_en}
                </span>
                <Badge tone={z.is_enabled ? "success" : "neutral"}>
                  {z.is_enabled
                    ? locale === "bn"
                      ? "সক্রিয়"
                      : "Enabled"
                    : locale === "bn"
                    ? "নিষ্ক্রিয়"
                    : "Disabled"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {locale === "bn" ? z.coverage_bn : z.coverage_en}
              </p>
            </div>
            <Button
              size="sm"
              variant={z.is_enabled ? "outline" : "primary"}
              loading={busyId === z.id}
              onClick={() => handleToggle(z)}
            >
              {z.is_enabled
                ? locale === "bn"
                  ? "বন্ধ করুন"
                  : "Disable"
                : locale === "bn"
                ? "চালু করুন"
                : "Enable"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
