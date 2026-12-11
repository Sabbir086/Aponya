import { getAdminCommunityNeedsData } from "@/lib/data/admin";
import { CommunityNeedModerationClient } from "@/components/admin/CommunityNeedModerationClient";

export default async function AdminCommunityNeedsPage() {
  const { needs, locale } = await getAdminCommunityNeedsData();
  return <CommunityNeedModerationClient needs={needs} locale={locale} />;
}
