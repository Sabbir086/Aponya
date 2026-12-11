import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { UserRole, VerificationStatus } from "@/types/database";
import { registerSchema, type RegisterInput } from "@/lib/validators/auth";

export interface UserProfile {
  id: string;
  role: UserRole;
  is_super_admin?: boolean;
  display_name: string;
  masked_name: string;
  verification_status: VerificationStatus;
  verification_note: string | null;
  primary_zone_id: string | null;
  preferred_lang: "bn" | "en";
}

export function createMaskedName(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "নাগরিক";
  if (parts.length === 1) {
    const first = parts[0];
    return first.length > 2 ? `${first.slice(0, 2)}.` : first;
  }
  const first = parts[0];
  const lastInitial = parts[parts.length - 1][0];
  return `${first} ${lastInitial}.`;
}

export function getDashboardPathForRole(
  role: UserRole,
  verificationStatus: VerificationStatus
): string {
  if (
    (role === "volunteer" || role === "organization") &&
    verificationStatus !== "verified"
  ) {
    return "/pending-verification";
  }
  switch (role) {
    case "citizen":
      return "/dashboard/citizen";
    case "volunteer":
      return "/dashboard/volunteer";
    case "organization":
      return "/dashboard/organization";
    case "admin":
      return "/dashboard/admin";
  }
}

export async function getCurrentUserProfile(
  supabase: SupabaseClient
): Promise<{ user: User | null; profile: UserProfile | null }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .select(
      "id, role, is_super_admin, display_name, masked_name, verification_status, verification_note, primary_zone_id, preferred_lang"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profErr) {
    const { data: fallback } = await supabase
      .from("profiles")
      .select(
        "id, role, display_name, masked_name, verification_status, verification_note, primary_zone_id, preferred_lang"
      )
      .eq("id", user.id)
      .maybeSingle();
    return {
      user,
      profile: fallback
        ? ({ ...fallback, is_super_admin: false } as UserProfile)
        : null,
    };
  }

  return { user, profile: (profile as UserProfile | null) ?? null };
}

/**
 * Idempotently creates the authenticated user's profile, private contact, and
 * role-specific sub-profile if missing. Never accepts `admin` or `verified`
 * from client metadata.
 */
export async function ensureProfileInitialized(
  supabase: SupabaseClient,
  user: User,
  explicitInput?: RegisterInput
): Promise<{ profile: UserProfile | null; error: string | null }> {
  const { data: existing } = await supabase
    .from("profiles")
    .select(
      "id, role, display_name, masked_name, verification_status, verification_note, primary_zone_id, preferred_lang"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (existing) {
    return { profile: existing as UserProfile, error: null };
  }

  let input = explicitInput;
  if (!input && user.user_metadata) {
    const parsed = registerSchema.safeParse({
      ...user.user_metadata,
      email: user.email ?? user.user_metadata.email,
      password: "Placeholder#123", // Password already validated at signUp
    });
    if (parsed.success) {
      input = parsed.data;
    }
  }

  if (!input) {
    return { profile: null, error: "Profile metadata is incomplete." };
  }

  // Enforce safe role & initial verification status (never trust client for admin/verified)
  const safeRole = input.role;
  const initialStatus: VerificationStatus =
    safeRole === "citizen" ? "active" : "pending";

  const { error: profErr } = await supabase.from("profiles").insert({
    id: user.id,
    role: safeRole,
    display_name: input.displayName,
    masked_name: createMaskedName(input.displayName),
    verification_status: initialStatus,
    primary_zone_id: input.primaryZoneId,
    preferred_lang: input.preferredLang,
  });

  if (profErr && profErr.code !== "23505") {
    return { profile: null, error: profErr.message };
  }

  await supabase.from("profile_contacts").upsert(
    {
      user_id: user.id,
      phone: input.phone,
      address_note: input.addressNote || null,
    },
    { onConflict: "user_id" }
  );

  if (safeRole === "volunteer") {
    const zones =
      input.servedZoneIds.length > 0
        ? input.servedZoneIds
        : [input.primaryZoneId];
    await supabase.from("volunteer_profiles").upsert(
      {
        user_id: user.id,
        categories: input.categories,
        served_zone_ids: zones,
        nid_or_ref_note: input.nidOrRefNote || null,
        bio: input.bio || null,
      },
      { onConflict: "user_id" }
    );
  } else if (safeRole === "organization" && input.orgType) {
    const zones =
      input.servedZoneIds.length > 0
        ? input.servedZoneIds
        : [input.primaryZoneId];
    await supabase.from("organization_profiles").upsert(
      {
        user_id: user.id,
        org_type: input.orgType,
        org_name_bn: input.orgNameBn || null,
        registration_no: input.registrationNo || null,
        categories: input.categories,
        served_zone_ids: zones,
        description: input.description || null,
      },
      { onConflict: "user_id" }
    );
  }

  const { data: created } = await supabase
    .from("profiles")
    .select(
      "id, role, display_name, masked_name, verification_status, verification_note, primary_zone_id, preferred_lang"
    )
    .eq("id", user.id)
    .maybeSingle();

  return { profile: (created as UserProfile | null) ?? null, error: null };
}
