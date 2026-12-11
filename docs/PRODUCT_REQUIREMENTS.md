# PRODUCT_REQUIREMENTS.md — APONYA

> **Platform Name:** APONYA (আপন্যা)  
> **Event / Track:** TechArenaX Vibe Coding Challenge — Theme 02: Connect Communities  
> **Category:** Community Support & Collaboration  
> **Primary Language:** Bengali (`bn`) | **Secondary Language:** English (`en`)  
> **Runtime Policy:** 100% Free-Tier & Open-Source Dependencies Only (No Paid APIs, Maps, AI, or Email Services)

---

## 1. Vision & Mission

**APONYA** is a Community Support & Public Aid Coordination Platform designed for Dhaka. It connects **Citizens / Help Seekers**, **Volunteers**, **Organizations** (Government, NGO, Community), and **Platform Admins** to:

1. **Identify local needs** through moderated Individual Help Requests and Community Need Reports.
2. **Coordinate assistance** via a transparent, deterministic matching engine and Organization Aid Programs.
3. **Protect human dignity and privacy** by keeping personal contact details private until a requester explicitly accepts a support offer.
4. **Track real-world outcomes** from request submission to verified fulfillment across Dhaka's 8 Aponya operational zones.

---

## 2. Core Product Principles

| Principle | Description |
| :--- | :--- |
| **Trust & Moderation First** | Every Individual Help Request and Community Need Report must be reviewed and approved by an Admin before becoming publicly visible. |
| **Verified Responders** | Volunteer and Organization accounts require manual Admin verification before they can offer help or publish Aid Programs. |
| **Privacy by Default** | Requester phone numbers, exact street addresses, and private notes remain hidden until the Citizen accepts a specific Support Offer. |
| **Deterministic Transparency** | Matching uses explainable, rule-based scoring (category, zone, urgency, capacity, availability) with zero paid AI or black-box APIs. |
| **Bengali-First Accessibility** | Bengali is the primary interface language with readable typography (`Hind Siliguri` + `Noto Sans Bengali`) and seamless English switching. |
| **Zero-Cost Sustainability** | Built exclusively on free-tier/open-source infrastructure (Next.js, Supabase Free Tier, PostgreSQL RLS, SVG Zone Map, In-App Notifications). |

---

## 3. Account Types & Organization Subtypes

### 3.1 Four Separate Account Types
1. **Citizen / Help Seeker (`citizen`)**
   - Default active status upon registration.
   - Can submit Individual Help Requests and Community Need Reports.
   - Can review incoming Support Offers, accept/decline offers, and mark requests as fulfilled.
   - Can browse and apply/express interest in Organization Aid Programs.
2. **Volunteer (`volunteer`)**
   - Requires manual Admin verification (`pending` → `verified` / `rejected`) before acting as a responder.
   - Can browse approved Help Requests and Community Need Reports, view deterministic match recommendations, submit Support Offers, and coordinate fulfillment.
3. **Organization (`organization`)**
   - Requires manual Admin verification (`pending` → `verified` / `rejected`) before publishing Aid Programs or offering support.
   - Supports three mandatory subtypes:
     - **Government Organization (`government`)**
     - **NGO (`ngo`)**
     - **Community Organization (`community`)**
   - Can publish Organization Aid Programs, respond to Help Requests, and adopt Community Need Reports.
4. **Admin (`admin`)**
   - Moderates and approves/rejects Help Requests and Community Need Reports before public publication.
   - Manually verifies or rejects Volunteer and Organization accounts.
   - Oversees Aid Programs, zone activity, audit logs, and platform integrity.

---

## 4. Three Core Domain Concepts

APONYA strictly separates three distinct coordination entities:

| Concept | Purpose | Who Can Create | Moderation Required |
| :--- | :--- | :--- | :--- |
| **1. Individual Help Request** | Personal or household assistance request (e.g., food rations, medicine, school supplies). | Citizen | Yes — Admin approval required before public listing |
| **2. Community Need Report** | Neighborhood-level or shared infrastructure/group need (e.g., waterlogged lane needing emergency kits, community clinic shortage). | Citizen, Verified Volunteer, Verified Organization | Yes — Admin approval required before public listing |
| **3. Organization Aid Program** | Structured, ongoing or scheduled relief/support program offered by an organization (e.g., weekly food distribution, free medical camp). | Verified Organization (`government`, `ngo`, `community`) | Organization must be Admin-verified; Admin can suspend/flag if needed |

---

## 5. Help Categories

All requests, community needs, aid programs, and volunteer skills use these 6 standardized categories:

| Key | English Label | Bengali Label |
| :--- | :--- | :--- |
| `food_support` | Food Support | খাদ্য সহায়তা |
| `education` | Education | শিক্ষা |
| `clothing` | Clothing | পোশাক |
| `medical_assistance` | Medical Assistance | চিকিৎসা সহায়তা |
| `emergency_essentials` | Emergency Essentials | জরুরি সামগ্রী |
| `other` | Other | অন্যান্য |

---

## 6. Dhaka's 8 Aponya Operational Zones

All 8 operational zones are **enabled initially**.  
> **Boundary Disclaimer:** These zones are **Aponya Operational Zones** created solely for community coordination on this platform. They do **not** represent official DNCC (Dhaka North City Corporation) or DSCC (Dhaka South City Corporation) administrative ward or zone boundaries.

| Zone Code | English Name | Bengali Name | Coverage Summary (Operational) |
| :--- | :--- | :--- | :--- |
| `zone_01` | Uttara & Airport Zone | উত্তরা ও বিমানবন্দর অঞ্চল | Uttara sectors, Dakshinkhan, Airport corridor |
| `zone_02` | Mirpur & Pallabi Zone | মিরপুর ও পল্লবী অঞ্চল | Mirpur 1–14, Pallabi, Kazipara, Kafrul |
| `zone_03` | Gulshan, Banani & Badda Zone | গুলশান, বনানী ও বাড্ডা অঞ্চল | Gulshan, Banani, Baridhara, Badda, Vatara |
| `zone_04` | Dhanmondi & Mohammadpur Zone | ধানমন্ডি ও মোহাম্মদপুর অঞ্চল | Dhanmondi, Mohammadpur, Lalmatia, Adabor |
| `zone_05` | Tejgaon, Farmgate & Ramna Zone | তেজগাঁও, ফার্মগেট ও রমনা অঞ্চল | Tejgaon, Farmgate, Karwan Bazar, Ramna, Shahbagh |
| `zone_06` | Motijheel, Rampura & Khilgaon Zone | মতিঝিল, রামপুরা ও খিলগাঁও অঞ্চল | Motijheel, Malibagh, Rampura, Khilgaon, Bashabo |
| `zone_07` | Old Dhaka & Lalbagh Zone | পুরান ঢাকা ও লালবাগ অঞ্চল | Lalbagh, Chawkbazar, Kotwali, Sutrapur, Wari |
| `zone_08` | Jatrabari, Shyampur & Demra Zone | যাত্রাবাড়ী, শ্যামপুর ও ডেমরা অঞ্চল | Jatrabari, Shyampur, Demra, Kadamtali |

---

## 7. Functional Requirements Summary

### 7.1 Public & Discovery
- Editorial landing page in Bengali (with English toggle) explaining APONYA's mission, animated impact statistics, 8 Dhaka operational zones overview, and featured approved requests/programs.
- Public Directory for browsing **Approved Individual Help Requests**, **Published Community Need Reports**, and **Active Organization Aid Programs** with filters by Zone, Category, and Urgency.
- Explicit disclaimer on all zone views stating Aponya Operational Zones are not official DNCC/DSCC boundaries.

### 7.2 Dedicated Dashboards (4 Separate Dashboards)
- **Citizen Dashboard (`/dashboard/citizen`):** Submit Help Requests & Community Need Reports, track Admin approval status, inspect incoming Support Offers, accept/decline offers (unlocking contact exchange), mark requests fulfilled, apply to Aid Programs.
- **Volunteer Dashboard (`/dashboard/volunteer`):** Verification status banner, deterministic "Recommended Matches" feed, browse & offer support on approved requests, adopt/support Community Need Reports, manage active commitments.
- **Organization Dashboard (`/dashboard/organization`):** Verification status banner, create/manage Organization Aid Programs, review incoming program applications, respond to Help Requests & Community Need Reports, view organization impact metrics.
- **Admin Dashboard (`/dashboard/admin`):** Moderation queue for Help Requests & Community Need Reports (Approve/Reject with reason), Verification queue for Volunteers & Organizations (Verify/Reject with notes), Aid Program oversight, 8-Zone operational overview, Audit Log viewer.

### 7.3 Deterministic Matching Engine
- Matches **Approved Help Requests** with **Verified Volunteers** and **Verified Organization Aid Programs**.
- Pure rule-based scoring (0–100) using Category Match, Zone Match/Proximity, Urgency Weight, Responder Capacity/Availability, and Account Verification Bonus.
- Surfaces human-readable match reasons in Bengali and English (e.g., *"Same Zone + Exact Category Match + High Urgency"*).

### 7.4 Privacy & Contact Reveal
- Before offer acceptance: Public and responders see only Zone, Category, Title, Description, Urgency, and Masked Requester Name (e.g., *"Rahim A."*).
- Upon Citizen accepting a Support Offer (`status = 'accepted'`): System reveals the Citizen's and Responder's agreed contact details (`phone`, `pickup/meeting note`) exclusively to the two matched parties via RLS-protected queries.

---

## 8. Non-Functional Requirements & Free-Only Constraints

- **No Paid Dependencies:** Zero paid LLM APIs, zero paid map tiles/geocoding (Google Maps/Mapbox), zero paid transactional email (SendGrid/Resend), zero paid hosting requirements.
- **Performance & Accessibility:** WCAG 2.1 AA contrast (>=4.5:1 for normal text), keyboard-navigable focus states, `prefers-reduced-motion` support, mobile-first responsive layout (375px to 1440px+).
- **Security:** Supabase PostgreSQL Row-Level Security (RLS) enforced on every table; server-side role & verification checks on all mutations.

---

## 9. Out-of-Scope (Deliberate Exclusions for MVP Focus)

To ensure a complete, rock-solid end-to-end workflow without bloat:
- No online payment gateway or financial donations processing (aid is coordinated in-kind/service).
- No real-time WebSocket chat server (structured offer notes + contact reveal + in-app notifications cover coordination cleanly).
- No AI/LLM chatbot or automated AI moderation (human Admin moderation is a core requirement).
- No GPS live tracking or paid map APIs.
