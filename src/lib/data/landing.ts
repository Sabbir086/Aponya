import { createPublicClient } from "@/lib/supabase/public";
import type { HelpCategory, RequestStatus, UrgencyLevel } from "@/types/database";

export interface PublicHelpRequest {
  id: string;
  title: string;
  description: string;
  category: HelpCategory;
  zone_id: string;
  urgency: UrgencyLevel;
  beneficiary_count: number;
  status: RequestStatus;
  created_at: string;
  requester_masked_name: string;
}

export interface PublicImpactStats {
  activeZonesCount: number;
  approvedRequestsCount: number;
  fulfilledRequestsCount: number;
  activeProgramsCount: number;
  publishedNeedsCount: number;
}

export interface LandingDataResult {
  requests: PublicHelpRequest[];
  stats: PublicImpactStats;
  zoneRequestCounts: Record<string, number>;
  hasError: boolean;
}

export async function getLandingPageData(): Promise<LandingDataResult> {
  const fallbackStats: PublicImpactStats = {
    activeZonesCount: 8,
    approvedRequestsCount: 0,
    fulfilledRequestsCount: 0,
    activeProgramsCount: 0,
    publishedNeedsCount: 0,
  };

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      requests: [],
      stats: fallbackStats,
      zoneRequestCounts: {},
      hasError: true,
    };
  }

  try {
    const [
      zonesRes,
      approvedRes,
      fulfilledRes,
      programsRes,
      needsRes,
      recentRequestsRes,
    ] = await Promise.all([
      supabase
        .from("zones")
        .select("id", { count: "exact", head: true })
        .eq("is_enabled", true),
      supabase
        .from("help_requests")
        .select("id, zone_id", { count: "exact" })
        .in("status", ["approved", "matched", "in_progress"]),
      supabase
        .from("help_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "fulfilled"),
      supabase
        .from("aid_programs")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      supabase
        .from("community_needs")
        .select("id", { count: "exact", head: true })
        .in("status", ["published", "addressed"]),
      supabase
        .from("help_requests")
        .select(
          "id, title, description, category, zone_id, urgency, beneficiary_count, status, created_at, profiles!help_requests_requester_id_fkey(masked_name)"
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    const anyError =
      zonesRes.error ||
      approvedRes.error ||
      fulfilledRes.error ||
      programsRes.error ||
      needsRes.error ||
      recentRequestsRes.error;

    if (anyError) {
      return {
        requests: [],
        stats: fallbackStats,
        zoneRequestCounts: {},
        hasError: true,
      };
    }

    const zoneRequestCounts: Record<string, number> = {};
    for (const row of approvedRes.data ?? []) {
      const z = (row as { zone_id: string }).zone_id;
      zoneRequestCounts[z] = (zoneRequestCounts[z] ?? 0) + 1;
    }

    const requests: PublicHelpRequest[] = (recentRequestsRes.data ?? []).map(
      (row: Record<string, unknown>) => {
        const prof = row.profiles as { masked_name?: string } | null;
        return {
          id: String(row.id),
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
      }
    );

    return {
      requests,
      stats: {
        activeZonesCount: zonesRes.count ?? 8,
        approvedRequestsCount: approvedRes.count ?? 0,
        fulfilledRequestsCount: fulfilledRes.count ?? 0,
        activeProgramsCount: programsRes.count ?? 0,
        publishedNeedsCount: needsRes.count ?? 0,
      },
      zoneRequestCounts,
      hasError: false,
    };
  } catch {
    return {
      requests: [],
      stats: fallbackStats,
      zoneRequestCounts: {},
      hasError: true,
    };
  }
}
