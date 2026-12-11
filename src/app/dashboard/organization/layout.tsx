import { Suspense } from "react";
import { requireVerifiedOrgContext } from "@/lib/data/organization";
import { OrganizationShell } from "@/components/organization/OrganizationShell";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function OrganizationLayoutGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, orgProfile, user, locale } = await requireVerifiedOrgContext();

  return (
    <OrganizationShell
      displayName={profile.display_name}
      orgType={orgProfile.org_type}
      email={user.email ?? ""}
      initialLocale={locale}
    >
      {children}
    </OrganizationShell>
  );
}

function OrganizationLayoutFallback() {
  return (
    <div className="min-h-screen bg-canvas p-6">
      <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
        <RequestCardSkeleton />
        <RequestCardSkeleton />
        <RequestCardSkeleton />
      </div>
    </div>
  );
}

export default function OrganizationDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<OrganizationLayoutFallback />}>
      <OrganizationLayoutGuard>{children}</OrganizationLayoutGuard>
    </Suspense>
  );
}
