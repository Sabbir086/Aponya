import { getVolunteerDiscoverRequests } from "@/lib/data/volunteer";
import { DiscoverRequestsClient } from "@/components/volunteer/DiscoverRequestsClient";

export default async function VolunteerDiscoverRequestsPage() {
  const { eligibleRequests, locale } = await getVolunteerDiscoverRequests();
  return <DiscoverRequestsClient requests={eligibleRequests} locale={locale} />;
}
