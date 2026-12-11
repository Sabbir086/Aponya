import { getAdminSettingsData } from "@/lib/data/admin";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const { zones, locale } = await getAdminSettingsData();
  return <AdminSettingsClient zones={zones} locale={locale} />;
}
