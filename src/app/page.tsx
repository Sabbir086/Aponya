import fs from "node:fs";
import path from "node:path";
import { Suspense } from "react";
import { getLandingPageData } from "@/lib/data/landing";
import { LandingClient } from "@/components/landing/LandingClient";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";

async function LandingContent() {
  const data = await getLandingPageData();
  const heroPath = path.resolve(
    process.cwd(),
    "public/images/hero-community.webp"
  );
  const hasHeroImage = fs.existsSync(heroPath);

  return <LandingClient data={data} hasHeroImage={hasHeroImage} />;
}

function LandingFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-5 md:grid-cols-3">
        <RequestCardSkeleton />
        <RequestCardSkeleton />
        <RequestCardSkeleton />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingFallback />}>
      <LandingContent />
    </Suspense>
  );
}
