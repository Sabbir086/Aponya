import { describe, it, expect } from "vitest";
import {
  calculateVolunteerMatchScore,
  rankRequestsForVolunteer,
  type MatchRequestInput,
  type MatchVolunteerCandidate,
  type ZoneAdjacencyMap,
} from "@/lib/matching/engine";

const ADJACENCY: ZoneAdjacencyMap = {
  zone_01: ["zone_02", "zone_03"],
  zone_02: ["zone_01", "zone_03", "zone_04"],
  zone_08: ["zone_06", "zone_07"],
};

const baseVolunteer: MatchVolunteerCandidate = {
  user_id: "vol-1",
  verification_status: "verified",
  categories: ["food_support", "emergency_essentials"],
  served_zone_ids: ["zone_01"],
  availability_status: "available",
  max_active_tasks: 3,
  active_accepted_offers: 0,
};

describe("APONYA Deterministic Matching Engine", () => {
  it("scores exact category + exact zone + critical + full capacity at 100", () => {
    const req: MatchRequestInput = {
      id: "r1",
      category: "food_support",
      zone_id: "zone_01",
      urgency: "critical",
      beneficiary_count: 4,
      created_at: "2026-12-10T10:00:00Z",
    };
    const res = calculateVolunteerMatchScore(req, baseVolunteer, ADJACENCY);
    expect(res.eligible).toBe(true);
    expect(res.score).toBe(100);
    expect(res.reasonsEn).toContain("Exact category match");
    expect(res.reasonsEn).toContain("Same operational zone");
  });

  it("excludes candidates failing the explicit Eligibility Gate (neither category nor same/adjacent zone)", () => {
    const req: MatchRequestInput = {
      id: "r2",
      category: "medical_assistance",
      zone_id: "zone_08",
      urgency: "critical",
      beneficiary_count: 2,
      created_at: "2026-12-10T10:00:00Z",
    };
    const res = calculateVolunteerMatchScore(req, baseVolunteer, ADJACENCY);
    expect(res.eligible).toBe(false);
    expect(res.score).toBe(0);
  });

  it("excludes unverified or offline volunteers", () => {
    const req: MatchRequestInput = {
      id: "r3",
      category: "food_support",
      zone_id: "zone_01",
      urgency: "high",
      beneficiary_count: 1,
      created_at: "2026-12-10T10:00:00Z",
    };
    expect(
      calculateVolunteerMatchScore(
        req,
        { ...baseVolunteer, verification_status: "pending" },
        ADJACENCY
      ).eligible
    ).toBe(false);
    expect(
      calculateVolunteerMatchScore(
        req,
        { ...baseVolunteer, availability_status: "offline" },
        ADJACENCY
      ).eligible
    ).toBe(false);
  });

  it("ranks adjacent zone + exact category deterministically above zone-only match", () => {
    const requests: MatchRequestInput[] = [
      {
        id: "zone-only",
        category: "education",
        zone_id: "zone_01",
        urgency: "medium",
        beneficiary_count: 1,
        created_at: "2026-12-10T09:00:00Z",
      },
      {
        id: "cat-and-adj",
        category: "food_support",
        zone_id: "zone_02",
        urgency: "high",
        beneficiary_count: 2,
        created_at: "2026-12-10T10:00:00Z",
      },
    ];
    const ranked = rankRequestsForVolunteer(requests, baseVolunteer, ADJACENCY);
    expect(ranked.map((r) => r.request.id)).toEqual(["cat-and-adj", "zone-only"]);
  });
});
