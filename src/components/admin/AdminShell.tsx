"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Buildings,
  CaretRight,
  ClipboardText,
  FileText,
  Gear,
  HandHeart,
  House,
  List,
  Megaphone,
  ShieldCheck,
  SignOut,
  UserCircle,
  Users,
  UsersThree,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { signOutAction } from "@/app/actions/auth";
import { setLocaleCookieAction } from "@/app/actions/citizen";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Dialog } from "@/components/ui/Dialog";
import { ToastProvider } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";

export interface AdminShellProps {
  displayName: string;
  email: string;
  initialLocale: SupportedLocale;
  isSuperAdmin?: boolean;
  primaryZoneId?: string | null;
  children: React.ReactNode;
}

export function AdminShell({
  displayName,
  email,
  initialLocale,
  isSuperAdmin = false,
  primaryZoneId = null,
  children,
}: AdminShellProps) {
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
      href: "/dashboard/admin",
      label: locale === "bn" ? "প্ল্যাটফর্ম সংক্ষিপ্তসার" : "Platform Overview",
      icon: <House size={17} weight="duotone" aria-hidden="true" />,
      exact: true,
    },
    {
      href: "/dashboard/admin/requests",
      label: locale === "bn" ? "অনুরোধ মডারেশন" : "Help Requests",
      icon: <ClipboardText size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/community-needs",
      label: locale === "bn" ? "কমিউনিটি প্রয়োজন" : "Community Needs",
      icon: <Megaphone size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/volunteers",
      label: locale === "bn" ? "স্বেচ্ছাসেবক যাচাই" : "Volunteers",
      icon: <UsersThree size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/organizations",
      label: locale === "bn" ? "সংস্থা যাচাই" : "Organizations",
      icon: <Buildings size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/programs",
      label: locale === "bn" ? "সহায়তা কর্মসূচি" : "Aid Programs",
      icon: <HandHeart size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/applications",
      label: locale === "bn" ? "আবেদন পর্যবেক্ষণ" : "Applications",
      icon: <FileText size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/users",
      label: locale === "bn" ? "ব্যবহারকারী তালিকা" : "Users",
      icon: <Users size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    ...(isSuperAdmin
      ? [
          {
            href: "/dashboard/admin/admins",
            label: locale === "bn" ? "জোন অ্যাডমিন" : "Zone Admins",
            icon: <ShieldCheck size={17} weight="fill" aria-hidden="true" />,
            exact: false,
          },
        ]
      : []),
    {
      href: "/dashboard/admin/audit-logs",
      label: locale === "bn" ? "অডিট লগ" : "Audit Logs",
      icon: <ShieldCheck size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
    {
      href: "/dashboard/admin/settings",
      label: locale === "bn" ? "প্ল্যাটফর্ম সেটিংস" : "Settings",
      icon: <Gear size={17} weight="duotone" aria-hidden="true" />,
      exact: false,
    },
  ];

  const currentNav = navItems.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );

  const sidebarLinks = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between gap-4 overflow-y-auto">
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex min-h-[44px] items-center"
        >
          <BrandLogo />
        </Link>

        <div className="rounded-xl border border-sand bg-sand-soft/60 px-3 py-2">
          <Badge tone="moss" icon={<ShieldCheck size={12} weight="fill" />}>
            {isSuperAdmin
              ? locale === "bn"
                ? "সুপার অ্যাডমিন · সকল অঞ্চল"
                : "Super Admin · All Zones"
              : primaryZoneId
                ? `${dict.roles.admin} · ${primaryZoneId}`
                : dict.roles.admin}
          </Badge>
          <p className="mt-1 truncate text-sm font-semibold text-ink">
            {displayName}
          </p>
          <p className="truncate text-xs text-ink-muted">{email}</p>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[40px] items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-moss text-canvas shadow-xs"
                    : "text-ink hover:bg-sand-soft/75"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <form action={signOutAction} className="pt-2">
        <button
          type="submit"
          className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-sand bg-canvas px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-[#FECACA] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
        >
          <SignOut size={18} aria-hidden="true" />
          <span>{locale === "bn" ? "প্রস্থান" : "Sign Out"}</span>
        </button>
      </form>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-sand bg-surface p-4 lg:block">
          <div className="sticky top-4 h-[calc(100vh-2rem)]">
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
                  aria-label="Open admin menu"
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-sand bg-surface text-ink lg:hidden"
                >
                  <List size={20} weight="bold" aria-hidden="true" />
                </button>

                <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
                  {currentNav && currentNav.href === "/dashboard/admin" ? (
                    <span className="truncate font-heading text-base font-bold text-ink">
                      {locale === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}
                    </span>
                  ) : (
                    <>
                      <Link href="/dashboard/admin" className="truncate text-ink-muted hover:text-ink">
                        {locale === "bn" ? "অ্যাডমিন" : "Admin"}
                      </Link>
                      {currentNav && (
                        <>
                          <CaretRight size={13} className="shrink-0 text-ink-muted" aria-hidden="true" />
                          <span className="truncate font-semibold text-ink">
                            {currentNav.label}
                          </span>
                        </>
                      )}
                    </>
                  )}
                </nav>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <LanguageToggle locale={locale} onToggle={handleLocaleToggle} />
                <span
                  aria-label={displayName}
                  title={displayName}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-surface text-moss"
                >
                  <UserCircle size={24} weight="duotone" aria-hidden="true" />
                </span>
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
