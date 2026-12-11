import { Suspense } from "react";
import { requireCitizenContext } from "@/lib/data/citizen";
import { CitizenShell } from "@/components/citizen/CitizenShell";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function CitizenLayoutGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, user, locale } = await requireCitizenContext();

  return (
    <CitizenShell
      displayName={profile.display_name}
      email={user.email ?? ""}
      initialLocale={locale}
    >
      {children}
    </CitizenShell>
  );
}

function CitizenLayoutFallback() {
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

export default function CitizenDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<CitizenLayoutFallback />}>
      <CitizenLayoutGuard>{children}</CitizenLayoutGuard>
    </Suspense>
  );
}
