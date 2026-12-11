import { getZoneAdminsData } from "@/lib/data/admin";
import { ZoneAdminsClient } from "@/components/admin/ZoneAdminsClient";

export default async function AdminZoneAdminsPage() {
  const { locale, isSuperAdmin, zones, superAdmin, zoneAdmins, candidates } =
    await getZoneAdminsData();

  return (
    <ZoneAdminsClient
      locale={locale}
      isSuperAdmin={isSuperAdmin}
      zones={zones}
      superAdmin={superAdmin}
      zoneAdmins={zoneAdmins}
      candidates={candidates}
    />
  );
}
