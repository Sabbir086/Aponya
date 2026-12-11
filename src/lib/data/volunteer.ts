import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ensureProfileInitialized,
  getCurrentUserProfile,
  getDashboardPathForRole,
  type UserProfile,
} from "@/lib/auth/profile";
import { getRequestLocale } from "@/lib/data/citizen";
import {
  rankRequestsForVolunteer,
  type MatchResult,
  type MatchVolunteerCandidate,
  type ZoneAdjacencyMap,
} from "@/lib/matching/engine";
import type {
  HelpCategory,
  OfferStatus,
  RequestStatus,
  UrgencyLevel,
} from "@/types/database";

export interface VolunteerProfileRow {
  user_id: string;
  categories: HelpCategory[];
  served_zone_ids: string[];
  availability_status: "available" | "busy" | "offline";
  max_active_tasks: number;
  nid_or_ref_note: string | null;
  bio: string | null;
}

export interface VolunteerDiscoverRequest {
  id: string;
  requester_id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  urgency: UrgencyLevel;
  beneficiary_count: number;
  status: RequestStatus;
  created_at: string;
  requester_masked_name: string;
  match: MatchResult;
  existing_offer_status: OfferStatus | null;
}

export interface VolunteerOfferRow {
  id: string;
  request_id: string;
  responder_id: string;
  message: string;
  match_score: number | null;
  status: OfferStatus;
  created_at: string;
  responded_at: string | null;
  request: {
    id: string;
    requester_id: string;
    title: string;
    description: string;
    category: HelpCategory;
    zone_id: string;
    urgency: UrgencyLevel;
    beneficiary_count: number;
    status: RequestStatus;
    requester_masked_name: string;
  } | null;
  requester_contact: {
    phone: string;
    alternate_phone: string | null;
    address_note: string | null;
  } | null;
}

export const requireVerifiedVolunteerContext = cache(async function requireVerifiedVolunteerContext() {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);

  if (!user) {
    redirect("/login?next=/dashboard/volunteer");
  }

  let profile = initialProfile;
  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  if (profile.role !== "volunteer") {
    redirect(getDashboardPathForRole(profile.role, profile.verification_status));
  }

  if (profile.verification_status !== "verified") {
    redirect("/pending-verification");
  }

  const locale = await getRequestLocale(profile.preferred_lang);

  const [volProfRes, zonesRes, activeOffersRes] = await Promise.all([
    supabase
      .from("volunteer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("zones")
      .select("id, adjacent_zone_ids")
      .eq("is_enabled", true),
    supabase
      .from("support_offers")
      .select("id", { count: "exact", head: true })
      .eq("responder_id", user.id)
      .in("status", ["accepted", "in_progress"]),
  ]);

  const volProfile: VolunteerProfileRow = (volProfRes.data as VolunteerProfileRow | null) ?? {
    user_id: user.id,
    categories: ["food_support"],
    served_zone_ids: [profile.primary_zone_id ?? "zone_01"],
    availability_status: "available",
    max_active_tasks: 3,
    nid_or_ref_note: null,
    bio: null,
  };

  const adjacencyMap: ZoneAdjacencyMap = {};
  for (const z of zonesRes.data ?? []) {
    adjacencyMap[String(z.id)] = (z.adjacent_zone_ids as string[]) ?? [];
  }

  const candidate: MatchVolunteerCandidate = {
    user_id: user.id,
    verification_status: profile.verification_status,
    categories:
      volProfile.categories.length > 0
        ? volProfile.categories
        : ["food_support"],
    served_zone_ids:
      volProfile.served_zone_ids.length > 0
        ? volProfile.served_zone_ids
        : [profile.primary_zone_id ?? "zone_01"],
    availability_status: volProfile.availability_status,
    max_active_tasks: volProfile.max_active_tasks,
    active_accepted_offers: activeOffersRes.count ?? 0,
  };

  return {
    supabase,
    user,
    profile: profile as UserProfile,
    volProfile,
    candidate,
    adjacencyMap,
    locale,
  };
});

async function attachRequesterContacts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  offers: VolunteerOfferRow[]
): Promise<VolunteerOfferRow[]> {
  const activeRequesterIds = Array.from(
    new Set(
      offers
        .filter(
          (o) =>
            (o.status === "accepted" || o.status === "in_progress") &&
            o.request?.requester_id
        )
        .map((o) => o.request!.requester_id)
    )
  );

  if (activeRequesterIds.length === 0) return offers;

  // Strictly RLS-gated: returns rows only when offer is accepted or in_progress
  const { data: contacts } = await supabase
    .from("profile_contacts")
    .select("user_id, phone, alternate_phone, address_note")
    .in("user_id", activeRequesterIds);

  const byUser = new Map(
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
    requester_contact:
      (o.status === "accepted" || o.status === "in_progress") &&
      o.request?.requester_id
        ? byUser.get(o.request.requester_id) ?? null
        : null,
  }));
}

export async function getVolunteerDiscoverRequests() {
  const { supabase, user, profile, candidate, adjacencyMap, locale } =
    await requireVerifiedVolunteerContext();

  const [reqsRes, myOffersRes] = await Promise.all([
    supabase
      .from("help_requests")
      .select(
        "id, requester_id, title, description, category, zone_id, urgency, beneficiary_count, status, created_at, profiles!help_requests_requester_id_fkey(masked_name)"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
    supabase
      .from("support_offers")
      .select("request_id, status")
      .eq("responder_id", user.id)
      .in("status", ["pending", "accepted", "in_progress"]),
  ]);

  const offerByReq = new Map(
    (myOffersRes.data ?? []).map((o) => [
      String(o.request_id),
      o.status as OfferStatus,
    ])
  );

  const raw = (reqsRes.data ?? []).map((row: Record<string, unknown>) => {
    const prof = row.profiles as { masked_name?: string } | null;
    return {
      id: String(row.id),
      requester_id: String(row.requester_id),
      title: String(row.title),
      description: String(row.description),
      category: row.category as HelpCategory,
      zone_id: String(row.zone_id),
      urgency: row.urgency as UrgencyLevel,
      beneficiary_count: Number(row.beneficiary_count ?? 1),
      status: row.status as RequestStatus,
      created_at: String(row.created_at),
      requester_masked_name: prof?.masked_name ?? "নাগরিক",
    };
  });

  const ranked = rankRequestsForVolunteer(raw, candidate, adjacencyMap);

  const eligibleRequests: VolunteerDiscoverRequest[] = ranked.map(
    ({ request, match }) => ({
      ...request,
      match,
      existing_offer_status: offerByReq.get(request.id) ?? null,
    })
  );

  return {
    profile,
    locale,
    eligibleRequests,
    hasError: Boolean(reqsRes.error),
  };
}

export async function getVolunteerOffersData() {
  const { supabase, user, profile, locale } =
    await requireVerifiedVolunteerContext();

  const { data, error } = await supabase
    .from("support_offers")
    .select(
      "id, request_id, responder_id, message, match_score, status, created_at, responded_at, help_requests(id, requester_id, title, description, category, zone_id, urgency, beneficiary_count, status, profiles!help_requests_requester_id_fkey(masked_name))"
    )
    .eq("responder_id", user.id)
    .order("created_at", { ascending: false });

  const mapped: VolunteerOfferRow[] = (data ?? []).map(
    (row: Record<string, unknown>) => {
      const hr = row.help_requests as Record<string, unknown> | null;
      const prof = hr?.profiles as { masked_name?: string } | null;
      return {
        id: String(row.id),
        request_id: String(row.request_id),
        responder_id: String(row.responder_id),
        message: String(row.message),
        match_score: row.match_score !== null ? Number(row.match_score) : null,
        status: row.status as OfferStatus,
        created_at: String(row.created_at),
        responded_at: row.responded_at ? String(row.responded_at) : null,
        request: hr
          ? {
              id: String(hr.id),
              requester_id: String(hr.requester_id),
              title: String(hr.title),
              description: String(hr.description),
              category: hr.category as HelpCategory,
              zone_id: String(hr.zone_id),
              urgency: hr.urgency as UrgencyLevel,
              beneficiary_count: Number(hr.beneficiary_count ?? 1),
              status: hr.status as RequestStatus,
              requester_masked_name: prof?.masked_name ?? "নাগরিক",
            }
          : null,
        requester_contact: null,
      };
    }
  );

  const offers = await attachRequesterContacts(supabase, mapped);

  return {
    profile,
    locale,
    offers,
    hasError: Boolean(error),
  };
}

export async function getVolunteerOverviewData() {
  const [{ eligibleRequests, hasError: discErr }, { offers, hasError: offErr, profile, locale }] =
    await Promise.all([
      getVolunteerDiscoverRequests(),
      getVolunteerOffersData(),
    ]);

  const stats = {
    eligibleRequests: eligibleRequests.length,
    pendingOffers: offers.filter((o) => o.status === "pending").length,
    acceptedOffers: offers.filter((o) => o.status === "accepted").length,
    activeDeliveries: offers.filter((o) => o.status === "in_progress").length,
    completedAssistance: offers.filter((o) => o.status === "completed").length,
  };

  return {
    profile,
    locale,
    stats,
    topMatches: eligibleRequests.slice(0, 4),
    recentOffers: offers.slice(0, 5),
    hasError: discErr || offErr,
  };
}

export async function getVolunteerRequestDetail(requestId: string) {
  const { supabase, user, profile, candidate, adjacencyMap, locale } =
    await requireVerifiedVolunteerContext();

  const { data: reqRow, error } = await supabase
    .from("help_requests")
    .select(
      "id, requester_id, title, description, category, zone_id, urgency, beneficiary_count, status, created_at, profiles!help_requests_requester_id_fkey(masked_name)"
    )
    .eq("id", requestId)
    .maybeSingle();

  if (error || !reqRow) {
    return { profile, locale, request: null, offer: null };
  }

  const prof = reqRow.profiles as { masked_name?: string } | null;
  const requestData = {
    id: String(reqRow.id),
    requester_id: String(reqRow.requester_id),
    title: String(reqRow.title),
    description: String(reqRow.description),
    category: reqRow.category as HelpCategory,
    zone_id: String(reqRow.zone_id),
    urgency: reqRow.urgency as UrgencyLevel,
    beneficiary_count: Number(reqRow.beneficiary_count ?? 1),
    status: reqRow.status as RequestStatus,
    created_at: String(reqRow.created_at),
    requester_masked_name: prof?.masked_name ?? "নাগরিক",
  };

  const ranked = rankRequestsForVolunteer([requestData], candidate, adjacencyMap);
  const match = ranked[0]?.match ?? {
    eligible: false,
    score: 0,
    exactZoneMatch: false,
    adjacentZoneMatch: false,
    exactCategoryMatch: false,
    reasonsBn: [],
    reasonsEn: [],
  };

  const { data: offerData } = await supabase
    .from("support_offers")
    .select("*")
    .eq("request_id", requestId)
    .eq("responder_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let offer: VolunteerOfferRow | null = null;
  if (offerData) {
    const baseOffer: VolunteerOfferRow = {
      id: String(offerData.id),
      request_id: String(offerData.request_id),
      responder_id: String(offerData.responder_id),
      message: String(offerData.message),
      match_score:
        offerData.match_score !== null ? Number(offerData.match_score) : null,
      status: offerData.status as OfferStatus,
      created_at: String(offerData.created_at),
      responded_at: offerData.responded_at
        ? String(offerData.responded_at)
        : null,
      request: requestData,
      requester_contact: null,
    };
    const [withContact] = await attachRequesterContacts(supabase, [baseOffer]);
    offer = withContact;
  }

  return {
    profile,
    locale,
    request: { ...requestData, match },
    offer,
  };
}

export async function getVolunteerProfileData() {
  const { supabase, user, profile, volProfile, locale } =
    await requireVerifiedVolunteerContext();

  const { data: contact } = await supabase
    .from("profile_contacts")
    .select("phone, alternate_phone, address_note")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    profile,
    volProfile,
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
