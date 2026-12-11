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
  RequestStatus,
  UrgencyLevel,
  UserRole,
  VerificationStatus,
} from "@/types/database";

export const requireAdminContext = cache(async function requireAdminContext() {
  const supabase = await createClient();
  const { user, profile: initialProfile } = await getCurrentUserProfile(supabase);

  if (!user) {
    redirect("/login?next=/dashboard/admin");
  }

  let profile = initialProfile;
  if (!profile) {
    const init = await ensureProfileInitialized(supabase, user);
    profile = init.profile;
  }

  if (!profile) {
    redirect("/login?error=profile_incomplete");
  }

  if (profile.role !== "admin") {
    redirect(getDashboardPathForRole(profile.role, profile.verification_status));
  }

  const locale = await getRequestLocale(profile.preferred_lang);
  return { supabase, user, profile: profile as UserProfile, locale };
});

export async function getAdminOverviewData() {
  const { supabase, profile, locale } = await requireAdminContext();

  const [profilesRes, requestsRes, needsRes, programsRes, logsRes] =
    await Promise.all([
      supabase.from("profiles").select("id, role, verification_status"),
      supabase.from("help_requests").select("id, status"),
      supabase.from("community_needs").select("id, status"),
      supabase.from("aid_programs").select("id, status"),
      supabase
        .from("audit_logs")
        .select(
          "id, actor_id, action, target_type, target_id, metadata, created_at, profiles!audit_logs_actor_id_fkey(display_name)"
        )
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const allProfiles = profilesRes.data ?? [];
  const allRequests = requestsRes.data ?? [];
  const allNeeds = needsRes.data ?? [];
  const allPrograms = programsRes.data ?? [];

  return {
    profile,
    locale,
    stats: {
      totalUsers: allProfiles.length,
      citizensCount: allProfiles.filter((p) => p.role === "citizen").length,
      volunteersCount: allProfiles.filter((p) => p.role === "volunteer").length,
      orgsCount: allProfiles.filter((p) => p.role === "organization").length,
      verifiedOrgsCount: allProfiles.filter(
        (p) =>
          p.role === "organization" && p.verification_status === "verified"
      ).length,
      adminsCount: allProfiles.filter((p) => p.role === "admin").length,
      pendingRequests: allRequests.filter((r) => r.status === "pending_review")
        .length,
      fulfilledRequests: allRequests.filter((r) => r.status === "fulfilled")
        .length,
      pendingNeeds: allNeeds.filter((n) => n.status === "pending_review").length,
      pendingVolunteers: allProfiles.filter(
        (p) =>
          p.role === "volunteer" &&
          (p.verification_status === "pending" ||
            p.verification_status === "under_review")
      ).length,
      pendingOrgs: allProfiles.filter(
        (p) =>
          p.role === "organization" &&
          (p.verification_status === "pending" ||
            p.verification_status === "under_review")
      ).length,
      activePrograms: allPrograms.filter((p) => p.status === "active").length,
    },
    recentLogs: (logsRes.data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      action: String(row.action),
      target_type: String(row.target_type),
      target_id: String(row.target_id),
      created_at: String(row.created_at),
      actor_name:
        (row.profiles as { display_name?: string } | null)?.display_name ??
        "Admin",
    })),
    hasError: Boolean(
      profilesRes.error ||
        requestsRes.error ||
        needsRes.error ||
        programsRes.error
    ),
  };
}

export async function getAdminHelpRequestsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("help_requests")
    .select(
      "id, requester_id, title, description, category, zone_id, urgency, beneficiary_count, status, moderation_note, created_at, profiles!help_requests_requester_id_fkey(display_name, masked_name)"
    )
    .order("created_at", { ascending: false });

  const requests = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    category: row.category as HelpCategory,
    zone_id: String(row.zone_id),
    urgency: row.urgency as UrgencyLevel,
    beneficiary_count: Number(row.beneficiary_count ?? 1),
    status: row.status as RequestStatus,
    moderation_note: row.moderation_note ? String(row.moderation_note) : null,
    created_at: String(row.created_at),
    requester_name:
      (row.profiles as { display_name?: string } | null)?.display_name ??
      "Citizen",
  }));

  return { profile, locale, requests, hasError: Boolean(error) };
}

export async function getAdminCommunityNeedsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("community_needs")
    .select(
      "id, reporter_id, title, description, category, zone_id, locality_landmark, affected_households, urgency, status, moderation_note, created_at, profiles!community_needs_reporter_id_fkey(display_name, role)"
    )
    .order("created_at", { ascending: false });

  const needs = (data ?? []).map((row: Record<string, unknown>) => {
    const prof = row.profiles as { display_name?: string; role?: UserRole } | null;
    return {
      id: String(row.id),
      title: String(row.title),
      description: String(row.description),
      category: row.category as HelpCategory,
      zone_id: String(row.zone_id),
      locality_landmark: String(row.locality_landmark),
      affected_households:
        row.affected_households !== null
          ? Number(row.affected_households)
          : null,
      urgency: row.urgency as UrgencyLevel,
      status: String(row.status),
      moderation_note: row.moderation_note ? String(row.moderation_note) : null,
      created_at: String(row.created_at),
      reporter_name: prof?.display_name ?? "Reporter",
      reporter_role: prof?.role ?? "citizen",
    };
  });

  return { profile, locale, needs, hasError: Boolean(error) };
}

export async function getAdminVolunteersData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, display_name, masked_name, verification_status, verification_note, primary_zone_id, created_at, volunteer_profiles(categories, served_zone_ids, availability_status, max_active_tasks, nid_or_ref_note, bio)"
    )
    .eq("role", "volunteer")
    .order("created_at", { ascending: false });

  const volunteers = (data ?? []).map((row: Record<string, unknown>) => {
    const vp = (
      Array.isArray(row.volunteer_profiles)
        ? row.volunteer_profiles[0]
        : row.volunteer_profiles
    ) as Record<string, unknown> | null;
    return {
      id: String(row.id),
      display_name: String(row.display_name),
      verification_status: row.verification_status as VerificationStatus,
      verification_note: row.verification_note
        ? String(row.verification_note)
        : null,
      primary_zone_id: row.primary_zone_id ? String(row.primary_zone_id) : null,
      created_at: String(row.created_at),
      categories: (vp?.categories as HelpCategory[]) ?? [],
      nid_or_ref_note: vp?.nid_or_ref_note ? String(vp.nid_or_ref_note) : null,
      bio: vp?.bio ? String(vp.bio) : null,
    };
  });

  return { profile, locale, volunteers, hasError: Boolean(error) };
}

export async function getAdminOrganizationsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, display_name, verification_status, verification_note, primary_zone_id, created_at, organization_profiles(org_type, org_name_bn, registration_no, categories, served_zone_ids, description)"
    )
    .eq("role", "organization")
    .order("created_at", { ascending: false });

  const organizations = (data ?? []).map((row: Record<string, unknown>) => {
    const op = (
      Array.isArray(row.organization_profiles)
        ? row.organization_profiles[0]
        : row.organization_profiles
    ) as Record<string, unknown> | null;
    return {
      id: String(row.id),
      display_name: String(row.display_name),
      verification_status: row.verification_status as VerificationStatus,
      verification_note: row.verification_note
        ? String(row.verification_note)
        : null,
      primary_zone_id: row.primary_zone_id ? String(row.primary_zone_id) : null,
      created_at: String(row.created_at),
      org_type: (op?.org_type as OrgType) ?? "ngo",
      org_name_bn: op?.org_name_bn ? String(op.org_name_bn) : null,
      registration_no: op?.registration_no ? String(op.registration_no) : null,
      categories: (op?.categories as HelpCategory[]) ?? [],
      description: op?.description ? String(op.description) : null,
    };
  });

  return { profile, locale, organizations, hasError: Boolean(error) };
}

export async function getAdminProgramsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("aid_programs")
    .select(
      "id, title, category, capacity_total, capacity_used, schedule_text, status, created_at, profiles!aid_programs_organization_id_fkey(display_name)"
    )
    .order("created_at", { ascending: false });

  const programs = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    title: String(row.title),
    category: row.category as HelpCategory,
    capacity_total: Number(row.capacity_total),
    capacity_used: Number(row.capacity_used),
    schedule_text: String(row.schedule_text),
    status: String(row.status) as "active" | "paused" | "completed" | "suspended",
    created_at: String(row.created_at),
    org_name:
      (row.profiles as { display_name?: string } | null)?.display_name ??
      "Organization",
  }));

  return { profile, locale, programs, hasError: Boolean(error) };
}

export async function getAdminApplicationsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("program_applications")
    .select(
      "id, requested_beneficiaries, status, created_at, aid_programs(title), profiles!program_applications_applicant_id_fkey(display_name)"
    )
    .order("created_at", { ascending: false });

  const applications = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    requested_beneficiaries: Number(row.requested_beneficiaries ?? 1),
    status: row.status as ApplicationStatus,
    created_at: String(row.created_at),
    program_title:
      (row.aid_programs as { title?: string } | null)?.title ?? "Program",
    applicant_name:
      (row.profiles as { display_name?: string } | null)?.display_name ??
      "Citizen",
  }));

  return { profile, locale, applications, hasError: Boolean(error) };
}

export async function getAdminUsersData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, role, display_name, masked_name, verification_status, primary_zone_id, created_at"
    )
    .order("created_at", { ascending: false });

  const users = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    role: row.role as UserRole,
    display_name: String(row.display_name),
    masked_name: String(row.masked_name),
    verification_status: row.verification_status as VerificationStatus,
    primary_zone_id: row.primary_zone_id ? String(row.primary_zone_id) : null,
    created_at: String(row.created_at),
  }));

  return { profile, locale, users, hasError: Boolean(error) };
}

export async function getAdminAuditLogsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("audit_logs")
    .select(
      "id, actor_id, action, target_type, target_id, metadata, created_at, profiles!audit_logs_actor_id_fkey(display_name)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const logs = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    actor_name:
      (row.profiles as { display_name?: string } | null)?.display_name ??
      "Admin",
    action: String(row.action),
    target_type: String(row.target_type),
    target_id: String(row.target_id),
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    created_at: String(row.created_at),
  }));

  return { profile, locale, logs, hasError: Boolean(error) };
}

export async function getAdminSettingsData() {
  const { supabase, profile, locale } = await requireAdminContext();
  const { data, error } = await supabase
    .from("zones")
    .select("id, name_en, name_bn, coverage_en, coverage_bn, is_enabled, display_order")
    .order("display_order");

  return {
    profile,
    locale,
    zones: (data ?? []) as Array<{
      id: string;
      name_en: string;
      name_bn: string;
      coverage_en: string;
      coverage_bn: string;
      is_enabled: boolean;
      display_order: number;
    }>,
    hasError: Boolean(error),
  };
}

export async function getZoneAdminsData() {
  const { supabase, profile, locale } = await requireAdminContext();

  const [zonesRes, profilesRes] = await Promise.all([
    supabase
      .from("zones")
      .select("id, name_en, name_bn, coverage_en, coverage_bn, is_enabled, display_order")
      .order("display_order"),
    supabase
      .from("profiles")
      .select(
        "id, role, is_super_admin, display_name, masked_name, verification_status, primary_zone_id, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const allProfiles = (profilesRes.data ?? []) as Array<{
    id: string;
    role: UserRole;
    is_super_admin: boolean;
    display_name: string;
    masked_name: string;
    verification_status: VerificationStatus;
    primary_zone_id: string | null;
    created_at: string;
  }>;

  const superAdmin = allProfiles.find((p) => p.is_super_admin) ?? null;
  const zoneAdmins = allProfiles.filter(
    (p) => p.role === "admin" && !p.is_super_admin
  );
  const candidates = allProfiles.filter(
    (p) => !p.is_super_admin && p.role !== "admin"
  );

  return {
    profile,
    locale,
    isSuperAdmin: Boolean(profile.is_super_admin),
    zones: (zonesRes.data ?? []) as Array<{
      id: string;
      name_en: string;
      name_bn: string;
      coverage_en: string;
      coverage_bn: string;
      is_enabled: boolean;
      display_order: number;
    }>,
    superAdmin,
    zoneAdmins,
    candidates,
    hasError: Boolean(zonesRes.error || profilesRes.error),
  };
}
