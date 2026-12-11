import { redirect } from "next/navigation";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import type { UserRole } from "@/types/database";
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

export async function RoleGuardStub({
  expectedRole,
}: {
  expectedRole: UserRole;
}) {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);
  let profile = initialProfile;

  if (!user) {
    redirect(`/login?next=/dashboard/${expectedRole}`);
  }

  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  const allowedPath = getDashboardPathForRole(
    profile.role,
    profile.verification_status
  );
  if (allowedPath !== `/dashboard/${expectedRole}`) {
    redirect(allowedPath);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-12 sm:px-6">
      <Card className="p-8">
        <Badge tone="success" icon={<ShieldCheck size={14} weight="fill" />}>
          Role Verified: {profile.role}
        </Badge>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          স্বাগতম, {profile.display_name}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Protected route active for role <strong>{profile.role}</strong> (status:{" "}
          <strong>{profile.verification_status}</strong>). Full dashboard UI will be
          implemented in Phase 5+.
        </p>
        <form action={signOutAction} className="mt-6">
          <Button type="submit" variant="outline">
            লগআউট করুন (Sign Out)
          </Button>
        </form>
      </Card>
    </main>
  );
}
