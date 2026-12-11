import { Suspense } from "react";
import { requireAdminContext } from "@/lib/data/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function AdminLayoutGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, user, locale } = await requireAdminContext();

  return (
    <AdminShell
      displayName={profile.display_name}
      email={user.email ?? ""}
      initialLocale={locale}
      isSuperAdmin={Boolean(profile.is_super_admin)}
      primaryZoneId={profile.primary_zone_id}
    >
      {children}
    </AdminShell>
  );
}

function AdminLayoutFallback() {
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

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <AdminLayoutGuard>{children}</AdminLayoutGuard>
    </Suspense>
  );
}
