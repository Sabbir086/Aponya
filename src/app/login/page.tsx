"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Buildings,
  Envelope,
  HandHeart,
  LockKey,
  MapPin,
  WarningCircle,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { loginAction } from "@/app/actions/auth";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { IconInput, PasswordInput } from "@/components/auth/AuthFields";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormControls";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? undefined;
  const callbackErr = searchParams.get("error");

  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    callbackErr ? "Authentication verification failed. Please sign in again." : null
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const dict = getDictionary(locale);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const res = await loginAction(email, password, nextPath);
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
            icon: <MapPin size={20} weight="duotone" aria-hidden="true" />,
            text: "নিজ এলাকার প্রয়োজনীয় সহায়তা খুঁজুন",
          },
          {
            icon: <HandHeart size={20} weight="duotone" aria-hidden="true" />,
            text: "স্বেচ্ছাসেবার মাধ্যমে মানুষের পাশে দাঁড়ান",
          },
          {
            icon: <Buildings size={20} weight="duotone" aria-hidden="true" />,
            text: "বিশ্বস্ত সংগঠনের সঙ্গে যুক্ত থাকুন",
          },
        ]
      : [
          {
            icon: <MapPin size={20} weight="duotone" aria-hidden="true" />,
            text: "Find verified help requests in your Dhaka zone",
          },
          {
            icon: <HandHeart size={20} weight="duotone" aria-hidden="true" />,
            text: "Stand beside neighbors through verified volunteering",
          },
          {
            icon: <Buildings size={20} weight="duotone" aria-hidden="true" />,
            text: "Coordinate with trusted NGOs and community groups",
          },
        ];

  return (
    <AuthSplitLayout
      activePath="/login"
      locale={locale}
      onLocaleChange={setLocale}
      eyebrow="APONYA COMMUNITY PLATFORM"
      headline={
        locale === "bn"
          ? "মানুষের পাশে, মানুষের জন্য।"
          : "Beside People, For People."
      }
      description={
        locale === "bn"
          ? "আপনার এলাকার মানুষের সঙ্গে যুক্ত হোন, প্রয়োজনের সময়ে সাহায্য পৌঁছে দিন এবং একসঙ্গে গড়ে তুলুন আরও সহানুভূতিশীল একটি সমাজ।"
          : "Connect with neighbors in your local zone, deliver timely assistance, and build a more compassionate society together."
      }
      benefits={benefits}
      trustFooter={
        locale === "bn"
          ? "নিরাপদ, গোপনীয় ও যাচাইকৃত সহায়তা ব্যবস্থার নিশ্চয়তা"
          : "Moderated, privacy-first, and 100% free across 8 Dhaka zones"
      }
    >
      <Badge tone="sage" icon={<LockKey size={14} weight="fill" />}>
        {locale === "bn" ? "নিরাপদ প্রবেশ" : "Secure Sign In"}
      </Badge>

      <h2 className="mt-4 font-heading text-2xl font-bold text-ink">
        {locale === "bn"
          ? "আপনার অ্যাকাউন্টে লগইন করুন"
          : "Sign in to your account"}
      </h2>
      <p className="mt-1.5 text-sm text-ink-muted">
        {locale === "bn"
          ? "নাগরিক, স্বেচ্ছাসেবক, সংস্থা বা অ্যাডমিন অ্যাকাউন্টে প্রবেশ করুন।"
          : "Access your Citizen, Volunteer, Organization, or Admin account."}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3.5 text-xs font-medium text-[#991B1B]"
        >
          <WarningCircle
            size={18}
            weight="fill"
            className="shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-4"
      >
        <FormField
          id="login-email"
          label={locale === "bn" ? "ইমেইল ঠিকানা" : "Email Address"}
          error={fieldErrors.email}
          required
        >
          <IconInput
            id="login-email"
            type="email"
            autoComplete="email"
            icon={<Envelope size={18} weight="duotone" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            hasError={Boolean(fieldErrors.email)}
            placeholder="name@example.com"
            required
          />
        </FormField>

        <FormField
          id="login-password"
          label={locale === "bn" ? "পাসওয়ার্ড" : "Password"}
          error={fieldErrors.password}
          required
        >
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            icon={<LockKey size={18} weight="duotone" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hasError={Boolean(fieldErrors.password)}
            placeholder={locale === "bn" ? "পাসওয়ার্ড লিখুন" : "Enter password"}
            showLabel={locale === "bn" ? "দেখুন" : "Show"}
            hideLabel={locale === "bn" ? "লুকান" : "Hide"}
            required
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="mt-2 w-full"
        >
          {dict.nav.login}
        </Button>
      </form>

      <p className="mt-6 border-t border-sand-soft pt-5 text-center text-sm text-ink-muted">
        {locale === "bn" ? "নতুন অ্যাকাউন্ট প্রয়োজন?" : "New to APONYA?"}{" "}
        <Link
          href="/register"
          className="font-semibold text-moss hover:underline"
        >
          {dict.nav.register}
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <LoginFormContent />
    </Suspense>
  );
}
