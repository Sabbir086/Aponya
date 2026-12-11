"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { EnvelopeSimple } from "@phosphor-icons/react";
import { type SupportedLocale } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar activePath="/register" locale={locale} onLocaleChange={setLocale} />
      <main className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand-soft text-moss">
            <EnvelopeSimple size={30} weight="duotone" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "আপনার ইমেইল যাচাই করুন" : "Check your email to verify"}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {locale === "bn"
              ? `আমরা ${email ?? "আপনার ইমেইলে"} একটি যাচাইকরণ লিংক পাঠিয়েছি। লিংকটিতে ক্লিক করে আপনার অ্যাকাউন্ট সক্রিয় করুন।`
              : `We sent a confirmation link to ${email ?? "your email address"}. Click the link to activate your session.`}
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link href="/login">
              <Button variant="primary">
                {locale === "bn" ? "লগইন পাতায় যান" : "Go to Sign In"}
              </Button>
            </Link>
          </div>
        </Card>
      </main>
      <Footer locale={locale} />
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
