"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createMaskedName, getCurrentUserProfile } from "@/lib/auth/profile";
import { uuidSchema } from "@/lib/validators/citizen";
import {
  submitOfferSchema,
  updateVolunteerProfileSchema,
  type SubmitOfferInput,
  type UpdateVolunteerProfileInput,
} from "@/lib/validators/volunteer";
import { setLocaleCookieAction, type ActionResponse } from "@/app/actions/citizen";

async function requireVerifiedVolunteerSession() {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserProfile(supabase);
  if (!user || !profile) {
    return { error: "Authentication required." } as const;
  }
  if (profile.role !== "volunteer") {
    return { error: "Only Volunteer accounts may perform this action." } as const;
  }
  if (profile.verification_status !== "verified") {
    return {
      error: "Your Volunteer account must be verified by an Admin first.",
    } as const;
  }
  return { supabase, user, profile } as const;
}

export async function submitSupportOfferAction(
  rawInput: SubmitOfferInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedVolunteerSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = submitOfferSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please fix the highlighted offer fields.",
      fieldErrors,
    };
  }

  const { data: reqRow } = await ctx.supabase
    .from("help_requests")
    .select("id, status")
    .eq("id", parsed.data.request_id)
    .maybeSingle();

  if (!reqRow || reqRow.status !== "approved") {
    return {
      ok: false,
      error: "This request is no longer open for new offers.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("support_offers")
    .insert({
      request_id: parsed.data.request_id,
      responder_id: ctx.user.id,
      message: parsed.data.message,
      match_score: parsed.data.match_score ?? null,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "You already have an active offer on this request.",
      };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/volunteer");
  revalidatePath("/dashboard/volunteer/requests");
  revalidatePath(`/dashboard/volunteer/requests/${parsed.data.request_id}`);
  revalidatePath("/dashboard/volunteer/offers");
  return { ok: true, id: String(data.id) };
}

export async function withdrawOfferAction(
  offerId: string
): Promise<ActionResponse> {
  const ctx = await requireVerifiedVolunteerSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("withdraw_support_offer", {
    p_offer_id: idCheck.data,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/volunteer");
  revalidatePath("/dashboard/volunteer/offers");
  revalidatePath("/dashboard/volunteer/requests");
  return { ok: true };
}

export async function startOfferDeliveryAction(
  offerId: string
): Promise<ActionResponse> {
  const ctx = await requireVerifiedVolunteerSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("start_offer_delivery", {
    p_offer_id: idCheck.data,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/volunteer");
  revalidatePath("/dashboard/volunteer/offers");
  revalidatePath("/dashboard/volunteer/requests");
  return { ok: true };
}

export async function cancelAcceptedOfferByVolunteerAction(
  offerId: string
): Promise<ActionResponse> {
  const ctx = await requireVerifiedVolunteerSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("cancel_accepted_offer", {
    p_offer_id: idCheck.data,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/volunteer");
  revalidatePath("/dashboard/volunteer/offers");
  revalidatePath("/dashboard/volunteer/requests");
  return { ok: true };
}

export async function updateVolunteerProfileAction(
  rawInput: UpdateVolunteerProfileInput
): Promise<ActionResponse> {
  const ctx = await requireVerifiedVolunteerSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = updateVolunteerProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please fix the highlighted profile fields.",
      fieldErrors,
    };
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

  const { error: volErr } = await ctx.supabase
    .from("volunteer_profiles")
    .upsert(
      {
        user_id: ctx.user.id,
        categories: parsed.data.categories,
        served_zone_ids: parsed.data.served_zone_ids,
        availability_status: parsed.data.availability_status,
        max_active_tasks: parsed.data.max_active_tasks,
        bio: parsed.data.bio || null,
      },
      { onConflict: "user_id" }
    );

  if (volErr) return { ok: false, error: volErr.message };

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
  revalidatePath("/dashboard/volunteer");
  revalidatePath("/dashboard/volunteer/profile");
  revalidatePath("/dashboard/volunteer/requests");
  return { ok: true };
}
