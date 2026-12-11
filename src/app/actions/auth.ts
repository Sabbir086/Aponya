"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ensureProfileInitialized,
  getCurrentUserProfile,
  getDashboardPathForRole,
} from "@/lib/auth/profile";
import {
  loginSchema,
  registerSchema,
  type RegisterInput,
} from "@/lib/validators/auth";

export interface AuthActionResult {
  error?: string;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
}

export async function loginAction(
  email: string,
  password: string,
  nextPath?: string
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Please check your email and password.", fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "Invalid email or password." };
  }

  let { profile } = await getCurrentUserProfile(supabase);
  if (!profile) {
    const init = await ensureProfileInitialized(supabase, data.user);
    profile = init.profile;
  }

  if (!profile) {
    return {
      error: "Account profile is incomplete. Please contact support.",
    };
  }

  const defaultDest = getDashboardPathForRole(
    profile.role,
    profile.verification_status
  );

  // Only honor safe relative nextPath matching the user's own authorized role home
  const safeNext =
    nextPath &&
    defaultDest.startsWith("/dashboard") &&
    (nextPath === defaultDest || nextPath.startsWith(`${defaultDest}/`)) &&
    !nextPath.startsWith("//") &&
    !nextPath.includes("://")
      ? nextPath
      : defaultDest;

  return { redirectTo: safeNext };
}

export async function registerAction(
  rawInput: RegisterInput
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      error: "Please fix the highlighted registration fields.",
      fieldErrors,
    };
  }

  const input = parsed.data;
  const supabase = await createClient();
  const hdrs = await headers();
  const origin = hdrs.get("origin") ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        role: input.role,
        displayName: input.displayName,
        phone: input.phone,
        primaryZoneId: input.primaryZoneId,
        addressNote: input.addressNote,
        preferredLang: input.preferredLang,
        categories: input.categories,
        servedZoneIds: input.servedZoneIds,
        nidOrRefNote: input.nidOrRefNote,
        bio: input.bio,
        orgType: input.orgType,
        orgNameBn: input.orgNameBn,
        registrationNo: input.registrationNo,
        description: input.description,
      },
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("rate limit") || msg.includes("rate_limit")) {
      return {
        error:
          "ইমেইল পাঠানোর সীমা পূর্ণ হয়েছে (Supabase Free Tier সীমা)। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Supabase Dashboard থেকে Confirm Email বন্ধ করুন / Custom SMTP যুক্ত করুন।",
      };
    }
    if (msg.includes("already registered") || msg.includes("already exists")) {
      return {
        error: "এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন।",
      };
    }
    return { error: error.message };
  }

  if (!data.user) {
    return { error: "Unable to create account right now." };
  }

  // If email confirmation is required (no active session), route to verify-email
  if (!data.session) {
    return {
      redirectTo: `/auth/verify-email?email=${encodeURIComponent(input.email)}`,
    };
  }

  const { profile, error: profErr } = await ensureProfileInitialized(
    supabase,
    data.user,
    input
  );

  if (profErr || !profile) {
    return { error: profErr ?? "Failed to initialize user profile." };
  }

  return {
    redirectTo: getDashboardPathForRole(
      profile.role,
      profile.verification_status
    ),
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
