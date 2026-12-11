import { getCitizenProfileData } from "@/lib/data/citizen";
import { ProfileSettingsClient } from "@/components/citizen/ProfileSettingsClient";

export default async function CitizenProfilePage() {
  const { profile, email, contact, locale } = await getCitizenProfileData();
  return (
    <ProfileSettingsClient
      profile={profile}
      email={email}
      contact={contact}
      locale={locale}
    />
  );
}
