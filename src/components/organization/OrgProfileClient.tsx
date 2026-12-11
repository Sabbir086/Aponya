"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { UserProfile } from "@/lib/auth/profile";
import type { OrgProfileRow } from "@/lib/data/organization";
import { updateOrgProfileAction } from "@/app/actions/organization";
import { HELP_CATEGORIES, ORG_TYPES } from "@/lib/validators/auth";
import { updateOrgProfileSchema } from "@/lib/validators/organization";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { HelpCategory, OrgType } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function OrgProfileClient({
  profile,
  orgProfile,
  email,
  contact,
  locale,
}: {
  profile: UserProfile;
  orgProfile: OrgProfileRow;
  email: string;
  contact: { phone: string; alternate_phone: string; address_note: string };
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [displayName, setDisplayName] = React.useState(profile.display_name);
  const [orgNameBn, setOrgNameBn] = React.useState(orgProfile.org_name_bn ?? "");
  const [orgType, setOrgType] = React.useState<OrgType>(orgProfile.org_type);
  const [regNo, setRegNo] = React.useState(orgProfile.registration_no ?? "");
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
    orgProfile.categories
  );
  const [servedZoneIds, setServedZoneIds] = React.useState<string[]>(
    orgProfile.served_zone_ids
  );
  const [description, setDescription] = React.useState(
    orgProfile.description ?? ""
  );

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = updateOrgProfileSchema.safeParse({
      display_name: displayName,
      org_name_bn: orgNameBn,
      org_type: orgType,
      registration_no: regNo,
      primary_zone_id: primaryZoneId,
      preferred_lang: preferredLang,
      phone,
      alternate_phone: altPhone,
      address_note: addressNote,
      categories,
      served_zone_ids: servedZoneIds,
      description,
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
    const res = await updateOrgProfileAction(parsed.data);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Update failed");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    showToast(
      locale === "bn" ? "সংস্থার প্রোফাইল হালনাগাদ হয়েছে" : "Organization profile updated",
      "success"
    );
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "সংস্থার প্রোফাইল" : "Organization Profile"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{email}</p>
        </div>
        <Badge tone="success" icon={<ShieldCheck size={14} weight="fill" />}>
          {profile.verification_status}
        </Badge>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs text-[#991B1B]"
        >
          <WarningCircle size={16} weight="fill" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="orgp-name"
            label={locale === "bn" ? "সংস্থার নাম" : "Organization Name"}
            error={fieldErrors.display_name}
            required
          >
            <Input
              id="orgp-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          </FormField>

          <FormField
            id="orgp-bn"
            label={locale === "bn" ? "বাংলা নাম" : "Bengali Name"}
          >
            <Input
              id="orgp-bn"
              value={orgNameBn}
              onChange={(e) => setOrgNameBn(e.target.value)}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField id="orgp-type" label={locale === "bn" ? "সংস্থার ধরন" : "Type"}>
            <Select
              id="orgp-type"
              value={orgType}
              onChange={(e) => setOrgType(e.target.value as OrgType)}
            >
              {ORG_TYPES.map((t) => (
                <option key={t} value={t}>
                  {dict.orgTypes[t]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="orgp-reg" label={locale === "bn" ? "নিবন্ধন নম্বর" : "Reg. No."}>
            <Input
              id="orgp-reg"
              value={regNo}
              onChange={(e) => setRegNo(e.target.value)}
            />
          </FormField>

          <FormField id="orgp-lang" label={locale === "bn" ? "ভাষা" : "Language"}>
            <Select
              id="orgp-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as "bn" | "en")}
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="orgp-phone"
            label={locale === "bn" ? "ফোন (গোপন)" : "Phone (Private)"}
            error={fieldErrors.phone}
            required
          >
            <Input
              id="orgp-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </FormField>

          <FormField id="orgp-zone" label={locale === "bn" ? "প্রাথমিক অঞ্চল" : "Primary Zone"}>
            <Select
              id="orgp-zone"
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
                  onClick={() =>
                    setCategories((prev) =>
                      prev.includes(c)
                        ? prev.filter((x) => x !== c)
                        : [...prev, c]
                    )
                  }
                  className={`min-h-[38px] cursor-pointer rounded-xl border px-3 py-1 text-xs font-semibold ${
                    active
                      ? "border-moss bg-moss text-canvas"
                      : "border-sand bg-surface text-ink"
                  }`}
                >
                  {dict.categories[c]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">
            {locale === "bn" ? "কর্মাঞ্চলসমূহ *" : "Served Zones *"}
          </span>
          <div className="grid gap-2 sm:grid-cols-2">
            {DHAKA_OPERATIONAL_ZONES.map((z, idx) => {
              const active = servedZoneIds.includes(z.id);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() =>
                    setServedZoneIds((prev) =>
                      prev.includes(z.id)
                        ? prev.filter((x) => x !== z.id)
                        : [...prev, z.id]
                    )
                  }
                  className={`min-h-[38px] cursor-pointer rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                    active
                      ? "border-moss bg-moss text-canvas"
                      : "border-sand bg-surface text-ink"
                  }`}
                >
                  {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="orgp-alt" label={locale === "bn" ? "বিকল্প ফোন" : "Alt Phone"}>
            <Input
              id="orgp-alt"
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
            />
          </FormField>
          <FormField id="orgp-addr" label={locale === "bn" ? "ঠিকানা" : "Address Note"}>
            <Input
              id="orgp-addr"
              value={addressNote}
              onChange={(e) => setAddressNote(e.target.value)}
            />
          </FormField>
        </div>

        <FormField id="orgp-desc" label={locale === "bn" ? "কার্যক্রম বিবরণ" : "Description"}>
          <Textarea
            id="orgp-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={loading}>
            {locale === "bn" ? "সংরক্ষণ করুন" : "Save Profile"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
