import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { registerSchema } from "../src/lib/validators/auth";
import {
  createMaskedName,
  ensureProfileInitialized,
  getDashboardPathForRole,
} from "../src/lib/auth/profile";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  process.loadEnvFile(envLocalPath);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

describe("APONYA Phase 4 — Authentication, Profile Initialization & Role Security", () => {
  let adminClient: SupabaseClient;

  beforeAll(() => {
    adminClient = createClient(SUPABASE_URL!, SUPABASE_SERVICE_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  });

  it("1. Rejects public admin registration and enforces role-specific Zod validation", () => {
    const adminAttempt = registerSchema.safeParse({
      role: "admin",
      email: "bad@example.com",
      password: "Password#123",
      displayName: "Bad Actor",
      phone: "+8801700000000",
      primaryZoneId: "zone_01",
    });
    expect(adminAttempt.success).toBe(false);

    const volNoCat = registerSchema.safeParse({
      role: "volunteer",
      email: "vol@example.com",
      password: "Password#123",
      displayName: "Vol User",
      phone: "+8801700000000",
      primaryZoneId: "zone_01",
      categories: [],
    });
    expect(volNoCat.success).toBe(false);

    const orgValid = registerSchema.safeParse({
      role: "organization",
      email: "org@example.com",
      password: "Password#123",
      displayName: "Dhaka Relief NGO",
      phone: "+8801700000000",
      primaryZoneId: "zone_03",
      orgType: "ngo",
      categories: ["food_support"],
    });
    expect(orgValid.success).toBe(true);
    expect(createMaskedName("Rahim Ahmed")).toBe("Rahim A.");
    expect(getDashboardPathForRole("volunteer", "pending")).toBe(
      "/pending-verification"
    );
    expect(getDashboardPathForRole("volunteer", "verified")).toBe(
      "/dashboard/volunteer"
    );
  });

  it("2. Live Auth & RLS: enforces safe profile creation, blocks self-promotion to admin/verified, and prevents duplicates", async () => {
    const ts = Date.now();
    const createdIds: string[] = [];

    const createAuthUser = async (email: string) => {
      const { data, error } = await adminClient.auth.admin.createUser({
        email,
        password: "TestPassword#123!",
        email_confirm: true,
      });
      expect(error).toBeNull();
      const uid = data.user!.id;
      createdIds.push(uid);

      const client = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
      const { error: loginErr } = await client.auth.signInWithPassword({
        email,
        password: "TestPassword#123!",
      });
      expect(loginErr).toBeNull();
      return { user: data.user!, client };
    };

    try {
      // A. Citizen initialization + admin self-insert block
      const cit = await createAuthUser(`p4.cit.${ts}@test.aponya.org`);
      const { error: adminInsertErr } = await cit.client
        .from("profiles")
        .insert({
          id: cit.user.id,
          role: "admin",
          display_name: "Hacker",
          masked_name: "H.",
          verification_status: "active",
          primary_zone_id: "zone_01",
        });
      expect(adminInsertErr).not.toBeNull();

      const citInit = await ensureProfileInitialized(cit.client, cit.user, {
        role: "citizen",
        email: cit.user.email!,
        password: "TestPassword#123!",
        displayName: "Karim Uddin",
        phone: "+8801711111111",
        primaryZoneId: "zone_02",
        addressNote: "",
        preferredLang: "bn",
        categories: [],
        servedZoneIds: [],
        nidOrRefNote: "",
        bio: "",
        orgNameBn: "",
        registrationNo: "",
        description: "",
      });
      expect(citInit.error).toBeNull();
      expect(citInit.profile?.role).toBe("citizen");
      expect(citInit.profile?.verification_status).toBe("active");

      // Idempotent call returns existing profile without duplicate error
      const citInit2 = await ensureProfileInitialized(cit.client, cit.user);
      expect(citInit2.error).toBeNull();
      expect(citInit2.profile?.id).toBe(cit.user.id);

      // Cannot self-promote to admin or verified
      const { error: promoteErr } = await cit.client
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", cit.user.id);
      expect(promoteErr).not.toBeNull();

      // B. Volunteer initializes as pending (cannot self-verify)
      const vol = await createAuthUser(`p4.vol.${ts}@test.aponya.org`);
      const { error: volSelfVerifyErr } = await vol.client
        .from("profiles")
        .insert({
          id: vol.user.id,
          role: "volunteer",
          display_name: "Vol Self",
          masked_name: "Vol S.",
          verification_status: "verified",
          primary_zone_id: "zone_01",
        });
      expect(volSelfVerifyErr).not.toBeNull();

      const volInit = await ensureProfileInitialized(vol.client, vol.user, {
        role: "volunteer",
        email: vol.user.email!,
        password: "TestPassword#123!",
        displayName: "Nadia Islam",
        phone: "+8801722222222",
        primaryZoneId: "zone_04",
        addressNote: "",
        preferredLang: "bn",
        categories: ["education"],
        servedZoneIds: ["zone_04"],
        nidOrRefNote: "DU Volunteer",
        bio: "Teaching support",
        orgNameBn: "",
        registrationNo: "",
        description: "",
      });
      expect(volInit.error).toBeNull();
      expect(volInit.profile?.role).toBe("volunteer");
      expect(volInit.profile?.verification_status).toBe("pending");

      // C. Organization initializes as pending with subtype
      const org = await createAuthUser(`p4.org.${ts}@test.aponya.org`);
      const orgInit = await ensureProfileInitialized(org.client, org.user, {
        role: "organization",
        email: org.user.email!,
        password: "TestPassword#123!",
        displayName: "Sheba Foundation",
        phone: "+8801733333333",
        primaryZoneId: "zone_05",
        addressNote: "",
        preferredLang: "bn",
        categories: ["medical_assistance"],
        servedZoneIds: ["zone_05"],
        nidOrRefNote: "",
        bio: "",
        orgType: "ngo",
        orgNameBn: "সেবা ফাউন্ডেশন",
        registrationNo: "NGO-9981",
        description: "Medical aid",
      });
      expect(orgInit.error).toBeNull();
      expect(orgInit.profile?.role).toBe("organization");
      expect(orgInit.profile?.verification_status).toBe("pending");
    } finally {
      for (const uid of createdIds) {
        await adminClient.auth.admin.deleteUser(uid);
      }
    }
  }, 30000);
});
