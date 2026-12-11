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
import type {
  ApplicationStatus,
  HelpCategory,
  OrgType,
  UrgencyLevel,
} from "@/types/database";

export interface OrgProfileRow {
  user_id: string;
  org_type: OrgType;
  org_name_bn: string | null;
  registration_no: string | null;
  categories: HelpCategory[];
  served_zone_ids: string[];
  description: string | null;
}

export interface CommunityNeedRow {
  id: string;
  reporter_id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  locality_landmark: string;
  affected_households: number | null;
  urgency: UrgencyLevel;
  status: "pending_review" | "published" | "rejected" | "addressed" | "archived";
  moderation_note: string | null;
  created_at: string;
}

export interface AidProgramRow {
  id: string;
  organization_id: string;
  title: string;
  description: string;
  category: HelpCategory;
  target_zone_ids: string[];
  capacity_total: number;
  capacity_used: number;
  schedule_text: string;
  status: "active" | "paused" | "completed" | "suspended";
  created_at: string;
}

export interface OrgApplicationRow {
  id: string;
  program_id: string;
  applicant_id: string;
  requested_beneficiaries: number;
  note: string | null;
  status: ApplicationStatus;
  created_at: string;
  program: {
    id: string;
    title: string;
    capacity_total: number;
    capacity_used: number;
  } | null;
  applicant: {
    display_name: string;
    masked_name: string;
    primary_zone_id: string | null;
  } | null;
}

export interface OrgPledgeRow {
  id: string;
  need_id: string;
  responder_id: string;
  aid_program_id: string | null;
  pledge_note: string;
  status: "pledged" | "in_progress" | "completed";
  created_at: string;
  need: {
    id: string;
    title: string;
    zone_id: string;
    category: HelpCategory;
    status: string;
  } | null;
  program: {
    id: string;
    title: string;
  } | null;
}

export const requireVerifiedOrgContext = cache(async function requireVerifiedOrgContext() {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);

  if (!user) {
    redirect("/login?next=/dashboard/organization");
  }

  let profile = initialProfile;
  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  if (profile.role !== "organization") {
    redirect(getDashboardPathForRole(profile.role, profile.verification_status));
  }

  if (profile.verification_status !== "verified") {
    redirect("/pending-verification");
  }

  const locale = await getRequestLocale(profile.preferred_lang);

  const { data: orgProfData } = await supabase
    .from("organization_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const orgProfile: OrgProfileRow = (orgProfData as OrgProfileRow | null) ?? {
    user_id: user.id,
    org_type: "ngo",
    org_name_bn: null,
    registration_no: null,
    categories: ["food_support"],
    served_zone_ids: [profile.primary_zone_id ?? "zone_01"],
    description: null,
  };

  return {
    supabase,
    user,
    profile: profile as UserProfile,
    orgProfile,
    locale,
  };
});

export async function getOrgOverviewData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const [needsRes, programsRes, appsRes] = await Promise.all([
    supabase
      .from("community_needs")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("aid_programs")
      .select("*")
      .eq("organization_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("program_applications")
      .select(
        "id, program_id, applicant_id, requested_beneficiaries, note, status, created_at, aid_programs!inner(id, title, organization_id, capacity_total, capacity_used), profiles!program_applications_applicant_id_fkey(display_name, masked_name, primary_zone_id)"
      )
      .eq("aid_programs.organization_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const programs = (programsRes.data ?? []) as AidProgramRow[];
  const apps = (appsRes.data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    program_id: String(row.program_id),
    applicant_id: String(row.applicant_id),
    requested_beneficiaries: Number(row.requested_beneficiaries ?? 1),
    note: row.note ? String(row.note) : null,
    status: row.status as ApplicationStatus,
    created_at: String(row.created_at),
    program: (row.aid_programs as OrgApplicationRow["program"]) ?? null,
    applicant: (row.profiles as OrgApplicationRow["applicant"]) ?? null,
  })) satisfies OrgApplicationRow[];

  const activePrograms = programs.filter((p) => p.status === "active");
  const approvedBeneficiaries = programs.reduce(
    (sum, p) => sum + p.capacity_used,
    0
  );
  const remainingCapacity = activePrograms.reduce(
    (sum, p) => sum + Math.max(0, p.capacity_total - p.capacity_used),
    0
  );

  return {
    profile,
    orgProfile,
    locale,
    stats: {
      activeCommunityNeeds: needsRes.count ?? 0,
      activeAidPrograms: activePrograms.length,
      pendingApplications: apps.filter((a) => a.status === "pending").length,
      approvedBeneficiaries,
      remainingCapacity,
    },
    recentPrograms: programs.slice(0, 4),
    recentApplications: apps.slice(0, 5),
    hasError: Boolean(needsRes.error || programsRes.error || appsRes.error),
  };
}

export async function getOrgCommunityNeedsData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const [needsRes, programsRes, pledgesRes] = await Promise.all([
    supabase
      .from("community_needs")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("aid_programs")
      .select("id, title, status")
      .eq("organization_id", user.id)
      .eq("status", "active"),
    supabase
      .from("community_need_pledges")
      .select("need_id")
      .eq("responder_id", user.id),
  ]);

  return {
    profile,
    orgProfile,
    userId: user.id,
    locale,
    needs: (needsRes.data ?? []) as CommunityNeedRow[],
    activePrograms: (programsRes.data ?? []) as Array<{
      id: string;
      title: string;
      status: string;
    }>,
    pledgedNeedIds: Array.from(
      new Set((pledgesRes.data ?? []).map((p) => String(p.need_id)))
    ),
    hasError: Boolean(needsRes.error),
  };
}

export async function getOrgProgramsData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const { data, error } = await supabase
    .from("aid_programs")
    .select("*")
    .eq("organization_id", user.id)
    .order("created_at", { ascending: false });

  return {
    profile,
    orgProfile,
    locale,
    programs: (data ?? []) as AidProgramRow[],
    hasError: Boolean(error),
  };
}

export async function getOrgProgramDetail(programId: string) {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const { data: prog, error } = await supabase
    .from("aid_programs")
    .select("*")
    .eq("id", programId)
    .eq("organization_id", user.id)
    .maybeSingle();

  if (error || !prog) {
    return {
      profile,
      orgProfile,
      locale,
      program: null,
      applications: [] as OrgApplicationRow[],
    };
  }

  const { data: appsData } = await supabase
    .from("program_applications")
    .select(
      "id, program_id, applicant_id, requested_beneficiaries, note, status, created_at, profiles!program_applications_applicant_id_fkey(display_name, masked_name, primary_zone_id)"
    )
    .eq("program_id", programId)
    .order("created_at", { ascending: false });

  const applications: OrgApplicationRow[] = (appsData ?? []).map(
    (row: Record<string, unknown>) => ({
      id: String(row.id),
      program_id: String(row.program_id),
      applicant_id: String(row.applicant_id),
      requested_beneficiaries: Number(row.requested_beneficiaries ?? 1),
      note: row.note ? String(row.note) : null,
      status: row.status as ApplicationStatus,
      created_at: String(row.created_at),
      program: {
        id: String(prog.id),
        title: String(prog.title),
        capacity_total: Number(prog.capacity_total),
        capacity_used: Number(prog.capacity_used),
      },
      applicant: (row.profiles as OrgApplicationRow["applicant"]) ?? null,
    })
  );

  return {
    profile,
    orgProfile,
    locale,
    program: prog as AidProgramRow,
    applications,
  };
}

export async function getOrgApplicationsData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const { data, error } = await supabase
    .from("program_applications")
    .select(
      "id, program_id, applicant_id, requested_beneficiaries, note, status, created_at, aid_programs!inner(id, title, organization_id, capacity_total, capacity_used), profiles!program_applications_applicant_id_fkey(display_name, masked_name, primary_zone_id)"
    )
    .eq("aid_programs.organization_id", user.id)
    .order("created_at", { ascending: false });

  const applications: OrgApplicationRow[] = (data ?? []).map(
    (row: Record<string, unknown>) => ({
      id: String(row.id),
      program_id: String(row.program_id),
      applicant_id: String(row.applicant_id),
      requested_beneficiaries: Number(row.requested_beneficiaries ?? 1),
      note: row.note ? String(row.note) : null,
      status: row.status as ApplicationStatus,
      created_at: String(row.created_at),
      program: (row.aid_programs as OrgApplicationRow["program"]) ?? null,
      applicant: (row.profiles as OrgApplicationRow["applicant"]) ?? null,
    })
  );

  return {
    profile,
    orgProfile,
    locale,
    applications,
    hasError: Boolean(error),
  };
}

export async function getOrgPledgesData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const { data, error } = await supabase
    .from("community_need_pledges")
    .select(
      "id, need_id, responder_id, aid_program_id, pledge_note, status, created_at, community_needs(id, title, zone_id, category, status), aid_programs(id, title)"
    )
    .eq("responder_id", user.id)
    .order("created_at", { ascending: false });

  const pledges: OrgPledgeRow[] = (data ?? []).map(
    (row: Record<string, unknown>) => ({
      id: String(row.id),
      need_id: String(row.need_id),
      responder_id: String(row.responder_id),
      aid_program_id: row.aid_program_id ? String(row.aid_program_id) : null,
      pledge_note: String(row.pledge_note),
      status: row.status as OrgPledgeRow["status"],
      created_at: String(row.created_at),
      need: (row.community_needs as OrgPledgeRow["need"]) ?? null,
      program: (row.aid_programs as OrgPledgeRow["program"]) ?? null,
    })
  );

  return {
    profile,
    orgProfile,
    locale,
    pledges,
    hasError: Boolean(error),
  };
}

export async function getOrgProfileData() {
  const { supabase, user, profile, orgProfile, locale } =
    await requireVerifiedOrgContext();

  const { data: contact } = await supabase
    .from("profile_contacts")
    .select("phone, alternate_phone, address_note")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    profile,
    orgProfile,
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
