import { getAdminUsersData } from "@/lib/data/admin";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export default async function AdminUsersPage() {
  const { users, locale } = await getAdminUsersData();
  return <AdminUsersClient users={users} locale={locale} />;
}
