"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { createAidProgramAction } from "@/app/actions/organization";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { createAidProgramSchema } from "@/lib/validators/organization";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function AidProgramForm({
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
  const [category, setCategory] = React.useState<HelpCategory>("food_support");
  const [targetZones, setTargetZones] = React.useState<string[]>([
    defaultZoneId || "zone_01",
  ]);
  const [capacityTotal, setCapacityTotal] = React.useState("25");
  const [scheduleText, setScheduleText] = React.useState("");

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  function toggleZone(z: string) {
    setTargetZones((prev) =>
      prev.includes(z) ? prev.filter((x) => x !== z) : [...prev, z]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = createAidProgramSchema.safeParse({
      title,
      description,
      category,
      target_zone_ids: targetZones,
      capacity_total: Number(capacityTotal),
      schedule_text: scheduleText,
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
    const res = await createAidProgramAction(parsed.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to create program.");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    showToast(
      locale === "bn" ? "সহায়তা কর্মসূচি তৈরি হয়েছে!" : "Aid Program created!",
      "success"
    );
    router.push(`/dashboard/organization/programs/${res.id}`);
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <h1 className="font-heading text-2xl font-bold text-ink">
        {locale === "bn" ? "নতুন সহায়তা কর্মসূচি তৈরি করুন" : "Create Aid Program"}
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        {locale === "bn"
          ? "নির্ধারিত সক্ষমতা ও সময়সূচিসহ একটি সহায়তা কর্মসূচি প্রকাশ করুন।"
          : "Publish a structured aid initiative with atomic beneficiary capacity."}
      </p>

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
          id="prog-title"
          label={locale === "bn" ? "কর্মসূচির শিরোনাম" : "Program Title"}
          error={fieldErrors.title}
          required
        >
          <Input
            id="prog-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            hasError={Boolean(fieldErrors.title)}
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="prog-cat" label={locale === "bn" ? "বিভাগ" : "Category"} required>
            <Select
              id="prog-cat"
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

          <FormField
            id="prog-cap"
            label={locale === "bn" ? "মোট সক্ষমতা (জন)" : "Total Beneficiary Capacity"}
            error={fieldErrors.capacity_total}
            required
          >
            <Input
              id="prog-cap"
              type="number"
              min={1}
              value={capacityTotal}
              onChange={(e) => setCapacityTotal(e.target.value)}
              hasError={Boolean(fieldErrors.capacity_total)}
              required
            />
          </FormField>
        </div>

        <FormField
          id="prog-sched"
          label={locale === "bn" ? "সময়সূচি" : "Schedule"}
          error={fieldErrors.schedule_text}
          required
        >
          <Input
            id="prog-sched"
            value={scheduleText}
            onChange={(e) => setScheduleText(e.target.value)}
            hasError={Boolean(fieldErrors.schedule_text)}
            placeholder={
              locale === "bn"
                ? "যেমন: প্রতি শুক্রবার সকাল ১০টা – দুপুর ২টা"
                : "e.g., Every Friday, 10 AM – 2 PM"
            }
            required
          />
        </FormField>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">
            {locale === "bn" ? "লক্ষ্যবস্তু ঢাকা অঞ্চল *" : "Target Dhaka Zones *"}
          </span>
          <div className="grid gap-2 sm:grid-cols-2">
            {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
              const active = targetZones.includes(z.id);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => toggleZone(z.id)}
                  aria-pressed={active}
                  className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? "border-moss bg-moss text-canvas"
                      : "border-sand bg-surface text-ink hover:bg-sand-soft"
                  }`}
                >
                  {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
                </button>
              );
            })}
          </div>
          {fieldErrors.target_zone_ids && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {fieldErrors.target_zone_ids}
            </p>
          )}
        </div>

        <FormField
          id="prog-desc"
          label={locale === "bn" ? "কর্মসূচির বিবরণ ও যোগ্যতা" : "Description & Eligibility"}
          error={fieldErrors.description}
          required
        >
          <Textarea
            id="prog-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            hasError={Boolean(fieldErrors.description)}
            required
          />
        </FormField>

        <div className="flex justify-end gap-3">
          <Link href="/dashboard/organization/programs">
            <Button variant="outline">{locale === "bn" ? "বাতিল" : "Cancel"}</Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "কর্মসূচি প্রকাশ করুন" : "Publish Program"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
