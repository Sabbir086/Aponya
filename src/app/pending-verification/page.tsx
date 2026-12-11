import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClockCountdown, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import {
  ensureProfileInitialized,
  getCurrentUserProfile,
  getDashboardPathForRole,
} from "@/lib/auth/profile";
import { signOutAction } from "@/app/actions/auth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

async function PendingVerificationContent() {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);
  let profile = initialProfile;

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  const dest = getDashboardPathForRole(
    profile.role,
    profile.verification_status
  );
  if (dest !== "/pending-verification") {
    redirect(dest);
  }

  const isRejected =
    profile.verification_status === "rejected" ||
    profile.verification_status === "suspended";

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-12 sm:px-6">
      <Card className="p-8">
        <Badge
          tone={isRejected ? "critical" : "warning"}
          icon={
            isRejected ? (
              <WarningCircle size={14} weight="fill" />
            ) : (
              <ClockCountdown size={14} weight="fill" />
            )
          }
        >
          {profile.verification_status}
        </Badge>

        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          অ্যাকাউন্ট যাচাইকরণ অপেক্ষমাণ
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          স্বাগতম, <strong className="text-ink">{profile.display_name}</strong> (
          {profile.role})। নিরাপত্তার স্বার্থে আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক
          ম্যানুয়ালি যাচাই না হওয়া পর্যন্ত সহায়তা প্রস্তাব বা কর্মসূচি প্রকাশ সীমিত রাখা
          হয়েছে।
        </p>

        {profile.verification_note && (
          <div className="mt-4 rounded-xl border border-sand bg-sand-soft/70 p-3.5 text-xs text-ink">
            <strong>Admin Note:</strong> {profile.verification_note}
          </div>
        )}

        <form action={signOutAction} className="mt-6">
          <Button type="submit" variant="outline">
            লগআউট করুন (Sign Out)
          </Button>
        </form>
      </Card>
    </main>
  );
}

export default function PendingVerificationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <PendingVerificationContent />
    </Suspense>
  );
}
