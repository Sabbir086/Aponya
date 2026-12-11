import { getAdminOrganizationsData } from "@/lib/data/admin";
import { ResponderVerificationClient } from "@/components/admin/ResponderVerificationClient";

export default async function AdminOrganizationsPage() {
  const { organizations, locale } = await getAdminOrganizationsData();
  return (
    <ResponderVerificationClient
      kind="organization"
      items={organizations}
      locale={locale}
    />
  );
}
