# SECURITY_AND_PRIVACY.md — APONYA

> **Core Security Mandate:** Contact details must remain private until the requester accepts a support offer. Every Help Request and Community Need Report must be Admin-approved before public publication. Volunteer and Organization accounts require manual Admin verification.

---

## 1. Privacy-by-Design Architecture

### 1.1 Isolated Contact Table (`profile_contacts`)
- Personal phone numbers (`phone`, `alternate_phone`) and exact address notes (`address_note`) are stored **exclusively** in `profile_contacts`, never in `profiles` or `help_requests`.
- Public request cards only display `profiles.masked_name` (e.g., `"Rahim A."`) and `zone_id` (one of 8 broad operational zones).
- **Anti-PII Input Guidance:** Request submission forms warn Citizens not to type phone numbers or house numbers into the public `title` or `description` fields; Admin moderators also verify this before approving.

---

## 2. Supabase PostgreSQL Row-Level Security (RLS) Recommendations

RLS is **enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)** on every table in `public`.

### 2.1 Helper SQL Functions (Security Definer with `SET search_path = ''`)
Every `SECURITY DEFINER` function MUST set `SET search_path = ''`, fully qualify every table, function, and type reference (`public.*`, `auth.uid()`), revoke `EXECUTE` from `PUBLIC`, and grant `EXECUTE` only to intended roles (`authenticated`).

```sql
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_verified_responder()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('volunteer', 'organization')
      AND verification_status = 'verified'
  );
$$;

REVOKE ALL ON FUNCTION public.is_verified_responder() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_verified_responder() TO authenticated;
```

All transactional RPCs (`public.accept_support_offer`, `public.decline_support_offer`, `public.withdraw_support_offer`, `public.start_offer_delivery`, `public.mark_request_fulfilled`, `public.cancel_accepted_offer`, `public.review_program_application`, `public.cancel_program_application`) also use `SECURITY DEFINER SET search_path = ''`, fully qualified schema names, `REVOKE ALL ON FUNCTION ... FROM PUBLIC`, `GRANT EXECUTE ... TO authenticated`, and explicit `auth.uid()`, ownership, and role checks inside the function body.

### 2.2 Critical RLS Policies

#### A. `profile_contacts` (Contact Reveal Gate)
A user can read `profile_contacts` **only** if:
1. It is their own record (`user_id = auth.uid()`), **OR**
2. They are an `admin` (`current_user_role() = 'admin'`), **OR**
3. There exists an **`accepted`** or **`in_progress`** `support_offers` row linking `auth.uid()` and `profile_contacts.user_id` via `help_requests`. Once an offer is **`cancelled`** or **`completed`** (when the request is marked `fulfilled`), direct contact access is **immediately revoked** (no post-completion PII retention):
```sql
CREATE POLICY "Read contacts only on self, admin, or active match"
ON public.profile_contacts FOR SELECT
USING (
  user_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.support_offers so
    JOIN public.help_requests hr ON hr.id = so.request_id
    WHERE so.status IN ('accepted', 'in_progress')
      AND (
        (hr.requester_id = auth.uid() AND so.responder_id = profile_contacts.user_id)
        OR
        (so.responder_id = auth.uid() AND hr.requester_id = profile_contacts.user_id)
      )
  )
);
```

#### B. `help_requests` (Moderation Gate & Transition Guard)
- **SELECT:** Public/authenticated users see rows where `status IN ('approved', 'matched', 'in_progress', 'fulfilled')`, OR `requester_id = auth.uid()`, OR `current_user_role() = 'admin'`.
- **INSERT:** Only `citizen` role, forcing `status = 'pending_review'` and `requester_id = auth.uid()`.
- **UPDATE:** Direct table updates by Citizens are restricted via `WITH CHECK (requester_id = auth.uid() AND status IN ('pending_review', 'closed'))` so Citizens can never self-set `approved`, `rejected`, or bypass `in_progress` → `fulfilled`; `matched`, `in_progress`, `fulfilled`, and `approved` (on cancel) transitions execute exclusively via the `SECURITY DEFINER` transactional RPCs, and moderation (`approved` / `rejected`) is Admin-only.

#### C. `support_offers` (Verification Gate & RPC-Only Mutations)
- **SELECT:** Visible to `responder_id = auth.uid()`, the request's `requester_id`, or `public.current_user_role() = 'admin'`.
- **INSERT:** Only `public.is_verified_responder() = true` AND target `help_requests.status = 'approved'`, forcing `status = 'pending'` and `responder_id = auth.uid()`.
- **UPDATE / DELETE:** **No direct `UPDATE` or `DELETE` policy** is granted to `authenticated` users on `public.support_offers`. Every status transition (`accept_support_offer`, `decline_support_offer`, `withdraw_support_offer`, `start_offer_delivery`, `cancel_accepted_offer`, `mark_request_fulfilled`) executes solely through hardened `SECURITY DEFINER` RPCs.

#### D. `community_needs` & `aid_programs`
- `community_needs` SELECT restricted to `status IN ('published', 'addressed')`, `reporter_id = auth.uid()`, or `admin`.
- `aid_programs` INSERT/UPDATE restricted to `profiles.role = 'organization' AND verification_status = 'verified'`.

---

## 3. Application-Layer Hardening

1. **Privilege Escalation Prevention:** Registration Server Actions never trust client-supplied `role = 'admin'` or `verification_status = 'verified'`. Only `citizen`, `volunteer`, and `organization` can be selected at signup, and `volunteer`/`organization` are forced to `verification_status = 'pending'`.
2. **State Transition Validation:** Server Actions validate legal state transitions (e.g., an offer can only be `accepted` if the parent `help_requests.status = 'approved'`).
3. **Input Validation & Sanitization:** All Server Actions validate payloads with **Zod** schemas; React escapes rendered text by default to prevent XSS.
4. **Audit Trail:** Every Admin approval, rejection, and account verification writes an immutable row to `audit_logs` with `actor_id`, `action`, `target_type`, `target_id`, and `created_at`.
