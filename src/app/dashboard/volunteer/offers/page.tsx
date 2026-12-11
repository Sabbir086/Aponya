import { getVolunteerOffersData } from "@/lib/data/volunteer";
import { VolunteerOffersClient } from "@/components/volunteer/VolunteerOffersClient";

export default async function VolunteerOffersPage() {
  const { offers, locale } = await getVolunteerOffersData();
  return <VolunteerOffersClient offers={offers} locale={locale} />;
}
