"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, MapPin, UserPlus, Trash } from "@phosphor-icons/react";
import type { SupportedLocale } from "@/lib/i18n";
import type { UserRole, VerificationStatus } from "@/types/database";
import { assignZoneAdminAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

interface ZoneItem {
  id: string;
  name_en: string;
  name_bn: string;
  coverage_en: string;
  coverage_bn: string;
  is_enabled: boolean;
  display_order: number;
}

interface ProfileRow {
  id: string;
  role: UserRole;
  is_super_admin: boolean;
  display_name: string;
  masked_name: string;
  verification_status: VerificationStatus;
  primary_zone_id: string | null;
  created_at: string;
}

export function ZoneAdminsClient({
  locale,
  isSuperAdmin,
  zones,
  superAdmin,
  zoneAdmins,
  candidates,
}: {
  locale: SupportedLocale;
  isSuperAdmin: boolean;
  zones: ZoneItem[];
  superAdmin: ProfileRow | null;
  zoneAdmins: ProfileRow[];
  candidates: ProfileRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [selectedUserId, setSelectedUserId] = React.useState(
    candidates[0]?.id ?? ""
  );
  const [selectedZoneId, setSelectedZoneId] = React.useState(
    zones[0]?.id ?? "zone_01"
  );
  const [busy, setBusy] = React.useState(false);

  const adminByZone = React.useMemo(() => {
    const map: Record<string, ProfileRow> = {};
    for (const a of zoneAdmins) {
      if (a.primary_zone_id && a.verification_status === "active") {
        map[a.primary_zone_id] = a;
      }
    }
    return map;
  }, [zoneAdmins]);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserId || !selectedZoneId) return;
    setBusy(true);
    const res = await assignZoneAdminAction({
      target_user_id: selectedUserId,
      zone_id: selectedZoneId,
      action: "approve",
    });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error ?? (locale === "bn" ? "ব্যর্থ হয়েছে" : "Failed"), "error");
      return;
    }
    showToast(
      locale === "bn"
        ? "জোন অ্যাডমিন সফলভাবে অনুমোদিত হয়েছে"
        : "Zone Admin approved successfully",
      "success"
    );
    router.refresh();
  }

  async function handleRevoke(userId: string) {
    setBusy(true);
    const res = await assignZoneAdminAction({
      target_user_id: userId,
      zone_id: null,
      action: "revoke",
    });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error ?? (locale === "bn" ? "ব্যর্থ হয়েছে" : "Failed"), "error");
      return;
    }
    showToast(
      locale === "bn"
        ? "জোন অ্যাডমিন দায়িত্ব প্রত্যাহার করা হয়েছে"
        : "Zone Admin role revoked",
      "info"
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn"
            ? "সুপার অ্যাডমিন ও জোন অ্যাডমিন ব্যবস্থাপনা"
            : "Super Admin & Zone Admin Management"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "সুপার অ্যাডমিন সকল অঞ্চলের জন্য নির্ধারিত ও অপরিবর্তনীয়। প্রতিটি ঢাকা অঞ্চলে সর্বোচ্চ ১ জন অ্যাডমিন অনুমোদন করা যাবে।"
            : "The Super Admin is fixed for all zones and cannot be modified. Each Dhaka zone can have at most 1 active Zone Admin."}
        </p>
      </div>

      {/* Fixed Super Admin Card */}
      <Card className="border-moss/40 bg-sage-soft/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-moss text-canvas">
              <ShieldCheck size={22} weight="fill" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base font-bold text-ink">
                  {superAdmin?.display_name ?? "Super Admin"}
                </h2>
                <Badge tone="moss">
                  {locale === "bn"
                    ? "সুপার অ্যাডমিন · অপরিবর্তনীয়"
                    : "Super Admin · Fixed"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                {locale === "bn"
                  ? "অধিকার: ঢাকার সকল ৮টি অঞ্চল (অ্যাডমিন অনুমোদন ও সকল মডারেশন)"
                  : "Scope: All 8 Dhaka Operational Zones (Admin approval & full moderation)"}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {!isSuperAdmin && (
        <Card className="border-amber-500/40 bg-amber-50">
          <p className="text-sm font-medium text-ink">
            {locale === "bn"
              ? "শুধুমাত্র সুপার অ্যাডমিন নতুন জোন অ্যাডমিন অনুমোদন বা পরিবর্তন করতে পারবেন।"
              : "Only the Super Admin can approve or modify Zone Admins."}
          </p>
        </Card>
      )}

      {/* Assign / Approve Zone Admin Form (Super Admin Only) */}
      {isSuperAdmin && (
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <UserPlus size={18} weight="duotone" className="text-moss" />
            <h2 className="font-heading text-base font-semibold text-ink">
              {locale === "bn"
                ? "নতুন জোন অ্যাডমিন অনুমোদন করুন"
                : "Approve & Assign Zone Admin"}
            </h2>
          </div>

          {candidates.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {locale === "bn"
                ? "অ্যাডমিন হিসেবে অনুমোদনের জন্য কোনো নিবন্ধিত ব্যবহারকারী পাওয়া যায়নি।"
                : "No registered non-admin users available to promote."}
            </p>
          ) : (
            <form
              onSubmit={handleAssign}
              className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-candidate"
                  className="text-xs font-medium text-ink"
                >
                  {locale === "bn" ? "ব্যবহারকারী নির্বাচন" : "Select User"}
                </label>
                <Select
                  id="admin-candidate"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  {candidates.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.display_name} ({u.role})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-zone"
                  className="text-xs font-medium text-ink"
                >
                  {locale === "bn"
                    ? "ঢাকা কর্মাঞ্চল নির্বাচন"
                    : "Select Dhaka Zone"}
                </label>
                <Select
                  id="admin-zone"
                  value={selectedZoneId}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                >
                  {zones.map((z) => {
                    const occupied = Boolean(adminByZone[z.id]);
                    return (
                      <option key={z.id} value={z.id} disabled={occupied}>
                        {locale === "bn" ? z.name_bn : z.name_en}
                        {occupied
                          ? locale === "bn"
                            ? " (ইতোমধ্যে অ্যাডমিন আছে)"
                            : " (Assigned)"
                          : ""}
                      </option>
                    );
                  })}
                </Select>
              </div>

              <Button type="submit" disabled={busy || !selectedUserId}>
                {locale === "bn" ? "অ্যাডমিন অনুমোদন করুন" : "Approve Admin"}
              </Button>
            </form>
          )}
        </Card>
      )}

      {/* 8 Zones Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {zones.map((zone) => {
          const assigned = adminByZone[zone.id];
          return (
            <Card key={zone.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-moss">
                    <MapPin size={14} weight="duotone" aria-hidden="true" />
                    <span>{zone.id}</span>
                  </div>
                  <h3 className="mt-1 font-heading text-base font-semibold text-ink">
                    {locale === "bn" ? zone.name_bn : zone.name_en}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {locale === "bn" ? zone.coverage_bn : zone.coverage_en}
                  </p>
                </div>

                {assigned ? (
                  <Badge tone="moss">
                    {locale === "bn" ? "নির্ধারিত" : "Assigned"}
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    {locale === "bn" ? "খালি" : "Unassigned"}
                  </Badge>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-sand pt-3">
                {assigned ? (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {assigned.display_name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {locale === "bn" ? "জোন অ্যাডমিন" : "Zone Admin"}
                      </p>
                    </div>
                    {isSuperAdmin && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleRevoke(assigned.id)}
                      >
                        <Trash size={14} aria-hidden="true" />
                        {locale === "bn" ? "প্রত্যাহার" : "Revoke"}
                      </Button>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-ink-muted">
                    {locale === "bn"
                      ? "এই অঞ্চলে এখনো কোনো অ্যাডমিন অনুমোদিত হয়নি।"
                      : "No Zone Admin assigned to this zone yet."}
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
