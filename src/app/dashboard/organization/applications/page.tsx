import { getOrgApplicationsData } from "@/lib/data/organization";
import { ApplicationsListClient } from "@/components/organization/ApplicationsListClient";

export default async function OrganizationApplicationsPage() {
  const { applications, locale } = await getOrgApplicationsData();
  return <ApplicationsListClient applications={applications} locale={locale} />;
}
