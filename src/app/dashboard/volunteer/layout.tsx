import { Suspense } from "react";
import { requireVerifiedVolunteerContext } from "@/lib/data/volunteer";
import { VolunteerShell } from "@/components/volunteer/VolunteerShell";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function VolunteerLayoutGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, user, locale } = await requireVerifiedVolunteerContext();

  return (
    <VolunteerShell
      displayName={profile.display_name}
      email={user.email ?? ""}
      initialLocale={locale}
    >
      {children}
    </VolunteerShell>
  );
}

function VolunteerLayoutFallback() {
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

export default function VolunteerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<VolunteerLayoutFallback />}>
      <VolunteerLayoutGuard>{children}</VolunteerLayoutGuard>
    </Suspense>
  );
}
