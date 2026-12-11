import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  getCurrentUserProfile,
  getDashboardPathForRole,
} from "@/lib/auth/profile";

async function DashboardRedirectContent(): Promise<React.ReactNode> {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserProfile(supabase);
  if (!user || !profile) {
    redirect("/login");
  }
  redirect(getDashboardPathForRole(profile.role, profile.verification_status));
  return null;
}

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <DashboardRedirectContent />
    </Suspense>
  );
}
