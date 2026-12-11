"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CaretRight,
  CheckCircle,
  Compass,
  HandHeart,
  Handshake,
  House,
  List,
  ShieldCheck,
  SignOut,
  UserCircle,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { signOutAction } from "@/app/actions/auth";
import { setLocaleCookieAction } from "@/app/actions/citizen";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Dialog } from "@/components/ui/Dialog";
import { ToastProvider } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";

export interface VolunteerShellProps {
  displayName: string;
  email: string;
  initialLocale: SupportedLocale;
  children: React.ReactNode;
}

export function VolunteerShell({
  displayName,
  email,
  initialLocale,
  children,
}: VolunteerShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [locale, setLocale] = React.useState<SupportedLocale>(initialLocale);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const dict = getDictionary(locale);

  async function handleLocaleToggle(next: SupportedLocale) {
    setLocale(next);
    await setLocaleCookieAction(next);
    router.refresh();
  }

  const navItems = [
    {
      href: "/dashboard/volunteer",
      label: locale === "bn" ? "ড্যাশবোর্ড" : "Overview",
      icon: <House size={18} weight="duotone" aria-hidden="true" />,
      exact: true,
    },
    {
      href: "/dashboard/volunteer/requests",
      label: locale === "bn" ? "সহায়তা খুঁজুন" : "Discover Requests",
      icon: <Compass size={18} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/volunteer/offers",
      label: locale === "bn" ? "আমার প্রস্তাবসমূহ" : "My Offers",
      icon: <Handshake size={18} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/volunteer/history",
      label: locale === "bn" ? "সম্পন্ন সহায়তা" : "Completed History",
      icon: <CheckCircle size={18} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/volunteer/profile",
      label: locale === "bn" ? "স্বেচ্ছাসেবক প্রোফাইল" : "Volunteer Profile",
      icon: <UserCircle size={18} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
  ];

  function isItemActive(href: string, exact: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  const breadcrumbs = React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const crumbs: Array<{ href: string; label: string }> = [
      {
        href: "/dashboard/volunteer",
        label: locale === "bn" ? "স্বেচ্ছাসেবক ড্যাশবোর্ড" : "Volunteer Dashboard",
      },
    ];
    if (parts[2] === "requests") {
      crumbs.push({
        href: "/dashboard/volunteer/requests",
        label: locale === "bn" ? "সহায়তা খুঁজুন" : "Discover",
      });
      if (parts[3]) {
        crumbs.push({
          href: pathname,
          label: locale === "bn" ? "বিস্তারিত" : "Details",
        });
      }
    } else if (parts[2] === "offers") {
      crumbs.push({
        href: "/dashboard/volunteer/offers",
        label: locale === "bn" ? "আমার প্রস্তাব" : "My Offers",
      });
    } else if (parts[2] === "history") {
      crumbs.push({
        href: "/dashboard/volunteer/history",
        label: locale === "bn" ? "ইতিহাস" : "History",
      });
    } else if (parts[2] === "profile") {
      crumbs.push({
        href: "/dashboard/volunteer/profile",
        label: locale === "bn" ? "প্রোফাইল" : "Profile",
      });
    }
    return crumbs;
  }, [pathname, locale]);

  const sidebarLinks = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex min-h-[44px] items-center"
        >
          <BrandLogo />
        </Link>

        <div className="rounded-xl border border-sand bg-sand-soft/60 px-3 py-2.5">
          <Badge tone="success" icon={<ShieldCheck size={13} weight="fill" />}>
            {locale === "bn" ? "যাচাইকৃত স্বেচ্ছাসেবক" : "Verified Volunteer"}
          </Badge>
          <p className="mt-1.5 truncate text-sm font-semibold text-ink">
            {displayName}
          </p>
          <p className="truncate text-xs text-ink-muted">{email}</p>
        </div>

        <nav aria-label="Volunteer dashboard navigation" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = isItemActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-moss text-canvas shadow-xs"
                    : "text-ink hover:bg-sand-soft"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <form action={signOutAction} className="border-t border-sand pt-4">
        <button
          type="submit"
          className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
        >
          <SignOut size={18} aria-hidden="true" />
          <span>{locale === "bn" ? "লগআউট করুন" : "Sign Out"}</span>
        </button>
      </form>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-sand bg-surface p-5 lg:block">
          <div className="sticky top-5 h-[calc(100vh-2.5rem)]">
            {sidebarLinks()}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col overflow-x-hidden">
          <header className="sticky top-0 z-30 border-b border-sand bg-canvas/95 backdrop-blur-xs">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open volunteer menu"
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-sand bg-surface text-ink lg:hidden"
                >
                  <List size={20} weight="bold" aria-hidden="true" />
                </button>

                <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
                  {breadcrumbs.map((crumb, idx) => (
                    <React.Fragment key={crumb.href}>
                      {idx > 0 && (
                        <CaretRight size={13} className="shrink-0 text-ink-muted" aria-hidden="true" />
                      )}
                      {idx === breadcrumbs.length - 1 ? (
                        <span className="truncate font-semibold text-ink">
                          {crumb.label}
                        </span>
                      ) : (
                        <Link href={crumb.href} className="truncate text-ink-muted hover:text-ink">
                          {crumb.label}
                        </Link>
                      )}
                    </React.Fragment>
                  ))}
                </nav>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <LanguageToggle locale={locale} onToggle={handleLocaleToggle} />
                <Link
                  href="/dashboard/volunteer/profile"
                  className="hidden min-h-[44px] items-center gap-2 rounded-xl border border-sand bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sand-soft sm:inline-flex"
                >
                  <UserCircle size={18} className="text-moss" aria-hidden="true" />
                  <span className="max-w-[120px] truncate">{displayName}</span>
                </Link>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
        </div>

        <Dialog
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={dict.brand.name}
          mode="drawer"
        >
          {sidebarLinks(() => setDrawerOpen(false))}
        </Dialog>
      </div>
    </ToastProvider>
  );
}
