import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ensureProfileInitialized,
  getCurrentUserProfile,
  getDashboardPathForRole,
  type UserProfile,
} from "@/lib/auth/profile";
import type { SupportedLocale } from "@/lib/i18n";
import type {
  HelpCategory,
  OfferStatus,
  RequestStatus,
  UrgencyLevel,
  UserRole,
} from "@/types/database";

export interface CitizenRequestRow {
  id: string;
  requester_id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  urgency: UrgencyLevel;
  beneficiary_count: number;
  status: RequestStatus;
  moderation_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface CitizenOfferRow {
  id: string;
  request_id: string;
  responder_id: string;
  message: string;
  match_score: number | null;
  status: OfferStatus;
  created_at: string;
  responded_at: string | null;
  request_title?: string;
  request_status?: RequestStatus;
  responder: {
    id: string;
    display_name: string;
    masked_name: string;
    role: UserRole;
    verification_status: string;
    primary_zone_id: string | null;
  } | null;
  responder_contact: {
    phone: string;
    alternate_phone: string | null;
    address_note: string | null;
  } | null;
}

export async function getRequestLocale(
  profileLang?: "bn" | "en"
): Promise<SupportedLocale> {
  const cookieStore = await cookies();
  const c = cookieStore.get("aponya_lang")?.value;
  if (c === "en" || c === "bn") return c;
  return profileLang === "en" ? "en" : "bn";
}

export const requireCitizenContext = cache(async function requireCitizenContext() {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);

  if (!user) {
    redirect("/login?next=/dashboard/citizen");
  }

  let profile = initialProfile;
  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  if (profile.role !== "citizen") {
    redirect(getDashboardPathForRole(profile.role, profile.verification_status));
  }

  const locale = await getRequestLocale(profile.preferred_lang);

  return { supabase, user, profile: profile as UserProfile, locale };
});

export async function getCitizenOverviewData() {
  const { supabase, user, profile, locale } = await requireCitizenContext();

  const [requestsRes, offersRes] = await Promise.all([
    supabase
      .from("help_requests")
      .select("*")
      .eq("requester_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("support_offers")
      .select(
        "id, request_id, responder_id, message, match_score, status, created_at, responded_at, help_requests!inner(id, title, status, requester_id), profiles!support_offers_responder_id_fkey(id, display_name, masked_name, role, verification_status, primary_zone_id)"
      )
      .eq("help_requests.requester_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const requests = (requestsRes.data ?? []) as CitizenRequestRow[];
  const stats = {
    total: requests.length,
    pendingReview: requests.filter((r) => r.status === "pending_review").length,
    activeOrMatched: requests.filter((r) =>
      ["approved", "matched", "in_progress"].includes(r.status)
    ).length,
    fulfilled: requests.filter((r) => r.status === "fulfilled").length,
  };

  const recentOffers = (offersRes.data ?? []).map((row: Record<string, unknown>) => {
    const req = row.help_requests as { title?: string; status?: RequestStatus } | null;
    const prof = row.profiles as CitizenOfferRow["responder"];
    return {
      id: String(row.id),
      request_id: String(row.request_id),
      responder_id: String(row.responder_id),
      message: String(row.message),
      match_score: row.match_score !== null ? Number(row.match_score) : null,
      status: row.status as OfferStatus,
      created_at: String(row.created_at),
      responded_at: row.responded_at ? String(row.responded_at) : null,
      request_title: req?.title ?? "",
      request_status: req?.status,
      responder: prof ?? null,
      responder_contact: null,
    } satisfies CitizenOfferRow;
  });

  return {
    profile,
    email: user.email ?? "",
    locale,
    stats,
    recentRequests: requests.slice(0, 5),
    recentOffers,
    hasError: Boolean(requestsRes.error || offersRes.error),
  };
}

export async function getCitizenRequests() {
  const { supabase, user, profile, locale } = await requireCitizenContext();
  const { data, error } = await supabase
    .from("help_requests")
    .select("*")
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false });

  return {
    profile,
    email: user.email ?? "",
    locale,
    requests: (data ?? []) as CitizenRequestRow[],
    hasError: Boolean(error),
  };
}

async function attachPermittedContacts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  offers: CitizenOfferRow[]
): Promise<CitizenOfferRow[]> {
  const activeResponderIds = Array.from(
    new Set(
      offers
        .filter((o) => o.status === "accepted" || o.status === "in_progress")
        .map((o) => o.responder_id)
    )
  );

  if (activeResponderIds.length === 0) {
    return offers;
  }

  // RLS strictly gates profile_contacts to active accepted/in_progress matches only
  const { data: contacts } = await supabase
    .from("profile_contacts")
    .select("user_id, phone, alternate_phone, address_note")
    .in("user_id", activeResponderIds);

  const contactByUser = new Map(
    (contacts ?? []).map((c) => [
      String(c.user_id),
      {
        phone: String(c.phone),
        alternate_phone: c.alternate_phone ? String(c.alternate_phone) : null,
        address_note: c.address_note ? String(c.address_note) : null,
      },
    ])
  );

  return offers.map((o) => ({
    ...o,
    responder_contact:
      o.status === "accepted" || o.status === "in_progress"
        ? contactByUser.get(o.responder_id) ?? null
        : null,
  }));
}

export async function getCitizenRequestDetail(requestId: string) {
  const { supabase, user, profile, locale } = await requireCitizenContext();

  const { data: reqRow, error: reqErr } = await supabase
    .from("help_requests")
    .select("*")
    .eq("id", requestId)
    .eq("requester_id", user.id)
    .maybeSingle();

  if (reqErr || !reqRow) {
    return {
      profile,
      email: user.email ?? "",
      locale,
      request: null,
      offers: [] as CitizenOfferRow[],
    };
  }

  const { data: offersData } = await supabase
    .from("support_offers")
    .select(
      "id, request_id, responder_id, message, match_score, status, created_at, responded_at, profiles!support_offers_responder_id_fkey(id, display_name, masked_name, role, verification_status, primary_zone_id)"
    )
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  const mapped: CitizenOfferRow[] = (offersData ?? []).map(
    (row: Record<string, unknown>) => ({
      id: String(row.id),
      request_id: String(row.request_id),
      responder_id: String(row.responder_id),
      message: String(row.message),
      match_score: row.match_score !== null ? Number(row.match_score) : null,
      status: row.status as OfferStatus,
      created_at: String(row.created_at),
      responded_at: row.responded_at ? String(row.responded_at) : null,
      responder: (row.profiles as CitizenOfferRow["responder"]) ?? null,
      responder_contact: null,
    })
  );

  const offers = await attachPermittedContacts(supabase, mapped);

  return {
    profile,
    email: user.email ?? "",
    locale,
    request: reqRow as CitizenRequestRow,
    offers,
  };
}

export async function getCitizenOffers() {
  const { supabase, user, profile, locale } = await requireCitizenContext();

  const { data, error } = await supabase
    .from("support_offers")
    .select(
      "id, request_id, responder_id, message, match_score, status, created_at, responded_at, help_requests!inner(id, title, status, requester_id), profiles!support_offers_responder_id_fkey(id, display_name, masked_name, role, verification_status, primary_zone_id)"
    )
    .eq("help_requests.requester_id", user.id)
    .order("created_at", { ascending: false });

  const mapped: CitizenOfferRow[] = (data ?? []).map(
    (row: Record<string, unknown>) => {
      const req = row.help_requests as { title?: string; status?: RequestStatus } | null;
      return {
        id: String(row.id),
        request_id: String(row.request_id),
        responder_id: String(row.responder_id),
        message: String(row.message),
        match_score: row.match_score !== null ? Number(row.match_score) : null,
        status: row.status as OfferStatus,
        created_at: String(row.created_at),
        responded_at: row.responded_at ? String(row.responded_at) : null,
        request_title: req?.title ?? "",
        request_status: req?.status,
        responder: (row.profiles as CitizenOfferRow["responder"]) ?? null,
        responder_contact: null,
      };
    }
  );

  const offers = await attachPermittedContacts(supabase, mapped);

  return {
    profile,
    email: user.email ?? "",
    locale,
    offers,
    hasError: Boolean(error),
  };
}

export async function getCitizenProfileData() {
  const { supabase, user, profile, locale } = await requireCitizenContext();
  const { data: contact } = await supabase
    .from("profile_contacts")
    .select("phone, alternate_phone, address_note")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    profile,
    email: user.email ?? "",
    locale,
    contact: {
      phone: contact?.phone ? String(contact.phone) : "",
      alternate_phone: contact?.alternate_phone
        ? String(contact.alternate_phone)
        : "",
      address_note: contact?.address_note ? String(contact.address_note) : "",
    },
  };
}
