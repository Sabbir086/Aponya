"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  createMaskedName,
  getCurrentUserProfile,
} from "@/lib/auth/profile";
import {
  createHelpRequestSchema,
  updateCitizenProfileSchema,
  uuidSchema,
  type CreateHelpRequestInput,
  type UpdateCitizenProfileInput,
} from "@/lib/validators/citizen";

export interface ActionResponse {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  id?: string;
}

async function requireCitizenSession() {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserProfile(supabase);
  if (!user || !profile) {
    return { error: "Authentication required." } as const;
  }
  if (profile.role !== "citizen") {
    return { error: "Only Citizen accounts may perform this action." } as const;
  }
  return { supabase, user, profile } as const;
}

export async function setLocaleCookieAction(locale: "bn" | "en") {
  const cookieStore = await cookies();
  cookieStore.set("aponya_lang", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

export async function createHelpRequestAction(
  rawInput: CreateHelpRequestInput
): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = createHelpRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const { data, error } = await ctx.supabase
    .from("help_requests")
    .insert({
      requester_id: ctx.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      zone_id: parsed.data.zone_id,
      urgency: parsed.data.urgency,
      beneficiary_count: parsed.data.beneficiary_count,
      status: "pending_review",
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Unable to submit help request.",
    };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/requests");
  return { ok: true, id: String(data.id) };
}

export async function closeHelpRequestAction(
  requestId: string
): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(requestId);
  if (!idCheck.success) return { ok: false, error: "Invalid request ID." };

  const { data, error } = await ctx.supabase
    .from("help_requests")
    .update({ status: "closed", updated_at: new Date().toISOString() })
    .eq("id", idCheck.data)
    .eq("requester_id", ctx.user.id)
    .in("status", ["pending_review", "approved"])
    .select("id");

  if (error || !data || data.length === 0) {
    return {
      ok: false,
      error: error?.message ?? "This request cannot be closed in its current state.",
    };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/requests");
  revalidatePath(`/dashboard/citizen/requests/${idCheck.data}`);
  return { ok: true };
}

export async function acceptOfferAction(offerId: string): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("accept_support_offer", {
    p_offer_id: idCheck.data,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/offers");
  revalidatePath("/dashboard/citizen/requests");
  return { ok: true };
}

export async function declineOfferAction(offerId: string): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("decline_support_offer", {
    p_offer_id: idCheck.data,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/offers");
  revalidatePath("/dashboard/citizen/requests");
  return { ok: true };
}

export async function cancelAcceptedOfferAction(
  offerId: string
): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(offerId);
  if (!idCheck.success) return { ok: false, error: "Invalid offer ID." };

  const { error } = await ctx.supabase.rpc("cancel_accepted_offer", {
    p_offer_id: idCheck.data,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/offers");
  revalidatePath("/dashboard/citizen/requests");
  return { ok: true };
}

export async function markRequestFulfilledAction(
  requestId: string
): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const idCheck = uuidSchema.safeParse(requestId);
  if (!idCheck.success) return { ok: false, error: "Invalid request ID." };

  const { error } = await ctx.supabase.rpc("mark_request_fulfilled", {
    p_request_id: idCheck.data,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/offers");
  revalidatePath("/dashboard/citizen/requests");
  revalidatePath(`/dashboard/citizen/requests/${idCheck.data}`);
  return { ok: true };
}

export async function updateCitizenProfileAction(
  rawInput: UpdateCitizenProfileInput
): Promise<ActionResponse> {
  const ctx = await requireCitizenSession();
  if ("error" in ctx) return { ok: false, error: ctx.error };

  const parsed = updateCitizenProfileSchema.safeParse(rawInput);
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

  if (profErr) {
    return { ok: false, error: profErr.message };
  }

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

  if (contactErr) {
    return { ok: false, error: contactErr.message };
  }

  await setLocaleCookieAction(parsed.data.preferred_lang);
  revalidatePath("/dashboard/citizen");
  revalidatePath("/dashboard/citizen/profile");
  return { ok: true };
}
