import { getAdminProgramsData } from "@/lib/data/admin";
import { AdminProgramsClient } from "@/components/admin/AdminProgramsClient";

export default async function AdminProgramsPage() {
  const { programs, locale } = await getAdminProgramsData();
  return <AdminProgramsClient programs={programs} locale={locale} />;
}
