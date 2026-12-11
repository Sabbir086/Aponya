"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { AidProgramRow, OrgApplicationRow } from "@/lib/data/organization";
import { updateAidProgramAction } from "@/app/actions/organization";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { ApplicationsListClient } from "@/components/organization/ApplicationsListClient";
import type { HelpCategory } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function ProgramDetailClient({
  program,
  applications,
  locale,
}: {
  program: AidProgramRow;
  applications: OrgApplicationRow[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState(program.title);
  const [description, setDescription] = React.useState(program.description);
  const [category, setCategory] = React.useState<HelpCategory>(program.category);
  const [targetZones, setTargetZones] = React.useState<string[]>(
    program.target_zone_ids
  );
  const [capacityTotal, setCapacityTotal] = React.useState(
    String(program.capacity_total)
  );
  const [scheduleText, setScheduleText] = React.useState(program.schedule_text);
  const [status, setStatus] = React.useState<"active" | "paused" | "completed">(
    program.status === "suspended" ? "paused" : program.status
  );
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const pct = Math.min(
    100,
    Math.round((program.capacity_used / program.capacity_total) * 100)
  );

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await updateAidProgramAction({
      id: program.id,
      title,
      description,
      category,
      target_zone_ids: targetZones,
      capacity_total: Number(capacityTotal),
      schedule_text: scheduleText,
      status,
    });
    setBusy(false);

    if (!res.ok) {
      setError(res.error ?? "Update failed");
      return;
    }

    showToast(
      locale === "bn" ? "কর্মসূচি হালনাগাদ হয়েছে" : "Program updated",
      "success"
    );
    setEditing(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/dashboard/organization/programs"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-moss hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{locale === "bn" ? "সব কর্মসূচি" : "Back to Programs"}</span>
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <Badge tone="moss">{dict.categories[program.category]}</Badge>
            <Badge tone={program.status === "active" ? "success" : "warning"}>
              {program.status}
            </Badge>
          </div>
          {program.status !== "suspended" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing((v) => !v)}
            >
              {editing
                ? locale === "bn"
                  ? "সম্পাদনা বন্ধ"
                  : "Cancel Edit"
                : locale === "bn"
                ? "সম্পাদনা করুন"
                : "Edit Program"}
            </Button>
          )}
        </div>

        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          {program.title}
        </h1>
        <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">
          {program.description}
        </p>

        <div className="mt-5 grid gap-4 rounded-xl border border-sand bg-canvas p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-ink-muted">
              {locale === "bn" ? "সময়সূচি" : "Schedule"}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-ink">
              {program.schedule_text}
            </p>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-ink">
              <span>{locale === "bn" ? "সক্ষমতা" : "Capacity"}</span>
              <span className="tabular-nums">
                {program.capacity_used} / {program.capacity_total} ({pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sand-soft">
              <div
                className="h-full rounded-full bg-sage"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="mt-6 flex flex-col gap-4 border-t border-sand pt-6">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs text-[#991B1B]"
              >
                <WarningCircle size={16} weight="fill" className="shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="edit-title" label="Title" required>
                <Input
                  id="edit-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </FormField>
              <FormField id="edit-status" label="Status">
                <Select
                  id="edit-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "active" | "paused" | "completed")
                  }
                >
                  <option value="active">active</option>
                  <option value="paused">paused</option>
                  <option value="completed">completed</option>
                </Select>
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField id="edit-cat" label="Category">
                <Select
                  id="edit-cat"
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
              <FormField id="edit-cap" label="Total Capacity">
                <Input
                  id="edit-cap"
                  type="number"
                  min={Math.max(1, program.capacity_used)}
                  value={capacityTotal}
                  onChange={(e) => setCapacityTotal(e.target.value)}
                />
              </FormField>
              <FormField id="edit-sched" label="Schedule">
                <Input
                  id="edit-sched"
                  value={scheduleText}
                  onChange={(e) => setScheduleText(e.target.value)}
                />
              </FormField>
            </div>
            <div className="flex flex-wrap gap-2">
              {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
                const active = targetZones.includes(z.id);
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() =>
                      setTargetZones((prev) =>
                        prev.includes(z.id)
                          ? prev.filter((x) => x !== z.id)
                          : [...prev, z.id]
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? "border-moss bg-moss text-canvas"
                        : "border-sand bg-surface text-ink"
                    }`}
                  >
                    Z{idx + 1}
                  </button>
                );
              })}
            </div>
            <FormField id="edit-desc" label="Description">
              <Textarea
                id="edit-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormField>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" loading={busy}>
                {locale === "bn" ? "সংরক্ষণ করুন" : "Save Program"}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <ApplicationsListClient applications={applications} locale={locale} />
    </div>
  );
}
