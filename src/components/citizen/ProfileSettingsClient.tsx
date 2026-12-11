"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { UserProfile } from "@/lib/auth/profile";
import { updateCitizenProfileAction } from "@/app/actions/citizen";
import { updateCitizenProfileSchema } from "@/lib/validators/citizen";
import { DHAKA_OPERATIONAL_ZONES } from "@/components/ui/DhakaZoneMap";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Select } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function ProfileSettingsClient({
  profile,
  email,
  contact,
  locale,
}: {
  profile: UserProfile;
  email: string;
  contact: { phone: string; alternate_phone: string; address_note: string };
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [displayName, setDisplayName] = React.useState(profile.display_name);
  const [zoneId, setZoneId] = React.useState(profile.primary_zone_id ?? "zone_01");
  const [preferredLang, setPreferredLang] = React.useState<"bn" | "en">(
    profile.preferred_lang
  );
  const [phone, setPhone] = React.useState(contact.phone);
  const [altPhone, setAltPhone] = React.useState(contact.alternate_phone);
  const [addressNote, setAddressNote] = React.useState(contact.address_note);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = updateCitizenProfileSchema.safeParse({
      display_name: displayName,
      primary_zone_id: zoneId,
      preferred_lang: preferredLang,
      phone,
      alternate_phone: altPhone,
      address_note: addressNote,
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
    const res = await updateCitizenProfileAction(parsed.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to update profile.");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    showToast(
      locale === "bn" ? "প্রোফাইল সফলভাবে হালনাগাদ হয়েছে" : "Profile updated",
      "success"
    );
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "প্রোফাইল ও অ্যাকাউন্ট সেটিংস" : "Profile & Account Settings"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার নাম, ঢাকা কর্মাঞ্চল এবং গোপন যোগাযোগের তথ্য পরিচালনা করুন।"
              : "Manage your name, operational zone, and private contact details."}
          </p>
        </div>
        <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
          {dict.roles[profile.role]}
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 rounded-xl border border-sand bg-canvas p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-ink-muted">{locale === "bn" ? "ইমেইল:" : "Email:"}</span>{" "}
          <strong className="text-ink">{email}</strong>
        </div>
        <div>
          <span className="text-ink-muted">
            {locale === "bn" ? "পাবলিক প্রদর্শিত নাম:" : "Public Masked Name:"}
          </span>{" "}
          <strong className="text-ink">{profile.masked_name}</strong>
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

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <FormField
          id="prof-name"
          label={locale === "bn" ? "পূর্ণ নাম" : "Display Name"}
          error={fieldErrors.display_name}
          required
        >
          <Input
            id="prof-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            hasError={Boolean(fieldErrors.display_name)}
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="prof-zone"
            label={locale === "bn" ? "প্রাথমিক কর্মাঞ্চল" : "Primary Operational Zone"}
            error={fieldErrors.primary_zone_id}
            required
          >
            <Select
              id="prof-zone"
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

          <FormField
            id="prof-lang"
            label={locale === "bn" ? "পছন্দের ভাষা" : "Preferred Language"}
          >
            <Select
              id="prof-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as "bn" | "en")}
            >
              <option value="bn">বাংলা (Bengali)</option>
              <option value="en">English</option>
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="prof-phone"
            label={locale === "bn" ? "ফোন নম্বর (গোপন)" : "Phone (Private)"}
            error={fieldErrors.phone}
            required
          >
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              hasError={Boolean(fieldErrors.phone)}
              required
            />
          </FormField>

          <FormField
            id="prof-alt-phone"
            label={locale === "bn" ? "বিকল্প ফোন (ঐচ্ছিক)" : "Alternate Phone (Optional)"}
          >
            <Input
              id="prof-alt-phone"
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
            />
          </FormField>
        </div>

        <FormField
          id="prof-address"
          label={locale === "bn" ? "ঠিকানা নির্দেশনা (গোপন)" : "Address Note (Private)"}
          hint={
            locale === "bn"
              ? "প্রস্তাব গৃহীত হলে কেবল নির্ধারিত স্বেচ্ছাসেবকের সাথে শেয়ার হবে।"
              : "Shared only with your matched responder after offer acceptance."
          }
        >
          <Input
            id="prof-address"
            value={addressNote}
            onChange={(e) => setAddressNote(e.target.value)}
          />
        </FormField>

        <div className="mt-2 flex justify-end">
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
