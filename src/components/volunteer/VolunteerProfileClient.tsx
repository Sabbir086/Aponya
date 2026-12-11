"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { UserProfile } from "@/lib/auth/profile";
import type { VolunteerProfileRow } from "@/lib/data/volunteer";
import { updateVolunteerProfileAction } from "@/app/actions/volunteer";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { updateVolunteerProfileSchema } from "@/lib/validators/volunteer";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function VolunteerProfileClient({
  profile,
  volProfile,
  email,
  contact,
  locale,
}: {
  profile: UserProfile;
  volProfile: VolunteerProfileRow;
  email: string;
  contact: { phone: string; alternate_phone: string; address_note: string };
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [displayName, setDisplayName] = React.useState(profile.display_name);
  const [primaryZoneId, setPrimaryZoneId] = React.useState(
    profile.primary_zone_id ?? "zone_01"
  );
  const [preferredLang, setPreferredLang] = React.useState<"bn" | "en">(
    profile.preferred_lang
  );
  const [phone, setPhone] = React.useState(contact.phone);
  const [altPhone, setAltPhone] = React.useState(contact.alternate_phone);
  const [addressNote, setAddressNote] = React.useState(contact.address_note);
  const [categories, setCategories] = React.useState<HelpCategory[]>(
    volProfile.categories
  );
  const [servedZoneIds, setServedZoneIds] = React.useState<string[]>(
    volProfile.served_zone_ids
  );
  const [availability, setAvailability] = React.useState<
    "available" | "busy" | "offline"
  >(volProfile.availability_status);
  const [maxTasks, setMaxTasks] = React.useState(
    String(volProfile.max_active_tasks)
  );
  const [bio, setBio] = React.useState(volProfile.bio ?? "");

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  function toggleCat(c: HelpCategory) {
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  }

  function toggleZone(z: string) {
    setServedZoneIds((prev) =>
      prev.includes(z) ? prev.filter((x) => x !== z) : [...prev, z]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = updateVolunteerProfileSchema.safeParse({
      display_name: displayName,
      primary_zone_id: primaryZoneId,
      preferred_lang: preferredLang,
      phone,
      alternate_phone: altPhone,
      address_note: addressNote,
      categories,
      served_zone_ids: servedZoneIds,
      availability_status: availability,
      max_active_tasks: Number(maxTasks),
      bio,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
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
    const res = await updateVolunteerProfileAction(parsed.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to update profile.");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    showToast(
      locale === "bn" ? "স্বেচ্ছাসেবক প্রোফাইল হালনাগাদ হয়েছে" : "Profile updated",
      "success"
    );
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "স্বেচ্ছাসেবক প্রোফাইল" : "Volunteer Profile"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার সহায়তার বিভাগ, কর্মাঞ্চল এবং সক্রিয়তা হালনাগাদ করুন।"
              : "Configure your aid categories, served Dhaka zones, and availability."}
          </p>
        </div>
        <Badge tone="success" icon={<ShieldCheck size={14} weight="fill" />}>
          {profile.verification_status}
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 rounded-xl border border-sand bg-canvas p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-ink-muted">{locale === "bn" ? "ইমেইল:" : "Email:"}</span>{" "}
          <strong className="text-ink">{email}</strong>
        </div>
        <div>
          <span className="text-ink-muted">{locale === "bn" ? "ভূমিকা:" : "Role:"}</span>{" "}
          <strong className="text-ink">{dict.roles[profile.role]}</strong>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3.5 text-xs font-medium text-[#991B1B]"
        >
          <WarningCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="vprof-name"
            label={locale === "bn" ? "পূর্ণ নাম" : "Display Name"}
            error={fieldErrors.display_name}
            required
          >
            <Input
              id="vprof-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              hasError={Boolean(fieldErrors.display_name)}
              required
            />
          </FormField>

          <FormField
            id="vprof-phone"
            label={locale === "bn" ? "ফোন নম্বর (গোপন)" : "Phone (Private)"}
            error={fieldErrors.phone}
            required
          >
            <Input
              id="vprof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              hasError={Boolean(fieldErrors.phone)}
              required
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            id="vprof-avail"
            label={locale === "bn" ? "বর্তমান প্রাপ্যতা" : "Availability"}
          >
            <Select
              id="vprof-avail"
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as "available" | "busy" | "offline")
              }
            >
              <option value="available">{locale === "bn" ? "সক্রিয়" : "Available"}</option>
              <option value="busy">{locale === "bn" ? "ব্যস্ত" : "Busy"}</option>
              <option value="offline">{locale === "bn" ? "অফলাইন" : "Offline"}</option>
            </Select>
          </FormField>

          <FormField
            id="vprof-max"
            label={locale === "bn" ? "সর্বোচ্চ সক্রিয় কাজ" : "Max Active Tasks"}
            error={fieldErrors.max_active_tasks}
          >
            <Input
              id="vprof-max"
              type="number"
              min={1}
              max={20}
              value={maxTasks}
              onChange={(e) => setMaxTasks(e.target.value)}
            />
          </FormField>

          <FormField
            id="vprof-lang"
            label={locale === "bn" ? "ভাষা" : "Language"}
          >
            <Select
              id="vprof-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as "bn" | "en")}
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </Select>
          </FormField>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">
            {locale === "bn" ? "সহায়তার বিভাগসমূহ *" : "Aid Categories *"}
          </span>
          <div className="flex flex-wrap gap-2">
            {HELP_CATEGORIES.map((c) => {
              const active = categories.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCat(c)}
                  aria-pressed={active}
                  className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-moss bg-moss text-canvas"
                      : "border-sand bg-surface text-ink hover:bg-sand-soft"
                  }`}
                >
                  {dict.categories[c]}
                </button>
              );
            })}
          </div>
          {fieldErrors.categories && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {fieldErrors.categories}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">
            {locale === "bn" ? "কর্মাঞ্চলসমূহ (ঢাকা ৮ অঞ্চল) *" : "Served Dhaka Zones *"}
          </span>
          <div className="grid gap-2 sm:grid-cols-2">
            {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
              const active = servedZoneIds.includes(z.id);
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
          {fieldErrors.served_zone_ids && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {fieldErrors.served_zone_ids}
            </p>
          )}
        </div>

        <FormField
          id="vprof-zone"
          label={locale === "bn" ? "প্রাথমিক কর্মাঞ্চল" : "Primary Zone"}
        >
          <Select
            id="vprof-zone"
            value={primaryZoneId}
            onChange={(e) => setPrimaryZoneId(e.target.value)}
          >
            {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
              <option key={z.id} value={z.id}>
                {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="vprof-alt"
            label={locale === "bn" ? "বিকল্প ফোন" : "Alternate Phone"}
          >
            <Input
              id="vprof-alt"
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
            />
          </FormField>
          <FormField
            id="vprof-addr"
            label={locale === "bn" ? "ঠিকানা নির্দেশনা (গোপন)" : "Address Note (Private)"}
          >
            <Input
              id="vprof-addr"
              value={addressNote}
              onChange={(e) => setAddressNote(e.target.value)}
            />
          </FormField>
        </div>

        <FormField id="vprof-bio" label={locale === "bn" ? "পরিচিতি" : "Bio"}>
          <Textarea
            id="vprof-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </FormField>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "প্রোফাইল সংরক্ষণ করুন" : "Save Profile"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
