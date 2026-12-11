import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  ensureProfileInitialized,
  getDashboardPathForRole,
} from "@/lib/auth/profile";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  const { profile } = await ensureProfileInitialized(supabase, data.user);
  if (!profile) {
    return NextResponse.redirect(`${origin}/login?error=profile_incomplete`);
  }

  const dest = getDashboardPathForRole(
    profile.role,
    profile.verification_status
  );
  return NextResponse.redirect(`${origin}${dest}`);
}
