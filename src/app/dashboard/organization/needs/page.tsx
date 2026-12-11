import { getOrgCommunityNeedsData } from "@/lib/data/organization";
import { CommunityNeedsClient } from "@/components/organization/CommunityNeedsClient";

export default async function OrganizationNeedsPage() {
  const { needs, activePrograms, pledgedNeedIds, userId, locale } =
    await getOrgCommunityNeedsData();

  return (
    <CommunityNeedsClient
      needs={needs}
      activePrograms={activePrograms}
      pledgedNeedIds={pledgedNeedIds}
      userId={userId}
      locale={locale}
    />
  );
}
