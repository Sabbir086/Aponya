# APONYA (আপন্যা) — Community Support & Public Aid Coordination Platform

> **TechArenaX Vibe Coding Challenge — Theme 02: Connect Communities**  
> **Category:** Community Support & Collaboration  
> **Primary Language:** Bengali (`bn`) | **Secondary Language:** English (`en`)  
> **Runtime Policy:** 100% Free-Tier & Open-Source Dependencies Only (Zero Paid APIs, Maps, AI, or Email Services)

---

## 1. Vision & Problem Statement

During both everyday hardship and local emergencies in Dhaka, people who need help struggle to reach verified responders safely, while volunteers, NGOs, and community groups lack a unified, privacy-respecting coordination channel.

**APONYA (আপন্যা)** connects **Citizens / Help Seekers**, **Volunteers**, **Organizations** (Government, NGO, Community), and **Platform Admins** across **Dhaka's 8 Aponya Operational Zones** (internal operational zones, explicitly distinct from official DNCC/DSCC administrative boundaries).

---

## 2. Core Features & Role Architecture

### Three Distinct Support Concepts
1. **Individual Help Requests (`help_requests`):** Personal support requests submitted by citizens, moderated by Admin before appearing on the public **Help Board (`/explore`)**, and automatically removed once fulfilled.
2. **Community Need Reports (`community_needs`):** Neighborhood-level collective needs (e.g., water tanks, medical camps) visible to verified Organizations for pledges.
3. **Organization Aid Programs (`aid_programs`):** Structured recurring aid programs with **atomic database capacity locking** so approved beneficiaries never exceed total capacity.

### Four Separate Dashboards & Roles
1. **Citizen / Help Seeker (`/dashboard/citizen`):**
   - Submit Help Requests (enters `pending_review` for Admin moderation).
   - Track lifecycle (`pending_review → approved → matched → in_progress → fulfilled`).
   - Review Volunteer Support Offers, accept/decline via atomic RPCs, and confirm fulfillment.
   - **Privacy-First Contact Reveal:** Phone numbers and addresses stay hidden at the PostgreSQL RLS layer until an offer is accepted, and automatically revoke upon completion or cancellation.
2. **Volunteer (`/dashboard/volunteer`):**
   - Manual Admin verification gate (`/pending-verification`) before operational access.
   - Discover eligible approved requests ranked by APONYA's **deterministic 100-point rule-based matching engine** (zero paid AI APIs).
   - Submit/withdraw offers, unlock Citizen contact on acceptance, start delivery, and track completed assistance history.
3. **Organization (`/dashboard/organization`):**
   - Supports **Government**, **NGO**, and **Community** organizations (manual Admin verification required).
   - Report Community Needs, pledge support, publish Aid Programs, and review applications with database-level capacity enforcement.
4. **Admin & Super Admin (`/dashboard/admin`):**
   - **Super Admin (All Zones):** Fixed, immutable all-zone oversight with exclusive authority to approve/assign **1 Zone Admin per Dhaka zone**.
   - **Zone Admins:** Moderate Help Requests & Community Needs, mark fulfilled requests completed (removing them from the public Help Board), manually verify Volunteers & Organizations, and inspect read-only Audit Logs.

### Public Discovery
- **Landing Page (`/`):** Bengali-first editorial landing page with custom community illustration, 6 help categories, live database impact stats, and interactive 8-zone explorer.
- **Help Board (`/explore`):** Filterable directory of active Admin-approved requests, community needs, and aid programs.
- **Dhaka 8 Zones (`/zones`):** Interactive SVG zone map showing each zone's active Help Requests, Community Needs, and NGO/Organization Aid Programs.

---

## 3. Demo Accounts (For Hackathon Judges)

| Role | Email | Password | Dashboard |
|---|---|---|---|
| **Zone Admin (Zone 1)** | `z1@aponya.com` | `12345678` | `/dashboard/admin` |
| **Organization (Asha Foundation)** | `asha@aponya.com` | `12345678` | `/dashboard/organization` |
| **Volunteer (Verified)** | `volunteer1@aponya.com` | `12345678` | `/dashboard/volunteer` |
| **Citizen / Help Seeker** | `001@gmail.com` | `12345678` | `/dashboard/citizen` |

> Log in at `/login` — each account is automatically routed to its role-specific dashboard.

---

## 4. Security, Privacy & Deterministic Matching

- **Zero Client-Side Secret Exposure:** All privileged operations use server-side sessions and PostgreSQL Row-Level Security (RLS) with hardened `SECURITY DEFINER SET search_path = ''` RPCs.
- **Role & Verification Enforcement:** Public self-registration is restricted to Citizen, Volunteer, and Organization; Volunteers and Organizations remain gated at `/pending-verification` until manually verified by an Admin.
- **Contact Privacy Lifecycle:** `profile_contacts` is isolated from `profiles` and gated by RLS so contact details are only readable by the matched pair while a `support_offers` row is `accepted` or `in_progress`.
- **Deterministic Matching Engine:** Evaluates category fit, operational zone proximity (exact or adjacent Dhaka zones), urgency level, and responder availability with transparent bilingual match explanations — no external AI API required.

---

## 5. Technology Stack (100% Free-Tier)

- **Framework:** Next.js 16.5.1 (App Router, React 19, TypeScript, Server Actions, Turbopack)
- **Styling & Icons:** Tailwind CSS v4 + `@phosphor-icons/react`
- **Typography:** `Hind Siliguri`, `Noto Sans Bengali`, `Work Sans` (`next/font/google`)
- **Backend, Auth & RLS:** Supabase Free Tier (PostgreSQL + Auth + Row-Level Security)
- **Validation & Testing:** Zod + Vitest + Playwright Core
- **Deployment Region:** Vercel (`sin1` / Singapore `ap-southeast-1`)

---

## 6. Project Structure

```text
src/
├── app/
│   ├── page.tsx                    # Editorial public landing page (11 sections)
│   ├── explore/                    # সহায়তা বোর্ড (Help Board — active approved aid)
│   ├── zones/                      # Dhaka 8 Operational Zones explorer (requests, needs & NGO programs)
│   ├── login/, register/, auth/    # Two-column auth UI with role dropdown, password toggle & callback
│   ├── pending-verification/       # Verification gate for pending Volunteers & Organizations
│   ├── actions/                    # Server Actions (auth, citizen, volunteer, organization, admin)
│   └── dashboard/
│       ├── citizen/                # Citizen Dashboard (6 routes)
│       ├── volunteer/              # Volunteer Dashboard (6 routes)
│       ├── organization/           # Organization Dashboard (9 routes)
│       └── admin/                  # Admin Dashboard (11 routes, incl. Zone Admins & Analytics)
├── components/                     # Shared UI primitives, BrandLogo, DhakaZoneMap & role shells
├── lib/
│   ├── matching/engine.ts          # Deterministic 100-pt rule-based matcher
│   ├── validators/                 # Zod schemas
│   ├── data/                       # Server-side Supabase data loaders
│   └── supabase/                   # SSR, public, and middleware clients
├── supabase/migrations/            # Ordered SQL migrations (0001–0005)
└── vercel.json                     # Vercel deployment region (sin1)
```

---

## 7. Hackathon Demo Flow (5-Minute Walkthrough)

1. **Public Discovery (`/`, `/explore`, `/zones`):** Showcase the Bengali-first UI, `বাং / EN` language switch, Help Board, and interactive 8-zone Dhaka explorer showing zone-specific Help Requests and NGO Programs.
2. **Citizen Request (`/login` as `001@gmail.com`):** Submit a new Help Request → enters `pending_review` with private contact masked.
3. **Admin Moderation (`/login` as `z1@aponya.com`):** Review and approve the request, view the role distribution donut chart, and inspect the Audit Log.
4. **Volunteer Match & Contact Lifecycle (`/login` as `volunteer1@aponya.com`):** Discover the approved request with deterministic match reasons, submit an offer → Citizen accepts (`001@gmail.com`) → contact unlocks → Volunteer starts delivery → Citizen confirms fulfillment → contact revokes automatically.
5. **Organization Aid Program (`/login` as `asha@aponya.com`):** View active Aid Programs, Community Need pledges, and approve a Citizen's program application with atomic capacity tracking.
