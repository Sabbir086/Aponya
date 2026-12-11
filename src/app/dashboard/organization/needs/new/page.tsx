import { requireVerifiedOrgContext } from "@/lib/data/organization";
import { NewCommunityNeedForm } from "@/components/organization/NewCommunityNeedForm";

export default async function NewCommunityNeedPage() {
  const { profile, locale } = await requireVerifiedOrgContext();
  return (
    <NewCommunityNeedForm
      defaultZoneId={profile.primary_zone_id ?? "zone_01"}
      locale={locale}
    />
  );
}
