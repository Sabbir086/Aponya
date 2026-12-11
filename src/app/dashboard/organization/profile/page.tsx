import { getOrgProfileData } from "@/lib/data/organization";
import { OrgProfileClient } from "@/components/organization/OrgProfileClient";

export default async function OrganizationProfilePage() {
  const { profile, orgProfile, email, contact, locale } =
    await getOrgProfileData();

  return (
    <OrgProfileClient
      profile={profile}
      orgProfile={orgProfile}
      email={email}
      contact={contact}
      locale={locale}
    />
  );
}
