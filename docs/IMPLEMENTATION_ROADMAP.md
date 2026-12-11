# IMPLEMENTATION_ROADMAP.md — APONYA

> **Strategy:** Prioritize a complete, rock-solid, end-to-end working workflow first, using 100% free-tier and open-source dependencies.

---

## 1. Free-Tier Dependency Stack & Version Check

> **Repository & Version Check:** `/Users/macbookairm2/Documents/Project/Aponya` currently contains only `docs/` (no `package.json` yet). Local runtime verified at **Node.js `v24.22.3`** (minimum required: `Node.js >= 20.9.0`). Phase 1 will initialize the currently supported **Active LTS Next.js release** (pinned in `package.json` upon scaffold, without downgrading).

| Layer | Technology | Cost / Tier | Justification |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js Active LTS (App Router, TypeScript) | Free / Open Source | SSR, Server Actions, route protection, zero extra backend server |
| **Styling** | Tailwind CSS v4 + CSS Variables | Free / Open Source | Rapid responsive styling with custom `#FFF8EC` / `#546B41` tokens |
| **Icons** | `@phosphor-icons/react` | Free / Open Source | Recommended by `ui-ux-pro-max`; consistent SVG iconography |
| **Fonts** | `next/font/google` (`Hind Siliguri`, `Noto Sans Bengali`, `Work Sans`) | Free | Zero-config self-hosted Bengali & English typography |
| **Database & Auth** | Supabase (PostgreSQL + Auth + RLS) | Free Tier | Built-in Auth, PostgreSQL RLS, 500MB DB, 50k MAU |
| **Zone Map** | Custom Interactive SVG (8 Dhaka Zones) | Free / Zero API | Zero tile rate limits, fast load, avoids DNCC/DSCC boundary confusion |
| **Matching Engine** | Pure TypeScript (`src/lib/matching/engine.ts`) | Free / Zero API | Deterministic, explainable, 100% unit-testable |
| **Notifications** | PostgreSQL `notifications` table + UI Bell | Free | Eliminates paid transactional email API dependency |
| **Testing** | Vitest + Playwright + ESLint + `tsc` | Free / Open Source | Unit, integration, E2E, and type safety |
| **Hosting** | Vercel Hobby | Free Tier | Native Next.js deployment |

---

## 2. Phased Implementation Roadmap

### Phase 1: Project Foundation & Database Schema
- Initialize Next.js Active LTS (TypeScript, Tailwind CSS v4, ESLint) on Node.js `>=20.9.0`.
- Configure design tokens (`#FFF8EC`, `#DCCCAC`, `#99AD7A`, `#546B41`), `Hind Siliguri` + `Noto Sans Bengali` fonts, and `bn`/`en` i18n dictionary.
- Write Supabase SQL migrations: enums, all tables, 8 Dhaka operational zones seed data (`is_enabled = true`), and RLS policies (`profile_contacts` isolation, moderation gates, verification gates).
- Create seed script for demo accounts (1 Admin, 2 Citizens, 2 Volunteers, 3 Organizations — Govt/NGO/Community) and sample approved/pending data.

### Phase 2: Authentication & Role-Based Shell
- Build `/login` and `/register` (with 4-role support, Organization subtype selector, Zone selector, and private contact fields).
- Implement Next.js middleware + server-side session helpers (`getCurrentProfile()`).
- Build `Navbar`, `LanguageToggle` (`বাংলা / EN`), `NotificationBell`, and `DashboardShell` with role-specific navigation.

### Phase 3: Core End-to-End Help Request & Moderation Workflow
- **Citizen:** Create Individual Help Request (`/dashboard/citizen/requests/new`), view status.
- **Admin:** Moderation Queue (`/dashboard/admin/moderation`) to Approve/Reject Help Requests and Community Need Reports, plus Verification Queue (`/dashboard/admin/verifications`) for Volunteers & Organizations.
- **Public:** Editorial Landing Page (`/`), Public Directory (`/explore`), and 8-Zone Dhaka Overview (`/zones`) with DNCC/DSCC disclaimer.

### Phase 4: Deterministic Matching, Support Offers & Contact Reveal
- Implement `src/lib/matching/engine.ts` with 100-point deterministic scoring and bilingual reason tags.
- **Volunteer & Org:** View Recommended Matches, submit Support Offers on approved requests.
- **Citizen:** Review incoming Support Offers, Accept/Decline offer → triggers **Contact Reveal Panel** for both parties, and Mark Fulfilled.

### Phase 5: Community Need Reports & Organization Aid Programs
- **Community Need Reports:** Submission, Admin moderation, public listing, and Volunteer/Org pledge/adoption flow.
- **Organization Aid Programs:** Verified Org creation/management (`/dashboard/organization/programs`), capacity tracking, Citizen application & Org review flow.

### Phase 6: Polish, Accessibility, Motion & Verification
- Implement the complete **13-interaction** motion system from [UI_DESIGN_SYSTEM.md](file:///Users/macbookairm2/Documents/Project/Aponya/docs/UI_DESIGN_SYSTEM.md) (button hover, active/pressed state, nav underline, card hover/focus, icon micro-interactions, SVG Dhaka zone hover/selection, filter tabs, modal/drawer transitions, toast notifications, skeleton shimmer, subtle hero ambient motion, staggered scroll reveals, and animated statistics) preferring `transform` and `opacity` (plus small color, border, and shadow transitions, avoiding layout-shifting animation) and global `prefers-reduced-motion: reduce` fallbacks.
- Audit contrast (>=4.5:1), keyboard focus rings, Bengali text line-heights, `44×44px` mobile touch targets, and responsive layouts (375px–1440px).
- Run full test suite and verify end-to-end flows.

---

## 3. Testing & Verification Strategy

| Test Type | Tool | Coverage Scope |
| :--- | :--- | :--- |
| **Unit Tests** | Vitest | • Deterministic matching engine scoring & tie-breakers<br>• Masked name formatting & PII guard helpers<br>• Role/verification permission helper functions<br>• Zod form validation schemas |
| **Static & Type Checks** | `tsc --noEmit`, ESLint | Strict TypeScript types across DB models, Server Actions, and UI props |
| **Security & RLS Verification** | SQL / Integration Checks | • Unauthenticated user cannot query `profile_contacts` or `pending_review` requests<br>• Pending Volunteer/Org cannot insert `support_offers` or `aid_programs`<br>• Citizen cannot read another Citizen's contact before `offer.status = 'accepted'` |
| **End-to-End (E2E) Workflows** | Playwright | 1. Citizen submits Help Request → hidden publicly → Admin approves → appears in `/explore`<br>2. Verified Volunteer submits Offer → Citizen accepts → Contact revealed<br>3. Pending Org blocked from publishing Aid Program → Admin verifies → Org publishes Program |
| **UI / Accessibility Check** | Browser / Manual Audit | 375px mobile layout, keyboard Tab navigation, `prefers-reduced-motion: reduce`, Bengali/English toggle |
