import type {
  HelpCategory,
  UrgencyLevel,
  VerificationStatus,
} from "@/types/database";

export interface MatchRequestInput {
  id: string;
  category: HelpCategory;
  zone_id: string;
  urgency: UrgencyLevel;
  beneficiary_count: number;
  created_at: string;
}

export interface MatchVolunteerCandidate {
  user_id: string;
  verification_status: VerificationStatus;
  categories: HelpCategory[];
  served_zone_ids: string[];
  availability_status: "available" | "busy" | "offline";
  max_active_tasks: number;
  active_accepted_offers: number;
}

export interface MatchResult {
  eligible: boolean;
  score: number;
  exactZoneMatch: boolean;
  adjacentZoneMatch: boolean;
  exactCategoryMatch: boolean;
  reasonsBn: string[];
  reasonsEn: string[];
}

export type ZoneAdjacencyMap = Record<string, string[]>;

/**
 * Deterministic, rule-based matching scorer (0-100) per MATCHING_ENGINE_DESIGN.md.
 * Enforces an explicit pre-scoring Eligibility Gate: candidate must be verified,
 * online, and have EITHER a category match OR a same/adjacent zone match.
 */
export function calculateVolunteerMatchScore(
  request: MatchRequestInput,
  candidate: MatchVolunteerCandidate,
  zoneAdjacencyMap: ZoneAdjacencyMap
): MatchResult {
  if (
    candidate.verification_status !== "verified" ||
    candidate.availability_status === "offline"
  ) {
    return {
      eligible: false,
      score: 0,
      exactZoneMatch: false,
      adjacentZoneMatch: false,
      exactCategoryMatch: false,
      reasonsBn: [],
      reasonsEn: [],
    };
  }

  const exactCategoryMatch = candidate.categories.includes(request.category);
  const otherMultiMatch =
    !exactCategoryMatch &&
    request.category === "other" &&
    candidate.categories.length >= 2;
  const hasCategoryEligibility = exactCategoryMatch || otherMultiMatch;

  const exactZoneMatch = candidate.served_zone_ids.includes(request.zone_id);
  const adjacentZoneMatch =
    !exactZoneMatch &&
    candidate.served_zone_ids.some((z) =>
      (zoneAdjacencyMap[z] ?? []).includes(request.zone_id)
    );
  const hasZoneEligibility = exactZoneMatch || adjacentZoneMatch;

  // Mandatory Eligibility Gate
  if (!hasCategoryEligibility && !hasZoneEligibility) {
    return {
      eligible: false,
      score: 0,
      exactZoneMatch: false,
      adjacentZoneMatch: false,
      exactCategoryMatch: false,
      reasonsBn: [],
      reasonsEn: [],
    };
  }

  const reasonsBn: string[] = [];
  const reasonsEn: string[] = [];
  let score = 0;

  // 1. Category Match (Max 35)
  if (exactCategoryMatch) {
    score += 35;
    reasonsBn.push("নির্দিষ্ট বিভাগে মিল");
    reasonsEn.push("Exact category match");
  } else if (otherMultiMatch) {
    score += 15;
    reasonsBn.push("বহুবিধ সহায়তা সক্ষম");
    reasonsEn.push("Multi-category responder");
  }

  // 2. Operational Zone Proximity (Max 30)
  if (exactZoneMatch) {
    score += 30;
    reasonsBn.push("একই কর্মাঞ্চল");
    reasonsEn.push("Same operational zone");
  } else if (adjacentZoneMatch) {
    score += 18;
    reasonsBn.push("নিকটবর্তী কর্মাঞ্চল");
    reasonsEn.push("Nearby operational zone");
  } else {
    score += 5;
    reasonsBn.push("ঢাকা জুড়ে সহায়তা");
    reasonsEn.push("Citywide reach");
  }

  // 3. Urgency Alignment (Max 15)
  if (request.urgency === "critical" && candidate.availability_status === "available") {
    score += 15;
    reasonsBn.push("অতি জরুরি অগ্রাধিকার");
    reasonsEn.push("Critical urgency ready");
  } else if (request.urgency === "high" && candidate.availability_status === "available") {
    score += 12;
    reasonsBn.push("উচ্চ জরুরি অগ্রাধিকার");
    reasonsEn.push("High urgency ready");
  } else if (request.urgency === "medium") {
    score += 8;
  } else {
    score += 5;
  }

  // 4. Capacity & Workload Balance (Max 15)
  if (candidate.active_accepted_offers === 0) {
    score += 15;
    reasonsBn.push("পূর্ণ সক্ষমতা উপলব্ধ");
    reasonsEn.push("Full capacity available");
  } else if (candidate.active_accepted_offers < candidate.max_active_tasks) {
    score += 10;
  }

  // 5. Verified Bonus (Max 5)
  score += 5;

  const eligible = score >= 35;

  return {
    eligible,
    score,
    exactZoneMatch,
    adjacentZoneMatch,
    exactCategoryMatch,
    reasonsBn,
    reasonsEn,
  };
}

export function rankRequestsForVolunteer<T extends MatchRequestInput>(
  requests: T[],
  candidate: MatchVolunteerCandidate,
  zoneAdjacencyMap: ZoneAdjacencyMap
): Array<{ request: T; match: MatchResult }> {
  return requests
    .map((request) => ({
      request,
      match: calculateVolunteerMatchScore(request, candidate, zoneAdjacencyMap),
    }))
    .filter((item) => item.match.eligible)
    .sort((a, b) => {
      if (b.match.score !== a.match.score) {
        return b.match.score - a.match.score;
      }
      if (a.match.exactZoneMatch !== b.match.exactZoneMatch) {
        return a.match.exactZoneMatch ? -1 : 1;
      }
      if (a.match.exactCategoryMatch !== b.match.exactCategoryMatch) {
        return a.match.exactCategoryMatch ? -1 : 1;
      }
      return (
        new Date(a.request.created_at).getTime() -
        new Date(b.request.created_at).getTime()
      );
    });
}
