import { Suspense } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { ExploreClient, type PublicDirectoryData } from "@/components/landing/ExploreClient";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";
import type { HelpCategory, UrgencyLevel } from "@/types/database";

async function ExploreContent() {
  const supabase = createPublicClient();
  const empty: PublicDirectoryData = { requests: [], needs: [], programs: [] };
  if (!supabase) return <ExploreClient data={empty} />;

  const [reqsRes, needsRes, progsRes] = await Promise.all([
    supabase
      .from("help_requests")
      .select("id, title, description, category, zone_id, urgency, beneficiary_count, profiles!help_requests_requester_id_fkey(masked_name)")
      .in("status", ["approved", "matched", "in_progress"])
      .order("created_at", { ascending: false })
      .limit(24),
    supabase
      .from("community_needs")
      .select("id, title, description, category, zone_id, locality_landmark, urgency")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(24),
    supabase
      .from("aid_programs")
      .select("id, title, description, category, target_zone_ids, capacity_total, capacity_used, schedule_text, profiles!aid_programs_organization_id_fkey(display_name)")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(24),
  ]);

  const data: PublicDirectoryData = {
    requests: (reqsRes.data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description),
      category: r.category as HelpCategory,
      zone_id: String(r.zone_id),
      urgency: r.urgency as UrgencyLevel,
      beneficiary_count: Number(r.beneficiary_count ?? 1),
      requester_masked_name: (r.profiles as { masked_name?: string } | null)?.masked_name ?? "নাগরিক",
    })),
    needs: (needsRes.data ?? []).map((n: Record<string, unknown>) => ({
      id: String(n.id),
      title: String(n.title),
      description: String(n.description),
      category: n.category as HelpCategory,
      zone_id: String(n.zone_id),
      locality_landmark: String(n.locality_landmark),
      urgency: n.urgency as UrgencyLevel,
    })),
    programs: (progsRes.data ?? []).map((p: Record<string, unknown>) => ({
      id: String(p.id),
      title: String(p.title),
      description: String(p.description),
      category: p.category as HelpCategory,
      target_zone_ids: (p.target_zone_ids as string[]) ?? [],
      capacity_total: Number(p.capacity_total),
      capacity_used: Number(p.capacity_used),
      schedule_text: String(p.schedule_text),
      org_name: (p.profiles as { display_name?: string } | null)?.display_name ?? "Organization",
    })),
  };

  return <ExploreClient data={data} />;
}

export default function ExplorePage() {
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
      <ExploreContent />
    </Suspense>
  );
}
