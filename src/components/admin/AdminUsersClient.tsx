"use client";

import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import type { UserRole, VerificationStatus } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/FormControls";

interface AdminUserRow {
  id: string;
  role: UserRole;
  display_name: string;
  masked_name: string;
  verification_status: VerificationStatus;
  primary_zone_id: string | null;
  created_at: string;
}

export function AdminUsersClient({
  users,
  locale,
}: {
  users: AdminUserRow[];
  locale: SupportedLocale;
}) {
  const dict = getDictionary(locale);
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.verification_status !== statusFilter) {
        return false;
      }
      if (q && !u.display_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, query, roleFilter, statusFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "ব্যবহারকারী তালিকা" : "User Management"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "ভূমিকা ও যাচাইকরণ অবস্থা অনুযায়ী নিবন্ধিত ব্যবহারকারীদের খুঁজুন।"
            : "Search and filter registered accounts by role and verification status."}
        </p>
      </div>

      <Card className="grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            aria-label="Search users"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === "bn" ? "নাম খুঁজুন..." : "Search name..."}
            className="pl-9"
          />
        </div>
        <Select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব ভূমিকা" : "All Roles"}</option>
          <option value="citizen">{dict.roles.citizen}</option>
          <option value="volunteer">{dict.roles.volunteer}</option>
          <option value="organization">{dict.roles.organization}</option>
          <option value="admin">{dict.roles.admin}</option>
        </Select>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব অবস্থা" : "All Statuses"}</option>
          <option value="active">active</option>
          <option value="pending">pending</option>
          <option value="verified">verified</option>
          <option value="rejected">rejected</option>
          <option value="suspended">suspended</option>
        </Select>
      </Card>

      <div className="grid gap-3">
        {filtered.map((u) => {
          const z = u.primary_zone_id ? zoneMap[u.primary_zone_id] : null;
          return (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-heading text-sm font-bold text-ink">
                  {u.display_name}{" "}
                  <span className="font-normal text-ink-muted">
                    ({u.masked_name})
                  </span>
                </p>
                <p className="text-xs text-ink-muted">
                  {dict.roles[u.role]}
                  {z ? ` • ${locale === "bn" ? z.name_bn : z.name_en}` : ""}
                </p>
              </div>
              <Badge
                tone={
                  u.verification_status === "verified" ||
                  u.verification_status === "active"
                    ? "success"
                    : u.verification_status === "pending"
                    ? "warning"
                    : "critical"
                }
              >
                {u.verification_status}
              </Badge>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
