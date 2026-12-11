# MATCHING_ENGINE_DESIGN.md — APONYA

> **Constraint:** 100% Deterministic, Rule-Based Engine. **Zero** paid AI APIs, LLMs, or external runtime dependencies.  
> **Execution:** Pure TypeScript module (`src/lib/matching/engine.ts`) invoked on Server Actions / Server Components using PostgreSQL-fetched candidates.

---

## 1. Objectives

1. **Speed & Accuracy:** Connect `approved` Individual Help Requests (excluding `matched`, `in_progress`, `fulfilled`, `closed`, `pending_review`, and `rejected`) with the most suitable **Verified Volunteers** and **Verified Organization Aid Programs**. If an accepted offer is later cancelled, the request returns to `approved` and automatically re-enters matching.
2. **Explainability:** Every match score (0–100) includes human-readable reason tags in both Bengali and English so users understand *why* a match is recommended.
3. **Fairness & Capacity Awareness:** Avoid overloading a single volunteer by factoring in active task load and program remaining capacity.

---

## 2. Matching Flow & Explicit Eligibility Gate

Before scoring, every candidate must pass an **explicit eligibility filter** (in addition to `verification_status = 'verified'` and `availability != 'offline'`):
- **Mandatory Eligibility Gate:** Candidate must have **either** an appropriate **Category Match** (`categories` contains `request.category`, or `request.category == 'other'` with >=2 categories) **OR** a **Zone Match / Adjacency** (`request.zone_id` is in `served_zone_ids` / `target_zone_ids`, or is in `adjacent_zone_ids` of a served zone).
- Candidates with neither a Category Match nor a Same/Adjacent Zone Match are **excluded** before scoring, ensuring no irrelevant candidate can qualify on urgency/capacity/verification points alone.

```mermaid
flowchart TD
    R[Approved Help Request\ncategory, zone_id, urgency] --> F[Filter Verified & Online Responders]
    F --> G{Eligibility Gate:\nCategory Match OR\nSame/Adjacent Zone?}
    G -->|No| X[Exclude Candidate]
    G -->|Yes| S1[Score Category Match\nMax 35 pts]
    G -->|Yes| S2[Score Zone Proximity\nMax 30 pts]
    G -->|Yes| S3[Score Urgency Alignment\nMax 15 pts]
    G -->|Yes| S4[Score Capacity / Load\nMax 15 pts]
    G -->|Yes| S5[Score Account Readiness\nMax 5 pts]
    S1 & S2 & S3 & S4 & S5 --> SUM[Total Score 0..100\n+ Bilingual Match Reasons]
    SUM --> SORT[Sort Descending & Filter >= 35 pts]
    SORT --> OUT[Display Top Matches in Responder & Citizen Views]
```

---

## 3. Deterministic Scoring Rules (100-Point Scale)

### 3.1 Category Match (Max 35 Points)
| Condition | Points | Reason Tag (EN / BN) |
| :--- | :---: | :--- |
| Responder's `categories` contains `request.category` | **35** | Exact category match / নির্দিষ্ট বিভাগে মিল |
| `request.category == 'other'` and responder has >=2 categories | **15** | Multi-category responder / বহুবিধ সহায়তা সক্ষম |
| No category match | **0** | General support / সাধারণ সহায়তা |

### 3.2 Operational Zone Proximity (Max 30 Points)
Uses the `zones.adjacent_zone_ids` adjacency graph across Dhaka's 8 Aponya operational zones.

| Condition | Points | Reason Tag (EN / BN) |
| :--- | :---: | :--- |
| `request.zone_id` is in responder's `served_zone_ids` (or `target_zone_ids`) | **30** | Same operational zone / একই কর্মাঞ্চল |
| `request.zone_id` is adjacent to any zone in responder's `served_zone_ids` | **18** | Nearby operational zone / নিকটবর্তী কর্মাঞ্চল |
| Different non-adjacent Dhaka zone | **5** | Citywide reach / ঢাকা জুড়ে সহায়তা |

### 3.3 Urgency Alignment (Max 15 Points)
| Request Urgency | Responder Readiness | Points |
| :--- | :--- | :---: |
| `critical` | `availability_status == 'available'` (or active Aid Program) | **15** |
| `high` | `availability_status == 'available'` (or active Aid Program) | **12** |
| `medium` | Any non-offline responder | **8** |
| `low` | Any non-offline responder | **5** |

### 3.4 Capacity & Workload Balance (Max 15 Points)
- **For Volunteers:**
  - `active_accepted_offers == 0`: **15 pts**
  - `active_accepted_offers < max_active_tasks`: **10 pts**
  - `active_accepted_offers >= max_active_tasks`: **0 pts** (deprioritized)
- **For Organization Aid Programs:**
  - Remaining slots `(capacity_total - capacity_used) >= request.beneficiary_count`: **15 pts**
  - Remaining slots > 0 (partial capacity): **8 pts**
  - Remaining slots == 0: **0 pts** (excluded from active program recommendations)

### 3.5 Verified & Profile Completeness Bonus (Max 5 Points)
| Condition | Points |
| :--- | :---: |
| `verification_status == 'verified'` | **5** (Baseline gate; unverified accounts are excluded) |

---

## 4. Minimum Threshold & Tie-Breaking

- **Minimum Recommendation Threshold:** `score >= 35` (ensures at least a Zone or Category match).
- **Deterministic Tie-Breaking Order:**
  1. Higher `total_score`
  2. Exact `zone_id` match before adjacent zone
  3. Exact `category` match
  4. Fewer currently active tasks (for Volunteers) or higher remaining capacity (for Programs)
  5. Earlier `created_at` (FIFO fairness)

---

## 5. Two-Way Surfacing

1. **For Verified Volunteers (`/dashboard/volunteer`):**
   - "আপনার জন্য প্রস্তাবিত অনুরোধ" (*Recommended Requests for You*) — ranks approved Help Requests against the volunteer's `categories`, `served_zone_ids`, and `max_active_tasks`.
2. **For Citizens (`/dashboard/citizen/requests/[id]`):**
   - "প্রস্তাবিত সংস্থার সহায়তা কর্মসূচি" (*Matching Organization Aid Programs*) — shows active Aid Programs from verified organizations that match the citizen's request category and zone, allowing direct application alongside waiting for individual volunteer offers.

---

## 6. Unit Testability

Because `calculateMatchScore(request, candidate, zoneAdjacencyMap)` is a **pure function** with zero side effects or network calls, it can be 100% unit-tested with Vitest across edge cases:
- Eligibility gate rejection (neither category match nor same/adjacent zone → excluded)
- Eligibility gate pass via category-only match (distant zone) or adjacent-zone-only match
- Exact match (100 pts) with bilingual reason tags
- Adjacent zone + category match (70–83 pts)
- At-capacity volunteer deprioritization
- Unverified account exclusion
- Tie-breaking determinism
