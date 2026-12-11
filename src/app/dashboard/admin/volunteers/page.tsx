import { getAdminVolunteersData } from "@/lib/data/admin";
import { ResponderVerificationClient } from "@/components/admin/ResponderVerificationClient";

export default async function AdminVolunteersPage() {
  const { volunteers, locale } = await getAdminVolunteersData();
  return (
    <ResponderVerificationClient
      kind="volunteer"
      items={volunteers}
      locale={locale}
    />
  );
}
