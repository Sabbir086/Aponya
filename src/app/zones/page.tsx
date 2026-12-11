import { Suspense } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { ZonesClient } from "@/components/landing/ZonesClient";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function ZonesContent() {
  const supabase = createPublicClient();
  const counts: Record<string, { requests: number; needs: number }> = {};

  if (supabase) {
    const [reqsRes, needsRes] = await Promise.all([
      supabase.from("help_requests").select("zone_id").eq("status", "approved"),
      supabase.from("community_needs").select("zone_id").eq("status", "published"),
    ]);

    for (const r of reqsRes.data ?? []) {
      const z = String(r.zone_id);
      counts[z] = counts[z] ?? { requests: 0, needs: 0 };
      counts[z].requests += 1;
    }
    for (const n of needsRes.data ?? []) {
      const z = String(n.zone_id);
      counts[z] = counts[z] ?? { requests: 0, needs: 0 };
      counts[z].needs += 1;
    }
  }

  return <ZonesClient zoneCounts={counts} />;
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
