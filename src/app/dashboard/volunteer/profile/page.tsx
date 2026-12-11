import { getVolunteerProfileData } from "@/lib/data/volunteer";
import { VolunteerProfileClient } from "@/components/volunteer/VolunteerProfileClient";

export default async function VolunteerProfilePage() {
  const { profile, volProfile, email, contact, locale } =
    await getVolunteerProfileData();

  return (
    <VolunteerProfileClient
      profile={profile}
      volProfile={volProfile}
      email={email}
      contact={contact}
      locale={locale}
    />
  );
}
