import { getCitizenRequests } from "@/lib/data/citizen";
import { RequestsListClient } from "@/components/citizen/RequestsListClient";

export default async function CitizenRequestsPage() {
  const { requests, locale } = await getCitizenRequests();
  return <RequestsListClient requests={requests} locale={locale} />;
}
