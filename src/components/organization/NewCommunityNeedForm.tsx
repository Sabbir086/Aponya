"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { createCommunityNeedAction } from "@/app/actions/organization";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { URGENCY_LEVELS } from "@/lib/validators/citizen";
import { createCommunityNeedSchema } from "@/lib/validators/organization";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory, UrgencyLevel } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function NewCommunityNeedForm({
  defaultZoneId,
  locale,
}: {
  defaultZoneId: string;
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState<HelpCategory>("emergency_essentials");
  const [zoneId, setZoneId] = React.useState(defaultZoneId || "zone_01");
  const [landmark, setLandmark] = React.useState("");
  const [households, setHouseholds] = React.useState("");
  const [urgency, setUrgency] = React.useState<UrgencyLevel>("high");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createCommunityNeedSchema.safeParse({
      title,
      description,
      category,
      zone_id: zoneId,
      locality_landmark: landmark,
      affected_households: households ? Number(households) : undefined,
      urgency,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0] ?? "form");
        if (!errs[k]) errs[k] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    const res = await createCommunityNeedAction(parsed.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to submit report.");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    showToast(
      locale === "bn"
        ? "প্রতিবেদনটি অ্যাডমিন যাচাইয়ের জন্য জমা হয়েছে"
        : "Community need report submitted for Admin review",
      "success"
    );
    router.push("/dashboard/organization/needs");
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
        {locale === "bn" ? "অ্যাডমিন অনুমোদন সাপেক্ষ" : "Admin Moderation Required"}
      </Badge>
      <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
        {locale === "bn" ? "নতুন কমিউনিটি প্রয়োজন প্রতিবেদন" : "Report a Community Need"}
      </h1>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs text-[#991B1B]"
        >
          <WarningCircle size={16} weight="fill" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <FormField
          id="need-title"
          label={locale === "bn" ? "শিরোনাম" : "Title"}
          error={fieldErrors.title}
          required
        >
          <Input
            id="need-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            hasError={Boolean(fieldErrors.title)}
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="need-cat" label={locale === "bn" ? "বিভাগ" : "Category"} required>
            <Select
              id="need-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as HelpCategory)}
            >
              {HELP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {dict.categories[c]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="need-zone" label={locale === "bn" ? "কর্মাঞ্চল" : "Zone"} required>
            <Select
              id="need-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
            >
              {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
                <option key={z.id} value={z.id}>
                  {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            id="need-landmark"
            label={locale === "bn" ? "এলাকা / ল্যান্ডমার্ক" : "Locality Landmark"}
            error={fieldErrors.locality_landmark}
            required
          >
            <Input
              id="need-landmark"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              hasError={Boolean(fieldErrors.locality_landmark)}
              required
            />
          </FormField>

          <FormField
            id="need-households"
            label={locale === "bn" ? "ক্ষতিগ্রস্ত পরিবার" : "Affected Households"}
          >
            <Input
              id="need-households"
              type="number"
              min={1}
              value={households}
              onChange={(e) => setHouseholds(e.target.value)}
            />
          </FormField>

          <FormField id="need-urg" label={locale === "bn" ? "জরুরি অবস্থা" : "Urgency"}>
            <Select
              id="need-urg"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
            >
              {URGENCY_LEVELS.map((u) => (
                <option key={u} value={u}>
                  {dict.urgency[u]}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField
          id="need-desc"
          label={locale === "bn" ? "বিস্তারিত বিবরণ" : "Description"}
          error={fieldErrors.description}
          required
        >
          <Textarea
            id="need-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            hasError={Boolean(fieldErrors.description)}
            required
          />
        </FormField>

        <div className="flex justify-end gap-3">
          <Link href="/dashboard/organization/needs">
            <Button variant="outline">{locale === "bn" ? "বাতিল" : "Cancel"}</Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "জমা দিন" : "Submit Report"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
