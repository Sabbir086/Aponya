"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle, ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { createHelpRequestAction } from "@/app/actions/citizen";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import {
  createHelpRequestSchema,
  URGENCY_LEVELS,
} from "@/lib/validators/citizen";
import type { HelpCategory, UrgencyLevel } from "@/types/database";
import { DHAKA_OPERATIONAL_ZONES } from "@/components/ui/DhakaZoneMap";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/FormControls";

export function NewRequestForm({
  defaultZoneId,
  locale,
}: {
  defaultZoneId: string;
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const dict = getDictionary(locale);

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState<HelpCategory>("food_support");
  const [zoneId, setZoneId] = React.useState(defaultZoneId || "zone_01");
  const [urgency, setUrgency] = React.useState<UrgencyLevel>("medium");
  const [beneficiaryCount, setBeneficiaryCount] = React.useState("1");

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const payload = {
      title,
      description,
      category,
      zone_id: zoneId,
      urgency,
      beneficiary_count: Number(beneficiaryCount),
    };

    const clientCheck = createHelpRequestSchema.safeParse(payload);
    if (!clientCheck.success) {
      const errs: Record<string, string> = {};
      for (const issue of clientCheck.error.issues) {
        const k = String(issue.path[0] ?? "form");
        if (!errs[k]) errs[k] = issue.message;
      }
      setFieldErrors(errs);
      setError(
        locale === "bn"
          ? "অনুগ্রহ করে চিহ্নিত তথ্যগুলো সঠিকভাবে পূরণ করুন।"
          : "Please fix the highlighted fields."
      );
      return;
    }

    setLoading(true);
    const res = await createHelpRequestAction(clientCheck.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to submit request.");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    setSubmittedId(res.id ?? "created");
    router.refresh();
  }

  if (submittedId) {
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F2E8] text-[#1E4627]">
          <CheckCircle size={32} weight="fill" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          {locale === "bn"
            ? "অনুরোধ সফলভাবে জমা হয়েছে"
            : "Help Request Submitted"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {locale === "bn"
            ? "আপনার অনুরোধটি বর্তমানে 'অ্যাডমিন যাচাইয়ের অপেক্ষায়' রয়েছে। অ্যাডমিন অনুমোদনের পর এটি প্রকাশিত হবে এবং আপনার ব্যক্তিগত যোগাযোগ নম্বর প্রস্তাব গ্রহণ না করা পর্যন্ত গোপন থাকবে।"
            : "Your request is now pending Admin review. Once approved, it will be published while keeping your contact details private until you accept an offer."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {submittedId !== "created" && (
            <Link href={`/dashboard/citizen/requests/${submittedId}`}>
              <Button variant="primary">
                {locale === "bn" ? "অনুরোধ ট্র্যাক করুন" : "Track Request"}
              </Button>
            </Link>
          )}
          <Link href="/dashboard/citizen/requests">
            <Button variant="outline">
              {locale === "bn" ? "সব অনুরোধ দেখুন" : "View My Requests"}
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
        {locale === "bn" ? "অ্যাডমিন যাচাই বাধ্যতামূলক" : "Admin-Moderated Request"}
      </Badge>

      <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
        {locale === "bn" ? "নতুন সহায়তা অনুরোধ জমা দিন" : "Create Help Request"}
      </h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        {locale === "bn"
          ? "প্রকাশের আগে অ্যাডমিন প্রতিটি অনুরোধ যাচাই করেন। বিবরণে ব্যক্তিগত ফোন নম্বর বা বাসার পূর্ণ ঠিকানা লিখবেন না।"
          : "Every request requires Admin approval before public listing. Do not include your phone number or exact street address in the public description."}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3.5 text-xs font-medium text-[#991B1B]"
        >
          <WarningCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <FormField
          id="req-title"
          label={locale === "bn" ? "অনুরোধের শিরোনাম" : "Request Title"}
          error={fieldErrors.title}
          required
        >
          <Input
            id="req-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            hasError={Boolean(fieldErrors.title)}
            placeholder={
              locale === "bn"
                ? "যেমন: ৪ সদস্যের পরিবারের জন্য জরুরি খাদ্য সহায়তা"
                : "e.g., Emergency food pack for family of 4"
            }
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="req-category"
            label={locale === "bn" ? "সহায়তার বিভাগ" : "Help Category"}
            error={fieldErrors.category}
            required
          >
            <Select
              id="req-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as HelpCategory)}
            >
              {HELP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {dict.categories[cat]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            id="req-zone"
            label={locale === "bn" ? "ঢাকা কর্মাঞ্চল" : "Operational Zone"}
            error={fieldErrors.zone_id}
            required
          >
            <Select
              id="req-zone"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="req-urgency"
            label={locale === "bn" ? "জরুরি অবস্থা" : "Urgency Level"}
            error={fieldErrors.urgency}
            required
          >
            <Select
              id="req-urgency"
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

          <FormField
            id="req-beneficiaries"
            label={locale === "bn" ? "উপকৃত মানুষের সংখ্যা" : "People / Beneficiaries"}
            error={fieldErrors.beneficiary_count}
            required
          >
            <Input
              id="req-beneficiaries"
              type="number"
              min={1}
              max={100}
              value={beneficiaryCount}
              onChange={(e) => setBeneficiaryCount(e.target.value)}
              hasError={Boolean(fieldErrors.beneficiary_count)}
              required
            />
          </FormField>
        </div>

        <FormField
          id="req-desc"
          label={locale === "bn" ? "বিস্তারিত বিবরণ" : "Detailed Description"}
          hint={
            locale === "bn"
              ? "ফোন নম্বর বা বাসার ঠিকানা লিখবেন না — প্রস্তাব গ্রহণ করলে স্বয়ংক্রিয়ভাবে শেয়ার হবে।"
              : "Do not type phone numbers or exact addresses here; they unlock only after offer acceptance."
          }
          error={fieldErrors.description}
          required
        >
          <Textarea
            id="req-desc"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            hasError={Boolean(fieldErrors.description)}
            required
          />
        </FormField>

        <div className="mt-2 flex flex-wrap justify-end gap-3">
          <Link href="/dashboard/citizen/requests">
            <Button variant="outline">
              {locale === "bn" ? "বাতিল" : "Cancel"}
            </Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "যাচাইয়ের জন্য জমা দিন" : "Submit for Admin Review"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
