import { requireCitizenContext } from "@/lib/data/citizen";
import { NewRequestForm } from "@/components/citizen/NewRequestForm";

export default async function NewCitizenRequestPage() {
  const { profile, locale } = await requireCitizenContext();
  return (
    <NewRequestForm
      defaultZoneId={profile.primary_zone_id ?? "zone_01"}
      locale={locale}
    />
  );
}
