import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  process.loadEnvFile(envLocalPath);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const EXPECTED_TABLES = [
  "zones",
  "profiles",
  "profile_contacts",
  "volunteer_profiles",
  "organization_profiles",
  "help_requests",
  "support_offers",
  "community_needs",
  "aid_programs",
  "community_need_pledges",
  "program_applications",
  "notifications",
  "audit_logs",
] as const;

const EXPECTED_RPCS = [
  "current_user_role",
  "is_verified_responder",
  "accept_support_offer",
  "decline_support_offer",
  "withdraw_support_offer",
  "start_offer_delivery",
  "mark_request_fulfilled",
  "cancel_accepted_offer",
  "review_program_application",
  "cancel_program_application",
] as const;

describe("APONYA Phase 1 — Live Supabase Schema, RLS, RPC & Concurrency", () => {
  let adminClient: SupabaseClient;

  beforeAll(() => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_KEY) {
      throw new Error(
        "Missing required environment variables in .env.local (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY)."
      );
    }
    adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  });

  it("1. Environment & Reachability: Supabase URL is reachable and OpenAPI exposes all 13 tables and 10 functions", async () => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: {
        apikey: SUPABASE_SERVICE_KEY!,
      },
    });
    expect(res.ok).toBe(true);
    const openapi = (await res.json()) as { paths?: Record<string, unknown> };
    const paths = Object.keys(openapi.paths ?? {});

    for (const table of EXPECTED_TABLES) {
      expect(paths).toContain(`/${table}`);
      const { error } = await adminClient
        .from(table)
        .select("*", { count: "exact", head: true });
      expect(error).toBeNull();
    }

    for (const fn of EXPECTED_RPCS) {
      expect(paths).toContain(`/rpc/${fn}`);
    }
  }, 15000);

  it("2. Seed Data & Anon Lockout: 8 Dhaka zones enabled, anon blocked from private tables & RPCs", async () => {
    const anon = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);

    const { data: zones, error: zonesErr } = await anon
      .from("zones")
      .select("id, is_enabled")
      .order("display_order");
    expect(zonesErr).toBeNull();
    expect(zones).toHaveLength(8);
    expect(zones?.every((z) => z.is_enabled === true)).toBe(true);

    const { data: contacts } = await anon.from("profile_contacts").select("*");
    expect(contacts ?? []).toHaveLength(0);

    const { data: logs } = await anon.from("audit_logs").select("*");
    expect(logs ?? []).toHaveLength(0);

    // Anon must not be able to execute restricted RPCs (REVOKE ALL FROM PUBLIC)
    const { error: anonRpcErr } = await anon.rpc("accept_support_offer", {
      p_offer_id: "00000000-0000-0000-0000-000000000000",
    });
    expect(anonRpcErr).not.toBeNull();
  });

  it("3. Role Separation, RLS, State Transitions, Concurrency & Contact Privacy Lifecycle", async () => {
    const ts = Date.now();
    const createdUserIds: string[] = [];

    const makeUser = async (
      prefix: string,
      role: "citizen" | "volunteer" | "organization" | "admin",
      verificationStatus: "active" | "pending" | "verified"
    ) => {
      const email = `${prefix}.${ts}@test.aponya.org`;
      const { data, error } = await adminClient.auth.admin.createUser({
        email,
        password: "TestPassword#123!",
        email_confirm: true,
      });
      expect(error).toBeNull();
      const uid = data.user!.id;
      createdUserIds.push(uid);

      const { error: profErr } = await adminClient.from("profiles").insert({
        id: uid,
        role,
        display_name: `${prefix}_${ts}`,
        masked_name: `${prefix.slice(0, 4)} T.`,
        verification_status: verificationStatus,
        primary_zone_id: role === "admin" ? null : "zone_01",
      });
      expect(profErr).toBeNull();

      const { error: contactErr } = await adminClient
        .from("profile_contacts")
        .insert({
          user_id: uid,
          phone: `+880170000${Math.floor(1000 + Math.random() * 8999)}`,
          address_note: "Test Road 1, Dhaka",
        });
      expect(contactErr).toBeNull();

      const client = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
      const { error: signInErr } = await client.auth.signInWithPassword({
        email,
        password: "TestPassword#123!",
      });
      expect(signInErr).toBeNull();
      return { uid, client };
    };

    try {
      const citizen1 = await makeUser("cit1", "citizen", "active");
      const citizen2 = await makeUser("cit2", "citizen", "active");
      const vol1 = await makeUser("vol1", "volunteer", "verified");
      const vol2 = await makeUser("vol2", "volunteer", "verified");
      const pendingVol = await makeUser("pvol", "volunteer", "pending");
      const org = await makeUser("org1", "organization", "verified");
      const pendingOrg = await makeUser("porg", "organization", "pending");
      const admin = await makeUser("adm1", "admin", "active");

      // A. Private data isolation & privilege escalation prevention
      const { data: otherContact } = await citizen2.client
        .from("profile_contacts")
        .select("*")
        .eq("user_id", citizen1.uid);
      expect(otherContact ?? []).toHaveLength(0);

      const { error: selfPromoteErr } = await citizen1.client
        .from("profiles")
        .update({ role: "admin", verification_status: "verified" })
        .eq("id", citizen1.uid);
      expect(selfPromoteErr).not.toBeNull();

      // B. Citizen creates Help Request (pending_review) -> Admin-only approval
      const { data: reqRow, error: reqErr } = await citizen1.client
        .from("help_requests")
        .insert({
          requester_id: citizen1.uid,
          title: "Need emergency food pack",
          description: "Family of 4 needs dry food rations in Uttara",
          category: "food_support",
          zone_id: "zone_01",
          urgency: "high",
          beneficiary_count: 4,
        })
        .select()
        .single();
      expect(reqErr).toBeNull();
      expect(reqRow.status).toBe("pending_review");

      // Non-admin cannot approve
      const { error: citizenApproveErr } = await citizen1.client
        .from("help_requests")
        .update({ status: "approved" })
        .eq("id", reqRow.id);
      expect(citizenApproveErr).not.toBeNull();

      const { data: volApproveRows } = await vol1.client
        .from("help_requests")
        .update({ status: "approved" })
        .eq("id", reqRow.id)
        .select();
      expect(volApproveRows ?? []).toHaveLength(0);

      // Admin approves
      const { error: adminApproveErr } = await admin.client
        .from("help_requests")
        .update({ status: "approved", reviewed_by: admin.uid })
        .eq("id", reqRow.id);
      expect(adminApproveErr).toBeNull();

      // C. Pending volunteer & pending org blocked from responder actions
      const { error: pendingOfferErr } = await pendingVol.client
        .from("support_offers")
        .insert({
          request_id: reqRow.id,
          responder_id: pendingVol.uid,
          message: "Unverified offer attempt",
        });
      expect(pendingOfferErr).not.toBeNull();

      const { error: pendingOrgProgErr } = await pendingOrg.client
        .from("aid_programs")
        .insert({
          organization_id: pendingOrg.uid,
          title: "Unverified Program",
          description: "Should be blocked by RLS",
          category: "food_support",
          target_zone_ids: ["zone_01"],
          capacity_total: 5,
          schedule_text: "Mondays",
        });
      expect(pendingOrgProgErr).not.toBeNull();

      // Verified volunteers submit offers
      const { data: offer1, error: o1Err } = await vol1.client
        .from("support_offers")
        .insert({
          request_id: reqRow.id,
          responder_id: vol1.uid,
          message: "Can deliver today at 5 PM",
        })
        .select()
        .single();
      expect(o1Err).toBeNull();

      const { data: offer2, error: o2Err } = await vol2.client
        .from("support_offers")
        .insert({
          request_id: reqRow.id,
          responder_id: vol2.uid,
          message: "Can deliver tomorrow morning",
        })
        .select()
        .single();
      expect(o2Err).toBeNull();

      // Direct UPDATE/DELETE on support_offers must fail / affect 0 rows
      const { data: directUpd } = await citizen1.client
        .from("support_offers")
        .update({ status: "accepted" })
        .eq("id", offer1.id)
        .select();
      expect(directUpd ?? []).toHaveLength(0);

      const { data: directDel } = await vol1.client
        .from("support_offers")
        .delete()
        .eq("id", offer1.id)
        .select();
      expect(directDel ?? []).toHaveLength(0);

      // Unauthorized role cannot execute accept_support_offer
      const { error: unauthAcceptErr } = await vol1.client.rpc(
        "accept_support_offer",
        { p_offer_id: offer1.id }
      );
      expect(unauthAcceptErr).not.toBeNull();

      // Contact privacy BEFORE acceptance
      const { data: preAcceptContact } = await vol1.client
        .from("profile_contacts")
        .select("phone")
        .eq("user_id", citizen1.uid);
      expect(preAcceptContact ?? []).toHaveLength(0);

      // D. Concurrent duplicate offer acceptance: exactly 1 succeeds, 1 fails
      const [resA, resB] = await Promise.all([
        citizen1.client.rpc("accept_support_offer", { p_offer_id: offer1.id }),
        citizen1.client.rpc("accept_support_offer", { p_offer_id: offer2.id }),
      ]);
      const acceptSuccesses = [resA, resB].filter((r) => !r.error);
      const acceptFailures = [resA, resB].filter((r) => Boolean(r.error));
      expect(acceptSuccesses).toHaveLength(1);
      expect(acceptFailures).toHaveLength(1);

      const acceptedOfferId = !resA.error ? offer1.id : offer2.id;
      const acceptedVol = !resA.error ? vol1 : vol2;
      const otherVol = !resA.error ? vol2 : vol1;

      // Contact privacy AFTER acceptance
      const { data: postAcceptMatched } = await acceptedVol.client
        .from("profile_contacts")
        .select("phone")
        .eq("user_id", citizen1.uid);
      expect(postAcceptMatched).toHaveLength(1);

      const { data: postAcceptOther } = await otherVol.client
        .from("profile_contacts")
        .select("phone")
        .eq("user_id", citizen1.uid);
      expect(postAcceptOther ?? []).toHaveLength(0);

      // E. Cancel accepted offer -> restores request to approved & revokes contacts
      const { error: cancelOfferErr } = await acceptedVol.client.rpc(
        "cancel_accepted_offer",
        { p_offer_id: acceptedOfferId }
      );
      expect(cancelOfferErr).toBeNull();

      const { data: reqAfterCancel } = await citizen1.client
        .from("help_requests")
        .select("status")
        .eq("id", reqRow.id)
        .single();
      expect(reqAfterCancel?.status).toBe("approved");

      const { data: contactAfterCancel } = await acceptedVol.client
        .from("profile_contacts")
        .select("phone")
        .eq("user_id", citizen1.uid);
      expect(contactAfterCancel ?? []).toHaveLength(0);

      // Re-offer by vol1, accept, test invalid early fulfill, start delivery, fulfill -> contact revoked
      const { data: offer3 } = await vol1.client
        .from("support_offers")
        .insert({
          request_id: reqRow.id,
          responder_id: vol1.uid,
          message: "Re-offering support",
        })
        .select()
        .single();

      await citizen1.client.rpc("accept_support_offer", {
        p_offer_id: offer3.id,
      });

      const { error: earlyFulfillErr } = await citizen1.client.rpc(
        "mark_request_fulfilled",
        { p_request_id: reqRow.id }
      );
      expect(earlyFulfillErr).not.toBeNull();

      // Citizen cannot call start_offer_delivery (responder-only)
      const { error: wrongStartErr } = await citizen1.client.rpc(
        "start_offer_delivery",
        { p_offer_id: offer3.id }
      );
      expect(wrongStartErr).not.toBeNull();

      const { error: startErr } = await vol1.client.rpc(
        "start_offer_delivery",
        { p_offer_id: offer3.id }
      );
      expect(startErr).toBeNull();

      const { error: fulfillErr } = await citizen1.client.rpc(
        "mark_request_fulfilled",
        { p_request_id: reqRow.id }
      );
      expect(fulfillErr).toBeNull();

      // Contact privacy AFTER completion (revoked!)
      const { data: contactAfterComplete } = await vol1.client
        .from("profile_contacts")
        .select("phone")
        .eq("user_id", citizen1.uid);
      expect(contactAfterComplete ?? []).toHaveLength(0);

      // F. Aid Program concurrent capacity approvals & cancellation capacity release
      const { data: prog, error: progErr } = await org.client
        .from("aid_programs")
        .insert({
          organization_id: org.uid,
          title: "Winter Food Drive",
          description: "Weekly food packs for Zone 01 families",
          category: "food_support",
          target_zone_ids: ["zone_01"],
          capacity_total: 2,
          schedule_text: "Fridays 10 AM",
        })
        .select()
        .single();
      expect(progErr).toBeNull();

      const { data: app1 } = await citizen1.client
        .from("program_applications")
        .insert({
          program_id: prog.id,
          applicant_id: citizen1.uid,
          requested_beneficiaries: 2,
        })
        .select()
        .single();

      const { data: app2 } = await citizen2.client
        .from("program_applications")
        .insert({
          program_id: prog.id,
          applicant_id: citizen2.uid,
          requested_beneficiaries: 2,
        })
        .select()
        .single();

      // Unauthorized role cannot review application
      const { error: unauthReviewErr } = await citizen1.client.rpc(
        "review_program_application",
        { p_application_id: app1.id, p_decision: "approved" }
      );
      expect(unauthReviewErr).not.toBeNull();

      // Concurrent approvals for capacity_total=2 with 2 beneficiaries each -> only 1 succeeds
      const [capA, capB] = await Promise.all([
        org.client.rpc("review_program_application", {
          p_application_id: app1.id,
          p_decision: "approved",
        }),
        org.client.rpc("review_program_application", {
          p_application_id: app2.id,
          p_decision: "approved",
        }),
      ]);
      expect([capA, capB].filter((r) => !r.error)).toHaveLength(1);
      expect([capA, capB].filter((r) => Boolean(r.error))).toHaveLength(1);

      const { data: progMid } = await org.client
        .from("aid_programs")
        .select("capacity_used")
        .eq("id", prog.id)
        .single();
      expect(progMid?.capacity_used).toBe(2);

      const approvedAppId = !capA.error ? app1.id : app2.id;
      const approvedCitizen = !capA.error ? citizen1 : citizen2;

      // Cancel releases capacity once; second cancel fails
      const { error: cancelAppErr } = await approvedCitizen.client.rpc(
        "cancel_program_application",
        { p_application_id: approvedAppId }
      );
      expect(cancelAppErr).toBeNull();

      const { error: doubleCancelErr } = await approvedCitizen.client.rpc(
        "cancel_program_application",
        { p_application_id: approvedAppId }
      );
      expect(doubleCancelErr).not.toBeNull();

      const { data: progAfter } = await org.client
        .from("aid_programs")
        .select("capacity_used")
        .eq("id", prog.id)
        .single();
      expect(progAfter?.capacity_used).toBe(0);
    } finally {
      for (const uid of createdUserIds) {
        await adminClient.auth.admin.deleteUser(uid);
      }
    }
  }, 30000);
});
