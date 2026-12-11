# APONYA (আপন্যা) — Community Support & Public Aid Coordination Platform

> **TechArenaX Vibe Coding Challenge — Theme 02: Connect Communities**  
> **Category:** Community Support & Collaboration  
> **Primary Language:** Bengali (`bn`) | **Secondary Language:** English (`en`)  
> **Runtime Policy:** 100% Free-Tier & Open-Source Dependencies Only (Zero Paid APIs, Maps, AI, or Email Services)

---

## 1. Overview & Core Features

**APONYA** connects **Citizens / Help Seekers**, **Volunteers**, **Organizations** (Government, NGO, Community), and **Platform Admins** across **Dhaka's 8 Aponya Operational Zones** (explicitly operational zones, not official DNCC/DSCC boundaries).

### Four Separate Account Roles & Dashboards
1. **Citizen / Help Seeker (`/dashboard/citizen`)**
   - Submit Individual Help Requests (always enters `pending_review` for Admin moderation).
   - Track request lifecycle (`pending_review → approved → matched → in_progress → fulfilled`).
   - Review incoming Support Offers, accept/decline/cancel via atomic RPCs, and confirm fulfillment.
   - Privacy-first contact reveal: Volunteer contact details unlock only on acceptance and revoke upon completion/cancellation.
2. **Volunteer (`/dashboard/volunteer`)**
   - Manual Admin verification required before dashboard access (`/pending-verification` gate).
   - Discover eligible approved requests ranked by APONYA's **deterministic rule-based matching engine** (zero AI APIs).
   - Submit, withdraw, start delivery (`start_offer_delivery`), and track completed assistance history.
3. **Organization (`/dashboard/organization`)**
   - Supports **Government**, **NGO**, and **Community** organizations (manual Admin verification required).
   - Report Community Need Reports (`pending_review` moderation) and pledge support (`community_need_pledges`).
   - Create and manage Organization Aid Programs with **atomic database capacity locking** (`review_program_application`, `cancel_program_application`).
4. **Admin (`/dashboard/admin`)**
   - Moderate Help Requests and Community Need Reports before public publication.
   - Manually verify/reject/suspend Volunteer and Organization accounts.
   - Monitor Aid Programs, Applications, Users, Read-Only Audit Logs, and Dhaka's 8 operational zones.

---

## 2. Technology Stack (100% Free-Tier)

- **Framework:** Next.js 16.5.1 (App Router, TypeScript, Server Actions, Turbopack)
- **Runtime:** Node.js `>= 20.9.0` (verified on `v24.22.3`)
- **Styling & Icons:** Tailwind CSS v4 + `@phosphor-icons/react`
- **Typography:** `Hind Siliguri`, `Noto Sans Bengali`, `Work Sans` (`next/font/google`)
- **Database, Auth & RLS:** Supabase Free Tier (PostgreSQL + Auth + Row-Level Security)
- **Validation & Testing:** Zod + Vitest + Playwright Core (headless Chrome)

---

## 3. Environment & Supabase Setup

### 3.1 Clone & Install
```bash
npm install
```

### 3.2 Configure `.env.local`
Copy `.env.example` to `.env.local` and fill in your Supabase project credentials locally (**never commit `.env.local`**):
```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-secret-key-for-local-tests-only>
```
> `SUPABASE_SERVICE_ROLE_KEY` is used **only** in local test suites (`tests/*.test.ts`) and is never imported in `src/`.

### 3.3 Apply SQL Migrations (In Order)
Run the four versioned migrations in your Supabase Dashboard **SQL Editor**:
1. `supabase/migrations/0001_initial_schema.sql` — Enums, 13 tables, constraints, indexes, 8 Dhaka zones seed
2. `supabase/migrations/0002_rls_and_rpcs.sql` — Hardened `SECURITY DEFINER SET search_path = ''` helpers, RLS policies, 8 atomic RPCs
3. `supabase/migrations/0003_schema_grants.sql` — Least-privilege schema/table grants
4. `supabase/migrations/0004_anon_helper_execute.sql` — Read-only `anon` execute on `current_user_role()`

---

## 4. Demo Account Setup (No Hardcoded Secrets)

1. **Citizen, Volunteer & Organization Accounts:** Register through `/register` (or create test users in Supabase Auth → Users).
2. **Promoting an Admin Account:** Admin accounts cannot be self-registered. Create a user via Supabase Dashboard (**Authentication → Users**), then run in SQL Editor:
   ```sql
   INSERT INTO public.profiles (id, role, display_name, masked_name, verification_status, primary_zone_id)
   VALUES ('<user-uuid>', 'admin', 'Platform Admin', 'Admin.', 'active', 'zone_01')
   ON CONFLICT (id) DO UPDATE SET role = 'admin', verification_status = 'active';
   ```
3. **Demo Tip:** For smooth live hackathon testing without hitting Supabase Free Tier's default SMTP rate limit (~2–4 emails/hour), disable **Confirm email** under **Authentication → Providers → Email** in Supabase Dashboard.

---

## 5. Scripts & Verification

```bash
npm run dev       # Start local dev server
npx tsc --noEmit  # TypeScript check
npm run lint      # ESLint check
npm run build     # Production Next.js build
npm test          # Run Vitest unit + live Supabase RLS/concurrency tests
```

---

## 6. Project Architecture

```text
src/
├── app/
│   ├── page.tsx                    # Editorial public landing page (11 sections)
│   ├── explore/                    # Public Coordination Directory
│   ├── zones/                      # Dhaka 8 Operational Zones explorer
│   ├── login/, register/, auth/    # Authentication & callback flows
│   ├── pending-verification/       # Gate for unverified Volunteers/Organizations
│   ├── actions/                    # Server Actions (auth, citizen, volunteer, organization, admin)
│   └── dashboard/
│       ├── citizen/                # Citizen Dashboard (6 routes)
│       ├── volunteer/              # Volunteer Dashboard (6 routes)
│       ├── organization/           # Organization Dashboard (9 routes)
│       └── admin/                  # Admin Dashboard (10 routes)
├── components/                     # Shared UI primitives & role shells
├── lib/
│   ├── matching/engine.ts          # Deterministic 100-pt rule-based matcher
│   ├── validators/                 # Zod schemas
│   ├── data/                       # Server-side Supabase data loaders
│   └── supabase/                   # SSR, public, and middleware clients
└── supabase/migrations/            # Ordered SQL migrations (0001–0004)
```

---

## 7. Known Limitations

- **Supabase Default SMTP Rate Limit:** If email confirmation is left enabled on Supabase Free Tier, repeated signups trigger `email rate limit exceeded`. Disabling email confirmation or using a custom SMTP resolves this.
- **Scope Exclusions (Intentional):** No payment gateways, no internal real-time chat, no paid map tiles, and no paid AI/LLM APIs.

---

## 8. Hackathon Demonstration Plan (5-Minute Walkthrough)

1. **Public Landing & Dhaka 8 Zones (`/` & `/zones`):** Show Bengali-first editorial UI, `EN / বাংলা` toggle, 6 help categories, interactive 8-zone SVG map with DNCC/DSCC disclaimer, and live database stats.
2. **Citizen Request Submission (`/register` → `/dashboard/citizen`):** Citizen submits a Food Support request → enters `pending_review` (private contact remains hidden).
3. **Admin Moderation & Verification (`/dashboard/admin`):** Admin approves the Help Request, verifies a pending Volunteer & Organization, and shows the immutable Audit Log.
4. **Deterministic Matching & Offer Acceptance (`/dashboard/volunteer` → `/dashboard/citizen`):** Volunteer sees the eligible request with explainable match score/reasons, submits an offer → Citizen accepts → contact details unlock for both.
5. **Delivery, Fulfillment & Contact Revocation:** Volunteer clicks *Start Delivery* → Citizen confirms *Fulfilled* → contact details automatically revoke at the PostgreSQL RLS layer.
6. **Organization Aid Program & Capacity Lock (`/dashboard/organization`):** Organization creates an Aid Program with capacity limits and approves an application atomically.
