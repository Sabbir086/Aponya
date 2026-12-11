import { requireVerifiedOrgContext } from "@/lib/data/organization";
import { AidProgramForm } from "@/components/organization/AidProgramForm";

export default async function NewAidProgramPage() {
  const { profile, locale } = await requireVerifiedOrgContext();
  return (
    <AidProgramForm
      defaultZoneId={profile.primary_zone_id ?? "zone_01"}
      locale={locale}
    />
  );
}
