"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserProfile } from "@/lib/auth/profile";
import {
  assignZoneAdminSchema,
  moderateCommunityNeedSchema,
  moderateHelpRequestSchema,
  moderateProgramSchema,
  toggleZoneSchema,
  verifyAccountSchema,
} from "@/lib/validators/admin";
import type { ActionResponse } from "@/app/actions/citizen";

async function requireAdminSession() {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserProfile(supabase);
  if (!user || !profile) {
    return { error: "Authentication required." } as const;
  }
  if (profile.role !== "admin") {
    return { error: "Admin privileges required." } as const;
  }
  return { supabase, user, profile } as const;
}

export async function moderateHelpRequestAction(rawInput: {
  request_id: string;
  decision: "approved" | "rejected" | "fulfilled";
  moderation_note?: string;
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = moderateHelpRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { data: current } = await ctx.supabase
    .from("help_requests")
    .select("id, status")
    .eq("id", parsed.data.request_id)
    .maybeSingle();

  if (!current) return { ok: false, error: "Help request not found." };

  if (parsed.data.decision === "fulfilled") {
    if (!["approved", "matched", "in_progress"].includes(current.status)) {
      return {
        ok: false,
        error: "Only approved, matched, or in-progress requests can be marked completed.",
      };
    }
  } else if (!["pending_review", "rejected"].includes(current.status)) {
    return {
      ok: false,
      error: "Only pending_review or rejected requests can be moderated.",
    };
  }

  const { error } = await ctx.supabase
    .from("help_requests")
    .update({
      status: parsed.data.decision,
      moderation_note: parsed.data.moderation_note || null,
      reviewed_by: ctx.user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.request_id);

  if (error) return { ok: false, error: error.message };

  await ctx.supabase.from("audit_logs").insert({
    actor_id: ctx.user.id,
    action:
      parsed.data.decision === "approved"
        ? "approve_help_request"
        : parsed.data.decision === "fulfilled"
          ? "complete_help_request"
          : "reject_help_request",
    target_type: "help_request",
    target_id: parsed.data.request_id,
    metadata: {
      previous_status: current.status,
      new_status: parsed.data.decision,
      note: parsed.data.moderation_note || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/requests");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}

export async function moderateCommunityNeedAction(rawInput: {
  need_id: string;
  decision: "published" | "rejected" | "addressed" | "archived";
  moderation_note?: string;
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = moderateCommunityNeedSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { data: current } = await ctx.supabase
    .from("community_needs")
    .select("id, status")
    .eq("id", parsed.data.need_id)
    .maybeSingle();

  if (!current) return { ok: false, error: "Community need not found." };

  const { error } = await ctx.supabase
    .from("community_needs")
    .update({
      status: parsed.data.decision,
      moderation_note: parsed.data.moderation_note || null,
      reviewed_by: ctx.user.id,
    })
    .eq("id", parsed.data.need_id);

  if (error) return { ok: false, error: error.message };

  await ctx.supabase.from("audit_logs").insert({
    actor_id: ctx.user.id,
    action: `moderate_community_need_${parsed.data.decision}`,
    target_type: "community_need",
    target_id: parsed.data.need_id,
    metadata: {
      previous_status: current.status,
      new_status: parsed.data.decision,
      note: parsed.data.moderation_note || null,
    },
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/community-needs");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}

export async function verifyResponderAccountAction(rawInput: {
  user_id: string;
  decision: "verified" | "rejected" | "suspended";
  verification_note?: string;
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = verifyAccountSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (parsed.data.user_id === ctx.user.id) {
    return { ok: false, error: "Admins cannot modify their own verification status." };
  }

  const { data: target } = await ctx.supabase
    .from("profiles")
    .select("id, role, verification_status")
    .eq("id", parsed.data.user_id)
    .maybeSingle();

  if (!target) return { ok: false, error: "User profile not found." };
  if (target.role !== "volunteer" && target.role !== "organization") {
    return {
      ok: false,
      error: "Only Volunteer and Organization accounts require verification.",
    };
  }

  const { error } = await ctx.supabase
    .from("profiles")
    .update({
      verification_status: parsed.data.decision,
      verification_note: parsed.data.verification_note || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.user_id);

  if (error) return { ok: false, error: error.message };

  await ctx.supabase.from("audit_logs").insert({
    actor_id: ctx.user.id,
    action: `${parsed.data.decision}_${target.role}`,
    target_type: "profile",
    target_id: parsed.data.user_id,
    metadata: {
      role: target.role,
      previous_status: target.verification_status,
      new_status: parsed.data.decision,
      note: parsed.data.verification_note || null,
    },
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/volunteers");
  revalidatePath("/dashboard/admin/organizations");
  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}

export async function moderateProgramStatusAction(rawInput: {
  program_id: string;
  decision: "active" | "suspended";
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = moderateProgramSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  const { error } = await ctx.supabase
    .from("aid_programs")
    .update({ status: parsed.data.decision })
    .eq("id", parsed.data.program_id);

  if (error) return { ok: false, error: error.message };

  await ctx.supabase.from("audit_logs").insert({
    actor_id: ctx.user.id,
    action: `program_${parsed.data.decision}`,
    target_type: "aid_program",
    target_id: parsed.data.program_id,
    metadata: { new_status: parsed.data.decision },
  });

  revalidatePath("/dashboard/admin/programs");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}

export async function toggleZoneEnabledAction(rawInput: {
  zone_id: string;
  is_enabled: boolean;
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = toggleZoneSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: "Invalid zone input" };

  const { error } = await ctx.supabase
    .from("zones")
    .update({ is_enabled: parsed.data.is_enabled })
    .eq("id", parsed.data.zone_id);

  if (error) return { ok: false, error: error.message };

  await ctx.supabase.from("audit_logs").insert({
    actor_id: ctx.user.id,
    action: parsed.data.is_enabled ? "enable_zone" : "disable_zone",
    target_type: "zone",
    target_id: ctx.user.id,
    metadata: { zone_id: parsed.data.zone_id, is_enabled: parsed.data.is_enabled },
  });

  revalidatePath("/dashboard/admin/settings");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}

export async function assignZoneAdminAction(rawInput: {
  target_user_id: string;
  zone_id: string | null;
  action: "approve" | "revoke";
}): Promise<ActionResponse> {
  const ctx = await requireAdminSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  if (!ctx.profile.is_super_admin) {
    return {
      ok: false,
      error: "Only the Super Admin can approve or manage Zone Admins.",
    };
  }

  const parsed = assignZoneAdminSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { error } = await ctx.supabase.rpc("assign_zone_admin", {
    p_target_user_id: parsed.data.target_user_id,
    p_zone_id: parsed.data.zone_id,
    p_action: parsed.data.action,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/admins");
  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin/audit-logs");
  return { ok: true };
}
