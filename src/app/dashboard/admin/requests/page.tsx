import { getAdminHelpRequestsData } from "@/lib/data/admin";
import { HelpRequestModerationClient } from "@/components/admin/HelpRequestModerationClient";

export default async function AdminRequestsPage() {
  const { requests, locale } = await getAdminHelpRequestsData();
  return <HelpRequestModerationClient requests={requests} locale={locale} />;
}
