"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Buildings,
  CheckCircle,
  ShieldCheck,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { registerAction } from "@/app/actions/auth";
import {
  HELP_CATEGORIES,
  ORG_TYPES,
  PUBLIC_REGISTER_ROLES,
} from "@/lib/validators/auth";
import type { HelpCategory, OrgType } from "@/types/database";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { DHAKA_OPERATIONAL_ZONES } from "@/components/ui/DhakaZoneMap";
import {
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/FormControls";

type PublicRole = (typeof PUBLIC_REGISTER_ROLES)[number];

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get("role");
  const initialRole: PublicRole =
    initialRoleParam === "volunteer" || initialRoleParam === "organization"
      ? initialRoleParam
      : "citizen";

  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [role, setRole] = React.useState<PublicRole>(initialRole);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [displayName, setDisplayName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [primaryZoneId, setPrimaryZoneId] = React.useState("zone_01");
  const [addressNote, setAddressNote] = React.useState("");
  const [categories, setCategories] = React.useState<HelpCategory[]>([]);
  const [nidOrRefNote, setNidOrRefNote] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [orgType, setOrgType] = React.useState<OrgType>("ngo");
  const [orgNameBn, setOrgNameBn] = React.useState("");
  const [registrationNo, setRegistrationNo] = React.useState("");
  const [description, setDescription] = React.useState("");

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const dict = getDictionary(locale);

  function toggleCategory(cat: HelpCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const res = await registerAction({
      role,
      email,
      password,
      displayName,
      phone,
      primaryZoneId,
      addressNote,
      preferredLang: locale,
      categories,
      servedZoneIds: [primaryZoneId],
      nidOrRefNote,
      bio,
      orgType: role === "organization" ? orgType : undefined,
      orgNameBn,
      registrationNo,
      description,
    });

    if (res.error) {
      setError(res.error);
      setFieldErrors(res.fieldErrors ?? {});
      setLoading(false);
      return;
    }

    if (res.redirectTo) {
      router.push(res.redirectTo);
      router.refresh();
    }
  }

  const benefits =
    locale === "bn"
      ? [
          {
            icon: <CheckCircle size={20} weight="duotone" aria-hidden="true" />,
            text: "আপনার প্রয়োজন অনুযায়ী সহায়তা পান",
          },
          {
            icon: <UsersThree size={20} weight="duotone" aria-hidden="true" />,
            text: "স্বেচ্ছাসেবী হিসেবে অবদান রাখুন",
          },
          {
            icon: <Buildings size={20} weight="duotone" aria-hidden="true" />,
            text: "বিশ্বস্ত উদ্যোগ ও কার্যক্রমে যুক্ত হোন",
          },
        ]
      : [
          {
            icon: <CheckCircle size={20} weight="duotone" aria-hidden="true" />,
            text: "Receive dignified support tailored to your needs",
          },
          {
            icon: <UsersThree size={20} weight="duotone" aria-hidden="true" />,
            text: "Contribute as a verified community volunteer",
          },
          {
            icon: <Buildings size={20} weight="duotone" aria-hidden="true" />,
            text: "Participate in trusted aid programs and initiatives",
          },
        ];

  return (
    <AuthSplitLayout
      activePath="/register"
      locale={locale}
      onLocaleChange={setLocale}
      eyebrow="JOIN THE APONYA COMMUNITY"
      headline={
        locale === "bn"
          ? "একসঙ্গে গড়ে তুলি সহায়তার বন্ধন।"
          : "Building Bonds of Mutual Aid Together."
      }
      description={
        locale === "bn"
          ? "আপনার ছোট্ট উদ্যোগও কারও জীবনে বড় পরিবর্তন আনতে পারে। Aponya-তে যুক্ত হয়ে আপনার কমিউনিটির পাশে দাঁড়ান।"
          : "Even a small step can transform a neighbor's day. Join APONYA to support and strengthen your local community."
      }
      benefits={benefits}
      trustFooter={
        locale === "bn"
          ? "প্রস্তাব গৃহীত না হওয়া পর্যন্ত ব্যক্তিগত ফোন নম্বর ও ঠিকানা গোপন থাকে"
          : "Phone numbers and private addresses stay hidden until an offer is accepted"
      }
      stickyLeft
    >
      <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
        {locale === "bn" ? "বিনামূল্যে নিবন্ধন" : "Free Account Registration"}
      </Badge>

      <h2 className="mt-4 font-heading text-2xl font-bold text-ink">
        {locale === "bn" ? "আপন্যা অ্যাকাউন্ট তৈরি করুন" : "Create an APONYA Account"}
      </h2>
      <p className="mt-1.5 text-sm text-ink-muted">
        {locale === "bn"
          ? "আপনার ভূমিকা নির্বাচন করুন। স্বেচ্ছাসেবক ও সংস্থা অ্যাকাউন্ট অ্যাডমিন যাচাইয়ের পর সক্রিয় হবে।"
          : "Choose your account type. Volunteer and Organization accounts require manual Admin verification."}
      </p>

      <div className="mt-5">
        <FilterTabs
          ariaLabel="Account role selection"
          activeId={role}
          onChange={(id) => {
            setRole(id as PublicRole);
            setError(null);
            setFieldErrors({});
          }}
          items={[
            { id: "citizen", label: dict.roles.citizen },
            { id: "volunteer", label: dict.roles.volunteer },
            { id: "organization", label: dict.roles.organization },
          ]}
        />
      </div>

      {role !== "citizen" && (
        <div className="mt-4 rounded-xl border border-sand bg-sand-soft/70 px-4 py-3 text-xs text-ink">
          {locale === "bn"
            ? "নিরাপত্তার স্বার্থে স্বেচ্ছাসেবক ও সংস্থা অ্যাকাউন্ট অ্যাডমিন কর্তৃক ম্যানুয়ালি যাচাই হওয়ার আগ পর্যন্ত 'অপেক্ষমাণ' অবস্থায় থাকবে।"
            : "For community safety, Volunteer and Organization accounts remain pending until manually verified by an Admin."}
        </div>
      )}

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
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="reg-name"
            label={
              role === "organization"
                ? locale === "bn"
                  ? "সংস্থার নাম (ইংরেজি)"
                  : "Organization Name"
                : locale === "bn"
                ? "পূর্ণ নাম"
                : "Full Name"
            }
            error={fieldErrors.displayName}
            required
          >
            <Input
              id="reg-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              hasError={Boolean(fieldErrors.displayName)}
              required
            />
          </FormField>

          <FormField
            id="reg-phone"
            label={locale === "bn" ? "ফোন নম্বর (গোপন থাকবে)" : "Phone Number (Kept Private)"}
            hint={
              locale === "bn"
                ? "প্রস্তাব গৃহীত না হওয়া পর্যন্ত গোপন থাকবে"
                : "Hidden until a support offer is accepted"
            }
            error={fieldErrors.phone}
            required
          >
            <Input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              hasError={Boolean(fieldErrors.phone)}
              placeholder="+8801XXXXXXXXX"
              required
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="reg-email"
            label={locale === "bn" ? "ইমেইল ঠিকানা" : "Email Address"}
            error={fieldErrors.email}
            required
          >
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              hasError={Boolean(fieldErrors.email)}
              required
            />
          </FormField>

          <FormField
            id="reg-password"
            label={locale === "bn" ? "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" : "Password (min 8 chars)"}
            error={fieldErrors.password}
            required
          >
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hasError={Boolean(fieldErrors.password)}
              required
            />
          </FormField>
        </div>

        <FormField
          id="reg-zone"
          label={locale === "bn" ? "ঢাকা কর্মাঞ্চল (৮টি অঞ্চল)" : "Dhaka Operational Zone"}
          hint={
            locale === "bn"
              ? "আপনার নিকটস্থ অঞ্চলে ম্যাচিং ও স্থানীয় সমন্বয়ের জন্য"
              : "Used for local coordination and matching"
          }
          error={fieldErrors.primaryZoneId}
          required
        >
          <Select
            id="reg-zone"
            value={primaryZoneId}
            onChange={(e) => setPrimaryZoneId(e.target.value)}
            hasError={Boolean(fieldErrors.primaryZoneId)}
          >
            {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
              <option key={z.id} value={z.id}>
                {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          id="reg-address"
          label={locale === "bn" ? "ঠিকানার নির্দেশনা (গোপন থাকবে)" : "Address Note (Private)"}
        >
          <Input
            id="reg-address"
            value={addressNote}
            onChange={(e) => setAddressNote(e.target.value)}
            placeholder={
              locale === "bn"
                ? "বাসা/রোড নম্বর (কেবল ম্যাচ হলে দৃশ্যমান)"
                : "Street/landmark (revealed only on match)"
            }
          />
        </FormField>

        {(role === "volunteer" || role === "organization") && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-ink">
              {locale === "bn" ? "সহায়তার বিভাগসমূহ *" : "Aid Categories *"}
            </span>
            <div className="flex flex-wrap gap-2">
              {HELP_CATEGORIES.map((cat) => {
                const active = categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    aria-pressed={active}
                    className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-moss bg-moss text-canvas"
                        : "border-sand bg-surface text-ink hover:bg-sand-soft"
                    }`}
                  >
                    {dict.categories[cat]}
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
        )}

        {role === "volunteer" && (
          <>
            <FormField
              id="reg-nid"
              label={
                locale === "bn"
                  ? "পরিচয় / রেফারেন্স তথ্য (অ্যাডমিন যাচাইয়ের জন্য)"
                  : "Verification Reference (For Admin Review)"
              }
            >
              <Input
                id="reg-nid"
                value={nidOrRefNote}
                onChange={(e) => setNidOrRefNote(e.target.value)}
                placeholder={
                  locale === "bn"
                    ? "যেমন: বিশ্ববিদ্যালয় / স্থানীয় রেফারেন্স"
                    : "e.g., University / local reference"
                }
              />
            </FormField>
            <FormField
              id="reg-bio"
              label={locale === "bn" ? "সংক্ষিপ্ত পরিচিতি" : "Short Volunteer Bio"}
            >
              <Textarea
                id="reg-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </FormField>
          </>
        )}

        {role === "organization" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="reg-org-type"
                label={locale === "bn" ? "সংস্থার ধরন" : "Organization Type"}
                error={fieldErrors.orgType}
                required
              >
                <Select
                  id="reg-org-type"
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

              <FormField
                id="reg-org-no"
                label={
                  locale === "bn"
                    ? "নিবন্ধন নম্বর (যদি থাকে)"
                    : "Registration No. (If Applicable)"
                }
              >
                <Input
                  id="reg-org-no"
                  value={registrationNo}
                  onChange={(e) => setRegistrationNo(e.target.value)}
                />
              </FormField>
            </div>

            <FormField
              id="reg-org-bn"
              label={
                locale === "bn"
                  ? "সংস্থার নাম (বাংলায়)"
                  : "Organization Name (Bengali)"
              }
            >
              <Input
                id="reg-org-bn"
                value={orgNameBn}
                onChange={(e) => setOrgNameBn(e.target.value)}
              />
            </FormField>

            <FormField
              id="reg-org-desc"
              label={
                locale === "bn"
                  ? "সংস্থার কার্যক্রম"
                  : "Organization Mission & Programs"
              }
            >
              <Textarea
                id="reg-org-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormField>
          </>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="mt-2 w-full"
        >
          {dict.nav.register}
        </Button>
      </form>

      <p className="mt-6 border-t border-sand-soft pt-5 text-center text-sm text-ink-muted">
        {locale === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
        <Link href="/login" className="font-semibold text-moss hover:underline">
          {dict.nav.login}
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <RegisterFormContent />
    </Suspense>
  );
}
