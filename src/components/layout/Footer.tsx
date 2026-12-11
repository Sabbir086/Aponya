import Link from "next/link";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer({ locale = "bn" }: { locale?: SupportedLocale }) {
  const dict = getDictionary(locale);

  return (
    <footer className="border-t border-sand bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center"
            >
              <BrandLogo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-muted">
              {locale === "bn"
                ? "নাগরিক, স্বেচ্ছাসেবক, এনজিও, সরকারি ও কমিউনিটি সংস্থাকে একত্রিত করে ঢাকার স্থানীয় সহায়তা সমন্বয়ের একটি মানবিক প্ল্যাটফর্ম।"
                : "A civic coordination platform connecting citizens, volunteers, NGOs, government, and community organizations across Dhaka."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="flex flex-col gap-2.5">
              <h3 className="font-heading font-bold text-ink">
                {locale === "bn" ? "প্ল্যাটফর্ম" : "Platform"}
              </h3>
              <Link href="/explore" prefetch={false} className="text-ink-muted hover:text-ink">
                {dict.nav.explore}
              </Link>
              <Link href="/zones" prefetch={false} className="text-ink-muted hover:text-ink">
                {dict.nav.zones}
              </Link>
              <Link href="/login" prefetch={false} className="text-ink-muted hover:text-ink">
                {dict.nav.login}
              </Link>
              <Link href="/register" prefetch={false} className="text-ink-muted hover:text-ink">
                {dict.nav.register}
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <h3 className="font-heading font-bold text-ink">
                {locale === "bn" ? "যুক্ত হোন" : "Participate"}
              </h3>
              <Link
                href="/register?role=citizen"
                prefetch={false}
                className="text-ink-muted hover:text-ink"
              >
                {dict.roles.citizen}
              </Link>
              <Link
                href="/register?role=volunteer"
                prefetch={false}
                className="text-ink-muted hover:text-ink"
              >
                {dict.roles.volunteer}
              </Link>
              <Link
                href="/register?role=organization"
                prefetch={false}
                className="text-ink-muted hover:text-ink"
              >
                {dict.roles.organization}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-sand bg-canvas p-4 text-xs leading-relaxed text-ink-muted">
            <p className="font-semibold text-ink">
              {locale === "bn" ? "অঞ্চল সম্পর্কিত তথ্য" : "Operational Zone Notice"}
            </p>
            <p className="mt-1.5">{dict.zoneDisclaimer}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-sand-soft pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} APONYA (আপন্যা) — Theme 02: Connect Communities
          </p>
          <p>
            {locale === "bn"
              ? "বিনামূল্যে ও নিরাপদ কমিউনিটি সহায়তা সমন্বয়"
              : "Free-tier open civic coordination"}
          </p>
        </div>
      </div>
    </footer>
  );
}
