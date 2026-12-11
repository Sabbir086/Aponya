# PAGE_STRUCTURE.md — APONYA

This document defines the complete Next.js App Router route map, page responsibilities, and responsive behavior.

---

## 1. Public & Authentication Routes

| Route | Page | Purpose & Key Sections |
| :--- | :--- | :--- |
| `/` | **Editorial Landing Page** | 1. Hero (Bengali headline, primary CTAs: *সহায়তা চান / সহায়তা করুন*)<br>2. Animated Impact Statistics (Requests fulfilled, Verified responders, 8 Active Zones)<br>3. Three Core Concepts Explainer (Individual Request, Community Need, Aid Program)<br>4. Interactive 8-Zone Dhaka Operational Overview (with DNCC/DSCC disclaimer)<br>5. Featured Approved Requests & Active Aid Programs<br>6. Trust & Privacy Promise + Footer |
| `/explore` | **Public Coordination Directory** | Tabbed/filtered view for:<br>• Approved Individual Help Requests<br>• Published Community Need Reports<br>• Active Organization Aid Programs<br>Filter by Dhaka Zone (1–8), Help Category (6), and Urgency. |
| `/zones` | **Dhaka 8 Operational Zones** | Interactive SVG zone map + 8 zone cards showing live counts of open requests, community needs, and active programs + explicit non-official boundary notice. |
| `/login` | **Sign In** | Email + password login with role-based redirect to the user's dedicated dashboard. |
| `/register` | **Register Account** | Role selector (`Citizen`, `Volunteer`, `Organization` with `Government`/`NGO`/`Community` subtype) + zone selection + private contact fields. |

---

## 2. Dedicated Role Dashboards (4 Separate Dashboards)

All `/dashboard/*` routes are protected by authentication and role guards.

### 2.1 Citizen / Help Seeker Dashboard (`/dashboard/citizen`)
- `/dashboard/citizen` — Overview: My Help Requests, Pending Offers count, Enrolled Aid Programs, Quick "Create Request" CTA.
- `/dashboard/citizen/requests/new` — Submit Individual Help Request (Category, Zone, Urgency, Beneficiaries, Description).
- `/dashboard/citizen/requests/[id]` — Request Detail: Moderation status tracker, Incoming Support Offers (Accept/Decline), **Contact Reveal Panel** (unlocked on accept), Matching Organization Aid Programs, "Mark Fulfilled" action.
- `/dashboard/citizen/community-needs/new` — Submit Community Need Report.
- `/dashboard/citizen/programs` — Browse & track applications to Organization Aid Programs.

### 2.2 Volunteer Dashboard (`/dashboard/volunteer`)
- `/dashboard/volunteer` — Overview: **Verification Status Banner** (if `pending`/`rejected`), Deterministic **Recommended Matches** feed, Active Commitments.
- `/dashboard/volunteer/offers` — Track submitted Support Offers (Pending, Accepted with revealed Citizen contact, Completed).
- `/dashboard/volunteer/community-needs` — Browse & pledge support on published Community Need Reports.
- `/dashboard/volunteer/profile` — Update served zones, help categories, availability status, and verification reference.

### 2.3 Organization Dashboard (`/dashboard/organization`)
- `/dashboard/organization` — Overview: **Verification Status Banner**, Organization Type badge (`Government` / `NGO` / `Community`), Active Aid Programs summary, Zone impact stats.
- `/dashboard/organization/programs` — Create & manage Organization Aid Programs (Capacity, Schedule, Target Zones).
- `/dashboard/organization/programs/[id]/applications` — Review & approve/waitlist Citizen applications.
- `/dashboard/organization/requests` — Browse approved Help Requests & submit organizational Support Offers.
- `/dashboard/organization/community-needs` — Adopt/pledge Community Need Reports and link them to Aid Programs.

### 2.4 Admin Dashboard (`/dashboard/admin`)
- `/dashboard/admin` — Platform Operations Overview: Pending moderation counts, pending verifications, 8-Zone activity breakdown.
- `/dashboard/admin/moderation` — **Help Request & Community Need Moderation Queue**: Inspect details, Approve for public publication, or Reject with mandatory reason.
- `/dashboard/admin/verifications` — **Volunteer & Organization Verification Queue**: Inspect credentials/registration numbers, Verify or Reject accounts.
- `/dashboard/admin/programs` — Oversight of published Organization Aid Programs.
- `/dashboard/admin/audit-logs` — Immutable log of Admin moderation and verification decisions.

---

## 3. Shared Account Route

- `/dashboard/notifications` — In-app notification center (bilingual alerts for approvals, new offers, offer acceptance, verification updates).

---

## 4. Responsive Behavior Strategy

| Viewport | Navigation | Grid & Tables | Touch & Focus |
| :--- | :--- | :--- | :--- |
| **Mobile (`375px–767px`)** | Top bar + slide-over drawer; sticky bottom quick-action bar in dashboards | 1-column card stack; tables convert to stacked summary cards | Minimum `44×44px` tap targets; no horizontal scroll |
| **Tablet (`768px–1023px`)** | Collapsible sidebar + top bar | 2-column request/program grid | Adequate gutter (`24px`) |
| **Desktop (`1024px–1440px+`)** | Fixed `260px` left sidebar in dashboards; full horizontal nav on public pages | 3-column directory grid; 2-column detail + contact panel | Keyboard skip-to-content link; visible focus rings |
