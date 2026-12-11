# ROLE_PERMISSION_MATRIX.md — APONYA

This document defines the exact access control rules across all 4 account types (**Citizen**, **Volunteer**, **Organization**, **Admin**) plus **Unauthenticated Public Visitors**.

---

## 1. Account Verification & Status States

| Account Type | Initial Status on Registration | Can Perform Core Actions Immediately? | Verification Requirement |
| :--- | :--- | :--- | :--- |
| **Citizen** (`citizen`) | `active` | Yes | No manual verification required |
| **Volunteer** (`volunteer`) | `pending` | **No** (Read-only dashboard until verified) | Manual Admin verification (`verified` / `rejected`) |
| **Organization** (`organization`) | `pending` | **No** (Read-only dashboard until verified) | Manual Admin verification (`verified` / `rejected`) |
| **Admin** (`admin`) | `active` (seeded/promoted) | Yes | Internal/seeded privileged account |

---

## 2. Master Permission Matrix

**Legend:**
- ✅ **Allowed**
- 🔒 **Allowed only for Verified Accounts (`verification_status = 'verified'`)**
- 👤 **Allowed only for Own Records (`owner_id = auth.uid()`)**
- 🤝 **Allowed only when Matched (`offer.status = 'accepted'`)**
- ❌ **Denied**

### 2.1 Public & Discovery Actions

| Capability / Action | Public Visitor | Citizen | Volunteer (Pending) | Volunteer (Verified) | Org (Pending) | Org (Verified) | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| View Landing Page & Zone Overview | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Browse Approved Help Requests (Masked Contact) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Browse Published Community Need Reports | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Browse Active Organization Aid Programs | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Pending / Rejected Help Requests | ❌ | 👤 | ❌ | ❌ | ❌ | ❌ | ✅ |

### 2.2 Individual Help Requests

| Capability / Action | Citizen | Volunteer (Pending) | Volunteer (Verified) | Org (Pending) | Org (Verified) | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Create Individual Help Request | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit Own Help Request (while `pending_review`) | 👤 | ❌ | ❌ | ❌ | ❌ | ✅ |
| Cancel / Close Own Help Request | 👤 | ❌ | ❌ | ❌ | ❌ | ✅ |
| Approve / Reject Help Request (Moderation) | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| View Requester Private Contact Details | 👤 | ❌ | 🤝 | ❌ | 🤝 | ✅ |
| Mark Request as Fulfilled (only when `in_progress`) | 👤 | ❌ | ❌ | ❌ | ❌ | ✅ |

### 2.3 Support Offers & Matching

| Capability / Action | Citizen | Volunteer (Pending) | Volunteer (Verified) | Org (Pending) | Org (Verified) | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| View Deterministic Match Recommendations | ❌ | ❌ | 🔒 | ❌ | 🔒 | ✅ |
| Submit Support Offer on Approved Request | ❌ | ❌ | 🔒 | ❌ | 🔒 | ❌ |
| Withdraw Own Pending Support Offer | ❌ | ❌ | 👤 | ❌ | 👤 | ❌ |
| Accept / Decline Support Offer | 👤 (Request Owner) | ❌ | ❌ | ❌ | ❌ | ❌ |
| Move Accepted Offer to `in_progress` | ❌ | ❌ | 🤝 (Matched) | ❌ | 🤝 (Matched) | ✅ |
| Cancel Accepted / In-Progress Offer | 👤 (Request Owner) | ❌ | 🤝 (Matched) | ❌ | 🤝 (Matched) | ✅ |
| View Matched Responder Contact Details | 🤝 (Request Owner) | ❌ | 🤝 | ❌ | 🤝 | ✅ |

### 2.4 Community Need Reports

| Capability / Action | Citizen | Volunteer (Pending) | Volunteer (Verified) | Org (Pending) | Org (Verified) | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Submit Community Need Report | ✅ | ❌ | 🔒 | ❌ | 🔒 | ✅ |
| Approve / Reject Community Need Report | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Pledge Support / Adopt Community Need | ❌ | ❌ | 🔒 | ❌ | 🔒 | ❌ |
| Mark Community Need as Addressed | 👤 | ❌ | ❌ | ❌ | 🤝 (Adopter) | ✅ |

### 2.5 Organization Aid Programs

| Capability / Action | Citizen | Volunteer (Pending) | Volunteer (Verified) | Org (Pending) | Org (Verified) | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Create / Edit / Pause Aid Program | ❌ | ❌ | ❌ | ❌ | 🔒 (Own) | ✅ (Moderate) |
| Apply / Enroll in Aid Program | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Review / Approve Aid Program Applications | ❌ | ❌ | ❌ | ❌ | 🔒 (Own) | ✅ |

### 2.6 Account Verification & Platform Administration

| Capability / Action | Citizen | Volunteer | Organization | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Update Own Profile & Skills / Zones | ✅ | ✅ | ✅ | ✅ |
| Submit Verification Documents / Details | ❌ | ✅ | ✅ | ❌ |
| Verify / Reject Volunteer & Organization Accounts | ❌ | ❌ | ❌ | ✅ |
| View Platform Audit Logs | ❌ | ❌ | ❌ | ✅ |
| Manage Operational Zone Status (8 Dhaka Zones) | ❌ | ❌ | ❌ | ✅ |

---

## 3. Enforcement Layers

Permissions are enforced at **three independent layers** so no UI bypass can compromise security:
1. **UI / Route Guard Layer:** Next.js middleware and dashboard layouts redirect unauthenticated or wrong-role users to their authorized dashboard.
2. **Server Action / API Layer:** Every mutation validates `session.user`, checks `profiles.role` and `profiles.verification_status`, and rejects unauthorized requests with `403 Forbidden`.
3. **Database RLS Layer:** PostgreSQL Row-Level Security policies enforce row-level ownership, moderation visibility (`status = 'approved'`), and contact-reveal privacy (`offers.status = 'accepted'`) directly at the database engine.
