# DATABASE_DESIGN.md — APONYA

> **Database Engine:** PostgreSQL 15+ (Supabase Free Tier)  
> **Security Model:** Strict Row-Level Security (RLS) + Separated Private Contact Table (`profile_contacts`) to prevent accidental PII leakage.

---

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ZONES ||--o{ PROFILES : "primary_zone"
    ZONES ||--o{ HELP_REQUESTS : "located_in"
    ZONES ||--o{ COMMUNITY_NEEDS : "located_in"
    ZONES ||--o{ AID_PROGRAMS : "serves"

    PROFILES ||--|| PROFILE_CONTACTS : "has_private_contact"
    PROFILES ||--o| VOLUNTEER_PROFILES : "extends_if_volunteer"
    PROFILES ||--o| ORGANIZATION_PROFILES : "extends_if_org"
    PROFILES ||--o{ HELP_REQUESTS : "creates"
    PROFILES ||--o{ COMMUNITY_NEEDS : "reports"
    PROFILES ||--o{ SUPPORT_OFFERS : "submits"
    PROFILES ||--o{ AID_PROGRAMS : "publishes"
    PROFILES ||--o{ PROGRAM_APPLICATIONS : "applies"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
    PROFILES ||--o{ AUDIT_LOGS : "performs"

    HELP_REQUESTS ||--o{ SUPPORT_OFFERS : "receives"
    COMMUNITY_NEEDS ||--o{ COMMUNITY_NEED_PLEDGES : "adopted_via"
    AID_PROGRAMS ||--o{ PROGRAM_APPLICATIONS : "receives"
```

---

## 2. Core Enums

```sql
CREATE TYPE user_role AS ENUM ('citizen', 'volunteer', 'organization', 'admin');
CREATE TYPE org_type AS ENUM ('government', 'ngo', 'community');
CREATE TYPE verification_status AS ENUM ('active', 'pending', 'under_review', 'verified', 'rejected', 'suspended');
CREATE TYPE help_category AS ENUM (
  'food_support',
  'education',
  'clothing',
  'medical_assistance',
  'emergency_essentials',
  'other'
);
CREATE TYPE urgency_level AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE request_status AS ENUM (
  'pending_review',
  'approved',
  'rejected',
  'matched',
  'in_progress',
  'fulfilled',
  'closed'
);
CREATE TYPE offer_status AS ENUM (
  'pending',
  'accepted',
  'in_progress',
  'declined',
  'withdrawn',
  'cancelled',
  'completed'
);
CREATE TYPE community_need_status AS ENUM ('pending_review', 'published', 'rejected', 'addressed', 'archived');
CREATE TYPE program_status AS ENUM ('active', 'paused', 'completed', 'suspended');
CREATE TYPE application_status AS ENUM ('pending', 'approved', 'waitlisted', 'declined', 'cancelled', 'completed');
```

---

## 3. Table Definitions

### 3.1 `zones` (8 Dhaka Aponya Operational Zones)
All 8 zones are seeded and enabled (`is_enabled = true`) on initial migration.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `text` | PK | e.g., `zone_01` .. `zone_08` |
| `name_en` | `text` | NOT NULL | English operational zone name |
| `name_bn` | `text` | NOT NULL | Bengali operational zone name |
| `coverage_en` | `text` | NOT NULL | Areas covered (operational reference) |
| `coverage_bn` | `text` | NOT NULL | Bengali coverage summary |
| `adjacent_zone_ids` | `text[]` | NOT NULL DEFAULT `{}` | Used by deterministic matching for nearby-zone scoring |
| `is_enabled` | `boolean` | NOT NULL DEFAULT `true` | All 8 enabled initially |
| `display_order` | `int` | NOT NULL | 1..8 |

### 3.2 `profiles` (Public-Safe User Identity)
Contains **no** phone numbers or street addresses.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK, FK → `auth.users(id)` | Matches Supabase Auth UID |
| `role` | `user_role` | NOT NULL DEFAULT `'citizen'` | Account type |
| `display_name` | `text` | NOT NULL | Full name or org name |
| `masked_name` | `text` | NOT NULL | Auto-derived (e.g., `"Rahim A."`) for public cards |
| `verification_status` | `verification_status` | NOT NULL | `'active'` for citizen/admin; `'pending'` for volunteer/org |
| `verification_note` | `text` | NULL | Admin note on rejection/approval |
| `primary_zone_id` | `text` | FK → `zones(id)` | User's home/base operational zone |
| `preferred_lang` | `text` | NOT NULL DEFAULT `'bn'` | `'bn'` or `'en'` |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |
| `updated_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.3 `profile_contacts` (Strictly Isolated PII)
Separated from `profiles` so PostgreSQL RLS can enforce zero-leakage until offer acceptance.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | PK, FK → `profiles(id)` ON DELETE CASCADE | |
| `phone` | `text` | NOT NULL | Bangladesh phone number (`+8801...`) |
| `alternate_phone` | `text` | NULL | Optional secondary contact |
| `address_note` | `text` | NULL | Exact street/landmark note (revealed only on match) |
| `updated_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.4 `volunteer_profiles`

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | PK, FK → `profiles(id)` ON DELETE CASCADE | |
| `categories` | `help_category[]` | NOT NULL DEFAULT `{}` | Skills / aid areas |
| `served_zone_ids` | `text[]` | NOT NULL DEFAULT `{}` | Operational zones covered |
| `availability_status` | `text` | NOT NULL DEFAULT `'available'` | `'available'`, `'busy'`, `'offline'` |
| `max_active_tasks` | `int` | NOT NULL DEFAULT `3` | Capacity limit for matching |
| `nid_or_ref_note` | `text` | NULL | Reference info for Admin manual verification |
| `bio` | `text` | NULL | Short volunteer intro |

### 3.5 `organization_profiles`

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | PK, FK → `profiles(id)` ON DELETE CASCADE | |
| `org_type` | `org_type` | NOT NULL | `'government'`, `'ngo'`, `'community'` |
| `org_name_bn` | `text` | NULL | Bengali organization name |
| `registration_no` | `text` | NULL | NGOAB / Social Welfare / Govt ref for Admin verification |
| `categories` | `help_category[]` | NOT NULL DEFAULT `{}` | Primary aid sectors |
| `served_zone_ids` | `text[]` | NOT NULL DEFAULT `{}` | Operational zones covered |
| `description` | `text` | NULL | Mission & capabilities |

### 3.6 `help_requests` (Concept 1: Individual Help Request)

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `requester_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Citizen owner |
| `title` | `text` | NOT NULL | Concise need title |
| `description` | `text` | NOT NULL | Detailed need description (no PII) |
| `category` | `help_category` | NOT NULL | One of 6 categories |
| `zone_id` | `text` | NOT NULL, FK → `zones(id)` | One of 8 Dhaka zones |
| `urgency` | `urgency_level` | NOT NULL DEFAULT `'medium'` | `'low'`, `'medium'`, `'high'`, `'critical'` |
| `beneficiary_count` | `int` | NOT NULL DEFAULT `1` | Household/people impacted |
| `status` | `request_status` | NOT NULL DEFAULT `'pending_review'` | Must be `'approved'` before public view |
| `moderation_note` | `text` | NULL | Admin approval/rejection note |
| `reviewed_by` | `uuid` | NULL, FK → `profiles(id)` | Admin ID |
| `reviewed_at` | `timestamptz` | NULL | |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |
| `updated_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.7 `support_offers`

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `request_id` | `uuid` | NOT NULL, FK → `help_requests(id)` ON DELETE CASCADE | |
| `responder_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Verified Volunteer or Org |
| `message` | `text` | NOT NULL | How they can help & proposed timing |
| `match_score` | `int` | NULL | Snapshot of deterministic score (0–100) |
| `status` | `offer_status` | NOT NULL DEFAULT `'pending'` | `'accepted'` unlocks contact reveal |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |
| `responded_at` | `timestamptz` | NULL | When Citizen accepted/declined |

### 3.8 `community_needs` (Concept 2: Community Need Report)

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `reporter_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Citizen or Verified Responder |
| `title` | `text` | NOT NULL | |
| `description` | `text` | NOT NULL | |
| `category` | `help_category` | NOT NULL | |
| `zone_id` | `text` | NOT NULL, FK → `zones(id)` | |
| `locality_landmark` | `text` | NOT NULL | Public neighborhood/road landmark |
| `affected_households` | `int` | NULL | Estimated scale |
| `urgency` | `urgency_level` | NOT NULL DEFAULT `'medium'` | |
| `status` | `community_need_status` | NOT NULL DEFAULT `'pending_review'` | Admin moderated before `'published'` |
| `moderation_note` | `text` | NULL | |
| `reviewed_by` | `uuid` | NULL, FK → `profiles(id)` | |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.9 `community_need_pledges`

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `need_id` | `uuid` | NOT NULL, FK → `community_needs(id)` ON DELETE CASCADE | |
| `responder_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Verified Volunteer or Org |
| `aid_program_id` | `uuid` | NULL, FK → `aid_programs(id)` | Optional linked Aid Program |
| `pledge_note` | `text` | NOT NULL | |
| `status` | `text` | NOT NULL DEFAULT `'pledged'` | `'pledged'`, `'in_progress'`, `'completed'` |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.10 `aid_programs` (Concept 3: Organization Aid Program)

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `organization_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Must be Verified Organization |
| `title` | `text` | NOT NULL | |
| `description` | `text` | NOT NULL | Eligibility, items/services provided |
| `category` | `help_category` | NOT NULL | |
| `target_zone_ids` | `text[]` | NOT NULL | 1 or more of 8 Dhaka zones |
| `capacity_total` | `int` | NOT NULL CHECK (`capacity_total > 0`) | Max beneficiaries/slots |
| `capacity_used` | `int` | NOT NULL DEFAULT `0` CHECK (`capacity_used >= 0 AND capacity_used <= capacity_total`) | Approved enrollments (atomically updated) |
| `schedule_text` | `text` | NOT NULL | e.g., "Every Friday, 10 AM – 2 PM" |
| `status` | `program_status` | NOT NULL DEFAULT `'active'` | |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |

### 3.11 `program_applications`

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK DEFAULT `gen_random_uuid()` | |
| `program_id` | `uuid` | NOT NULL, FK → `aid_programs(id)` ON DELETE CASCADE | |
| `applicant_id` | `uuid` | NOT NULL, FK → `profiles(id)` | Citizen |
| `requested_beneficiaries` | `int` | NOT NULL DEFAULT `1` CHECK (`requested_beneficiaries > 0`) | Slots requested for household/beneficiaries |
| `note` | `text` | NULL | |
| `status` | `application_status` | NOT NULL DEFAULT `'pending'` | |
| `created_at` | `timestamptz` | NOT NULL DEFAULT `now()` | |
| **Table Constraint** | | `UNIQUE (program_id, applicant_id)` | Prevents duplicate applications per program |

### 3.12 `notifications` & `audit_logs`

- `notifications`: `id`, `user_id` (FK), `title_bn`, `title_en`, `body_bn`, `body_en`, `link_url`, `is_read` (`boolean`), `created_at`.
- `audit_logs`: `id`, `actor_id` (FK), `action` (e.g., `'approve_request'`, `'verify_org'`), `target_type`, `target_id`, `metadata` (`jsonb`), `created_at`.

---

## 4. Key Indexes & Concurrency Constraints

```sql
-- Prevent concurrent acceptance of multiple offers for the same Help Request
CREATE UNIQUE INDEX uniq_one_active_offer_per_request
  ON support_offers (request_id)
  WHERE status IN ('accepted', 'in_progress', 'completed');

CREATE INDEX idx_help_requests_public ON help_requests (status, zone_id, category, urgency, created_at DESC);
CREATE INDEX idx_community_needs_public ON community_needs (status, zone_id, category, created_at DESC);
CREATE INDEX idx_aid_programs_active ON aid_programs (status, category) WHERE status = 'active';
CREATE INDEX idx_support_offers_request ON support_offers (request_id, status);
CREATE INDEX idx_notifications_user_unread ON notifications (user_id, is_read, created_at DESC);
```

---

## 5. Atomic Transactional RPCs (PostgreSQL)

All status transitions on `support_offers` and `program_applications` execute exclusively via `SECURITY DEFINER` RPCs (`SET search_path = ''`, all references schema-qualified, `EXECUTE` revoked from `PUBLIC` and granted only to `authenticated`):

1. **`accept_support_offer(p_offer_id uuid)`**
   - Locks the parent `public.help_requests` row with `SELECT ... FOR UPDATE`.
   - Verifies caller is `help_requests.requester_id`, `help_requests.status = 'approved'`, and `support_offers.status = 'pending'`.
   - Sets `support_offers.status = 'accepted'`, `help_requests.status = 'matched'`, and declines competing `pending` offers. Enforced by `uniq_one_active_offer_per_request`.
2. **`decline_support_offer(p_offer_id uuid)`**
   - Verifies caller is `help_requests.requester_id` and `support_offers.status = 'pending'`.
   - Atomically sets `support_offers.status = 'declined'`, `responded_at = now()`.
3. **`withdraw_support_offer(p_offer_id uuid)`**
   - Verifies caller is `support_offers.responder_id` and `support_offers.status = 'pending'`.
   - Atomically sets `support_offers.status = 'withdrawn'`.
4. **`start_offer_delivery(p_offer_id uuid)`**
   - Verifies caller is `support_offers.responder_id` and `support_offers.status = 'accepted'`.
   - Atomically sets `support_offers.status = 'in_progress'` and `help_requests.status = 'in_progress'`.
5. **`mark_request_fulfilled(p_request_id uuid)`**
   - Verifies caller is `help_requests.requester_id` (or `admin`) and `help_requests.status = 'in_progress'`.
   - Atomically sets `help_requests.status = 'fulfilled'` and the active `support_offers.status = 'completed'` (which immediately revokes direct `profile_contacts` access via RLS).
6. **`cancel_accepted_offer(p_offer_id uuid)`**
   - Verifies caller is either `support_offers.responder_id` or `help_requests.requester_id`, and `support_offers.status IN ('accepted', 'in_progress')`.
   - Atomically sets `support_offers.status = 'cancelled'` and restores `help_requests.status = 'approved'` (re-masking contacts via RLS and re-entering matching).
7. **`review_program_application(p_application_id uuid, p_decision public.application_status)`**
   - Locks `public.aid_programs` row with `SELECT ... FOR UPDATE`.
   - Verifies `program_applications.status = 'pending'` (prevents repeated approval from incrementing capacity again).
   - On `'approved'`, verifies `capacity_used + requested_beneficiaries <= capacity_total` before incrementing `capacity_used = capacity_used + requested_beneficiaries`.
8. **`cancel_program_application(p_application_id uuid)`**
   - Locks `public.aid_programs` row with `SELECT ... FOR UPDATE`.
   - Verifies caller is `applicant_id = auth.uid()` or owning `organization_id = auth.uid()`, and `status IN ('pending', 'approved')`.
   - Sets `status = 'cancelled'`; if previously `'approved'`, atomically releases capacity: `capacity_used = GREATEST(0, capacity_used - requested_beneficiaries)`.
