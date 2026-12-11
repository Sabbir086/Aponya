import { Suspense } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { ZonesClient, type ZonesDirectoryData } from "@/components/landing/ZonesClient";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";
import type { HelpCategory, RequestStatus, UrgencyLevel } from "@/types/database";

async function ZonesContent() {
  const supabase = createPublicClient();
  const counts: Record<string, { requests: number; needs: number; programs: number }> = {};
  const data: ZonesDirectoryData = { requests: [], needs: [], programs: [] };

  if (supabase) {
    const [reqsRes, needsRes, progsRes] = await Promise.all([
      supabase
        .from("help_requests")
        .select(
          "id, title, description, category, zone_id, urgency, beneficiary_count, status, profiles!help_requests_requester_id_fkey(masked_name)"
        )
        .in("status", ["approved", "matched", "in_progress"])
        .order("created_at", { ascending: false }),
      supabase
        .from("community_needs")
        .select("id, title, description, category, zone_id, locality_landmark, urgency")
        .eq("status", "published")
        .order("created_at", { ascending: false }),
      supabase
        .from("aid_programs")
        .select(
          "id, title, description, category, target_zone_ids, capacity_total, capacity_used, schedule_text, profiles!aid_programs_organization_id_fkey(display_name)"
        )
        .eq("status", "active")
        .order("created_at", { ascending: false }),
    ]);

    data.requests = (reqsRes.data ?? []).map((r: Record<string, unknown>) => {
      const z = String(r.zone_id);
      counts[z] = counts[z] ?? { requests: 0, needs: 0, programs: 0 };
      counts[z].requests += 1;
      return {
        id: String(r.id),
        title: String(r.title),
        description: String(r.description),
        category: r.category as HelpCategory,
        zone_id: z,
        urgency: r.urgency as UrgencyLevel,
        beneficiary_count: Number(r.beneficiary_count ?? 1),
        status: r.status as RequestStatus,
        requester_masked_name:
          (r.profiles as { masked_name?: string } | null)?.masked_name ?? "নাগরিক",
      };
    });

    data.needs = (needsRes.data ?? []).map((n: Record<string, unknown>) => {
      const z = String(n.zone_id);
      counts[z] = counts[z] ?? { requests: 0, needs: 0, programs: 0 };
      counts[z].needs += 1;
      return {
        id: String(n.id),
        title: String(n.title),
        description: String(n.description),
        category: n.category as HelpCategory,
        zone_id: z,
        locality_landmark: String(n.locality_landmark),
        urgency: n.urgency as UrgencyLevel,
      };
    });

    data.programs = (progsRes.data ?? []).map((p: Record<string, unknown>) => {
      const targetZones = (p.target_zone_ids as string[]) ?? [];
      for (const z of targetZones) {
        counts[z] = counts[z] ?? { requests: 0, needs: 0, programs: 0 };
        counts[z].programs += 1;
      }
      return {
        id: String(p.id),
        title: String(p.title),
        description: String(p.description),
        category: p.category as HelpCategory,
        target_zone_ids: targetZones,
        capacity_total: Number(p.capacity_total),
        capacity_used: Number(p.capacity_used),
        schedule_text: String(p.schedule_text),
        org_name:
          (p.profiles as { display_name?: string } | null)?.display_name ?? "সংস্থা",
      };
    });
  }

  return <ZonesClient zoneCounts={counts} data={data} />;
}

export default function ZonesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-12 md:grid-cols-3">
          <RequestCardSkeleton />
          <RequestCardSkeleton />
          <RequestCardSkeleton />
        </div>
      }
    >
      <ZonesContent />
    </Suspense>
  );
}
