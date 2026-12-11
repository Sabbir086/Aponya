# USER_WORKFLOWS.md — APONYA

This document details the core end-to-end user workflows and lifecycles using Mermaid diagrams.

---

## 1. End-to-End Platform Coordination Flow

```mermaid
flowchart LR
    C[Citizen Submits Help Request] --> Q[Admin Moderation Queue]
    Q -->|Reject with Reason| R[Citizen Notified & Can Revise]
    Q -->|Approve| P[Published in Public Directory & Matching Engine]
    P --> M[Deterministic Matching Engine Scores Responders]
    M --> V[Verified Volunteer / Org Submits Support Offer]
    V --> A{Citizen Reviews Offer}
    A -->|Decline| P
    A -->|Accept| CR[Contact Details Revealed to Both Parties]
    CR --> F[Assistance Delivered & Marked Fulfilled]
```

---

## 2. Individual Help Request & Support Offer Lifecycles

Every Individual Help Request must pass **Admin-only** moderation before public publication, and contact details remain hidden until the Citizen accepts an offer.

### 2.1 `help_requests` State Machine

```mermaid
stateDiagram-v2
    [*] --> pending_review: Citizen submits request
    pending_review --> rejected: Admin rejects (with reason)
    pending_review --> approved: Admin approves for publication
    rejected --> pending_review: Citizen edits & resubmits
    approved --> matched: Citizen accepts 1 Support Offer\n(Contact details revealed)
    matched --> in_progress: Matched Responder starts delivery
    in_progress --> fulfilled: Citizen confirms assistance received\n(Offer marked completed)
    approved --> closed: Citizen cancels or expires
    matched --> approved: Accepted offer cancelled\n(Contact re-masked, re-opens for offers)
    in_progress --> approved: Accepted offer cancelled\n(Contact re-masked, re-opens for offers)
    fulfilled --> [*]
    closed --> [*]
```

### 2.2 Legal State Transition Tables

#### `help_requests.status`
| From | To | Permitted Actor | Side Effects |
| :--- | :--- | :--- | :--- |
| `pending_review` | `approved` | **Admin only** | Published to `/explore` & Matching Engine |
| `pending_review` | `rejected` | **Admin only** | Moderation reason recorded; Citizen notified |
| `rejected` | `pending_review` | Citizen (Owner) | Resubmitted to Admin queue |
| `approved` | `matched` | Citizen (Owner) via `accept_support_offer` | Offer → `accepted`; contacts revealed |
| `approved` | `closed` | Citizen (Owner) or Admin | Removed from public matching |
| `matched` | `in_progress` | Matched Responder via `start_offer_delivery` | Offer → `in_progress` |
| `matched` / `in_progress` | `approved` | Matched Responder or Citizen via `cancel_accepted_offer` | Offer → `cancelled`; contacts re-masked; re-enters matching |
| `in_progress` | `fulfilled` | Citizen (Owner) via `mark_request_fulfilled` (or Admin override) | Offer → `completed`; counted in impact stats |

#### `support_offers.status`
| From | To | Permitted Actor | Notes |
| :--- | :--- | :--- | :--- |
| `pending` | `withdrawn` | Responder (Owner) via `withdraw_support_offer` | Before Citizen decision |
| `pending` | `declined` | Citizen (Request Owner) via `decline_support_offer` | Request stays `approved` |
| `pending` | `accepted` | Citizen (Request Owner) via `accept_support_offer` | Atomic lock + partial unique index |
| `accepted` | `in_progress` | Matched Responder (Owner) via `start_offer_delivery` | Marks active delivery |
| `accepted` / `in_progress` | `cancelled` | Matched Responder or Citizen (Owner) via `cancel_accepted_offer` | Restores request to `approved`, re-masks contacts |
| `in_progress` | `completed` | Citizen (Owner) via `mark_request_fulfilled` | Synced atomically with `fulfilled`; revokes direct contact access |

---

## 3. Volunteer & Organization Verification Lifecycle

Volunteers and Organizations (Government, NGO, Community) must be manually verified by an Admin before they can offer support or publish Aid Programs.

```mermaid
stateDiagram-v2
    [*] --> pending: User registers as Volunteer or Organization\n(Submits profile & verification details)
    pending --> under_review: Admin opens verification dossier
    under_review --> verified: Admin approves verification\n(Full responder/program privileges unlocked)
    under_review --> rejected: Admin rejects (incomplete/invalid info)
    rejected --> pending: User updates details & requests re-review
    verified --> suspended: Admin suspends for policy violation
    suspended --> verified: Admin reinstates account
```

---

## 4. Community Need Report Workflow

Community Need Reports capture neighborhood-level needs separately from individual requests.

```mermaid
sequenceDiagram
    actor Reporter as Citizen / Verified Responder
    participant App as APONYA Platform
    actor Admin as Admin Moderator
    actor Org as Verified Org / Volunteer

    Reporter->>App: Submit Community Need Report (Zone, Category, Severity, Description)
    App-->>Admin: Enqueue in Moderation Queue (status: pending_review)
    Admin->>App: Review & Approve Report
    App-->>Reporter: Notify Report Published
    App-->>Org: Display in Community Needs Feed & Zone Overview
    Org->>App: Pledge Support / Link Aid Program
    App-->>Reporter: Notify Community Need Adopted
    Reporter->>App: Confirm Need Addressed (status: addressed)
```

---

## 5. Organization Aid Program Workflow

Verified Organizations (Government, NGO, Community) can publish structured Aid Programs that Citizens can discover and apply to.

```mermaid
flowchart TD
    O[Verified Organization] -->|Creates Program| AP[Aid Program Published\nCategory, Zones, Capacity, Schedule]
    AP --> D[Visible in Public Directory & Matching Engine]
    C[Citizen] -->|Applies / Expresses Interest| APP[Program Application Created]
    APP --> O2{Organization Reviews Application}
    O2 -->|Approve| EN[Citizen Enrolled / Scheduled]
    O2 -->|Waitlist / Decline| WL[Citizen Notified with Status]
    EN --> COMP[Aid Delivered & Tracked in Impact Stats]
```

---

## 6. Privacy-Preserving Contact Reveal Sequence

```mermaid
sequenceDiagram
    actor Citizen as Citizen (Help Seeker)
    participant DB as PostgreSQL (RLS)
    actor Responder as Verified Volunteer / Org

    Note over Citizen,Responder: Phase 1: Public / Pre-Match
    Responder->>DB: Fetch Approved Help Request
    DB-->>Responder: Returns Title, Category, Zone, Urgency, Masked Name ("Rahim A.")\nNO phone, NO exact address

    Note over Citizen,Responder: Phase 2: Support Offer
    Responder->>DB: Submit Support Offer (message, availability)
    DB-->>Citizen: Notify Citizen of New Support Offer

    Note over Citizen,Responder: Phase 3: Acceptance & Contact Reveal
    Citizen->>DB: Accept Support Offer (status = 'accepted')
    DB->>DB: Update Request status = 'matched'
    DB-->>Responder: RLS unlocks Citizen phone & pickup/meeting note
    DB-->>Citizen: RLS unlocks Responder phone & organization/volunteer contact
```
