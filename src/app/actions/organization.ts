"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createMaskedName, getCurrentUserProfile } from "@/lib/auth/profile";
import { uuidSchema } from "@/lib/validators/citizen";
import {
  createAidProgramSchema,
  createCommunityNeedSchema,
  createPledgeSchema,
  updateAidProgramSchema,
  updateOrgProfileSchema,
  type CreateAidProgramInput,
  type CreateCommunityNeedInput,
  type CreatePledgeInput,
  type UpdateAidProgramInput,
  type UpdateOrgProfileInput,
} from "@/lib/validators/organization";
import { setLocaleCookieAction, type ActionResponse } from "@/app/actions/citizen";

async function requireVerifiedOrgSession() {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserProfile(supabase);
  if (!user || !profile) {
    return { error: "Authentication required." } as const;
  }
  if (profile.role !== "organization") {
    return { error: "Only Organization accounts may perform this action." } as const;
  }
  if (profile.verification_status !== "verified") {
    return {
      error: "Your Organization must be verified by an Admin before performing this action.",
    } as const;
  }
  return { supabase, user, profile } as const;
}

export async function createCommunityNeedAction(
  rawInput: CreateCommunityNeedInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = createCommunityNeedSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { data, error } = await ctx.supabase
    .from("community_needs")
    .insert({
      reporter_id: ctx.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      zone_id: parsed.data.zone_id,
      locality_landmark: parsed.data.locality_landmark,
      affected_households: parsed.data.affected_households ?? null,
      urgency: parsed.data.urgency,
      status: "pending_review",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Unable to submit community need." };
  }

  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/needs");
  return { ok: true, id: String(data.id) };
}

export async function createCommunityPledgeAction(
  rawInput: CreatePledgeInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = createPledgeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid pledge input." };
  }

  if (parsed.data.aid_program_id) {
    const { data: prog } = await ctx.supabase
      .from("aid_programs")
      .select("id")
      .eq("id", parsed.data.aid_program_id)
      .eq("organization_id", ctx.user.id)
      .maybeSingle();
    if (!prog) {
      return { ok: false, error: "Selected Aid Program does not belong to your organization." };
    }
  }

  const { data, error } = await ctx.supabase
    .from("community_need_pledges")
    .insert({
      need_id: parsed.data.need_id,
      responder_id: ctx.user.id,
      aid_program_id: parsed.data.aid_program_id || null,
      pledge_note: parsed.data.pledge_note,
      status: "pledged",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Unable to submit pledge." };
  }

  revalidatePath("/dashboard/organization/needs");
  revalidatePath("/dashboard/organization/pledges");
  return { ok: true, id: String(data.id) };
}

export async function createAidProgramAction(
  rawInput: CreateAidProgramInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = createAidProgramSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { data, error } = await ctx.supabase
    .from("aid_programs")
    .insert({
      organization_id: ctx.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      target_zone_ids: parsed.data.target_zone_ids,
      capacity_total: parsed.data.capacity_total,
      capacity_used: 0,
      schedule_text: parsed.data.schedule_text,
      status: "active",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Unable to create Aid Program." };
  }

  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/programs");
  return { ok: true, id: String(data.id) };
}

export async function updateAidProgramAction(
  rawInput: UpdateAidProgramInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = updateAidProgramSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { data: existing } = await ctx.supabase
    .from("aid_programs")
    .select("id, capacity_used, status")
    .eq("id", parsed.data.id)
    .eq("organization_id", ctx.user.id)
    .maybeSingle();

  if (!existing) {
    return { ok: false, error: "Aid Program not found or unauthorized." };
  }

  if (existing.status === "suspended") {
    return { ok: false, error: "Suspended programs can only be reinstated by an Admin." };
  }

  if (parsed.data.capacity_total < existing.capacity_used) {
    return {
      ok: false,
      error: `Total capacity cannot be less than already approved beneficiaries (${existing.capacity_used}).`,
    };
  }

  const { error } = await ctx.supabase
    .from("aid_programs")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      target_zone_ids: parsed.data.target_zone_ids,
      capacity_total: parsed.data.capacity_total,
      schedule_text: parsed.data.schedule_text,
      status: parsed.data.status,
    })
    .eq("id", parsed.data.id)
    .eq("organization_id", ctx.user.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/programs");
  revalidatePath(`/dashboard/organization/programs/${parsed.data.id}`);
  return { ok: true };
}

export async function reviewProgramApplicationAction(
  applicationId: string,
  decision: "approved" | "waitlisted" | "declined"
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(applicationId);
  if (!idCheck.success) return { ok: false, error: "Invalid application ID." };

  const { error } = await ctx.supabase.rpc("review_program_application", {
    p_application_id: idCheck.data,
    p_decision: decision,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/programs");
  revalidatePath("/dashboard/organization/applications");
  return { ok: true };
}

export async function cancelProgramApplicationByOrgAction(
  applicationId: string
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(applicationId);
  if (!idCheck.success) return { ok: false, error: "Invalid application ID." };

  const { error } = await ctx.supabase.rpc("cancel_program_application", {
    p_application_id: idCheck.data,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/programs");
  revalidatePath("/dashboard/organization/applications");
  return { ok: true };
}

export async function updateOrgProfileAction(
  rawInput: UpdateOrgProfileInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedOrgSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = updateOrgProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { error: profErr } = await ctx.supabase
    .from("profiles")
    .update({
      display_name: parsed.data.display_name,
      masked_name: createMaskedName(parsed.data.display_name),
      primary_zone_id: parsed.data.primary_zone_id,
      preferred_lang: parsed.data.preferred_lang,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ctx.user.id);

  if (profErr) return { ok: false, error: profErr.message };

  const { error: orgErr } = await ctx.supabase
    .from("organization_profiles")
    .upsert(
      {
        user_id: ctx.user.id,
        org_type: parsed.data.org_type,
        org_name_bn: parsed.data.org_name_bn || null,
        registration_no: parsed.data.registration_no || null,
        categories: parsed.data.categories,
        served_zone_ids: parsed.data.served_zone_ids,
        description: parsed.data.description || null,
      },
      { onConflict: "user_id" }
    );

  if (orgErr) return { ok: false, error: orgErr.message };

  const { error: contactErr } = await ctx.supabase
    .from("profile_contacts")
    .upsert(
      {
        user_id: ctx.user.id,
        phone: parsed.data.phone,
        alternate_phone: parsed.data.alternate_phone || null,
        address_note: parsed.data.address_note || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

  if (contactErr) return { ok: false, error: contactErr.message };

  await setLocaleCookieAction(parsed.data.preferred_lang);
  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/organization/profile");
  return { ok: true };
}
