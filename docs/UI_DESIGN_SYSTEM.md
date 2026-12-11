# UI_DESIGN_SYSTEM.md — APONYA

> **Design Intelligence:** Synthesized from `ui-ux-pro-max` (*Minimalism & Swiss Style* + *Hero + Features + CTA* editorial pattern) and tailored to APONYA's warm, human-centered Bengali-first identity.

---

## 1. Brand Personality & Visual Direction

- **Personality:** Warm, modern, human-centered, trustworthy, civic-editorial.
- **Primary Language:** Bengali (`bn`) | **Secondary:** English (`en`)
- **Icon Library:** `@phosphor-icons/react` (consistent `regular` / `duotone` stroke weight; **zero emojis as structural UI icons**).

---

## 2. Color System (Color Hunt Palette + Accessible Tokens)

Built around the 4 core brand colors (`#FFF8EC`, `#DCCCAC`, `#99AD7A`, `#546B41`) with WCAG 2.1 AA (>=4.5:1) verified text pairings.
> **ColorHunt Source Note:** These four hex values were provided directly in the APONYA project specification. No external ColorHunt palette URL or palette ID was verified in-session, so no source link is fabricated here.

| Token | Hex | Color Name | Usage | Contrast Pairing |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FFF8EC` | Warm Ivory | Primary page background | Text: `#1F2918` (~12.4:1) |
| `--bg-surface` | `#FFFFFF` | Pure Surface | Elevated cards, modals, dashboard panels | Text: `#1F2918` (~13.1:1) |
| `--bg-sand` | `#DCCCAC` | Soft Sand | Highlights, secondary surfaces, subtle dividers | Text: `#1F2918` (~8.8:1) |
| `--bg-sand-soft` | `#F5ECDA` | Soft Sand Tint | Table headers, input backgrounds, muted pills | Text: `#1F2918` |
| `--brand-sage` | `#99AD7A` | Sage Green | Secondary accent, progress bars, zone highlights, soft badges | Text on sage: `#1F2918` (~5.6:1) |
| `--brand-moss` | `#546B41` | Deep Moss | Primary CTA buttons, active nav, primary brand anchors | Text on moss: `#FFF8EC` (~5.3:1) |
| `--brand-moss-hover` | `#435733` | Deep Moss Hover | Hover/pressed state for primary CTAs | Text: `#FFF8EC` (~7.1:1) |
| `--text-primary` | `#1F2918` | Headings, body copy, primary labels | |
| `--text-secondary` | `#4A573E` | Subtitles, metadata, timestamps | On `#FFF8EC`: ~6.7:1 |
| `--border-default` | `#DCCCAC` | Card borders, input outlines | |
| `--status-critical` | `#B91C1C` | Critical urgency / rejection / destructive actions | Text: `#FFFFFF` |
| `--status-warning` | `#B45309` | Pending review / pending verification badges | Bg: `#FEF3C7`, Text: `#78350F` |
| `--status-success` | `#2F5E38` | Verified / approved / fulfilled badges | Bg: `#E6F2E8`, Text: `#1E4627` |
| `--focus-ring` | `#546B41` | 2px solid outline + 2px offset on keyboard focus | Visible on all surfaces |

---

## 3. Typography (Bengali-First + Latin Fallback)

Loaded via `next/font/google` (100% free, self-hosted optimization):

| Role | Font Family | Weights | Usage |
| :--- | :--- | :--- | :--- |
| **Headings** | `Hind Siliguri` | `500`, `600`, `700` | Page titles, editorial hero, card headings (crisp Bengali & Latin) |
| **Body & UI** | `Noto Sans Bengali` | `400`, `500`, `600` | Paragraphs, form inputs, tables, badges |
| **Latin Fallback** | `Work Sans` | `400`, `500`, `600` | English mode & numeric tabular stats (`tabular-nums`) |

### Type Scale & Line Height
- Bengali script has tall ascenders/descenders (Matra + vowel signs), so generous line-height is mandatory:
  - **Display Hero:** `clamp(2rem, 4vw, 3.25rem)` / `line-height: 1.25`
  - **H1:** `1.875rem` (30px) / `line-height: 1.3`
  - **H2:** `1.5rem` (24px) / `line-height: 1.35`
  - **H3:** `1.125rem` (18px) / `line-height: 1.4`
  - **Body:** `1rem` (16px) / `line-height: 1.65`
  - **Caption / Badge:** `0.8125rem` (13px) / `line-height: 1.4`

---

## 4. Spacing, Layout & Density

- **Landing & Public Pages (Editorial Spacious):** 24px–96px section rhythm, `max-w-7xl` container, generous whitespace around cards.
- **Dashboards (Structured Clarity):** 16px–24px grid gaps, 8px base spacing scale, persistent left sidebar (desktop) / collapsible drawer + bottom action bar (mobile).
- **Breakpoints:**
  - Mobile: `375px` (`< 768px`) — Single-column cards, 44px+ touch targets.
  - Tablet: `768px` — 2-column request grids.
  - Desktop: `1024px` & `1440px` — 3-column request grids, split dashboard + inspector panels.

---

## 5. Motion, Transitions & Reduced Motion

APONYA uses restrained, purposeful motion grounded in `ui-ux-pro-max` UX guidelines. Animations prefer GPU-composited `transform` and `opacity` properties, allow small color, border, and shadow transitions, avoid layout-shifting animation (`CLS = 0`), and respect `prefers-reduced-motion: reduce` globally.

### 5.1 Motion Tokens
- `--ease-standard`: `cubic-bezier(0.22, 1, 0.36, 1)` (smooth deceleration, zero bounce)
- `--ease-exit`: `cubic-bezier(0.4, 0, 1, 1)` (exits faster than enters)
- `--dur-fast`: `150ms` (press states, focus rings, tab indicators)
- `--dur-base`: `220ms` (hovers, dropdowns, SVG zone highlights)
- `--dur-panel`: `280ms` (modals, drawers, toasts)
- `--dur-reveal`: `420ms` (staggered section/card scroll reveals)

### 5.2 Complete Interaction Matrix

| # | Interaction | Duration & Easing | Hover / Active / Focus Behavior | `prefers-reduced-motion: reduce` Fallback |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Primary & Secondary Button Hover** | `200ms` `--ease-standard` | Primary (`#546B41` → `#435733`) & Secondary (`#FFF8EC` → `#F5ECDA`) shift background/border + subtle `translateY(-1px)` on pointer devices (`@media (hover: hover)`). | Instant color/border change; no `translateY`. |
| 2 | **Button Active / Pressed State** | `100ms` `--ease-exit` | `transform: scale(0.98)` (no layout shift) + darker fill; minimum `44×44px` mobile touch target. Keyboard `Enter`/`Space` triggers same state. | Opacity/background shift only; no `scale`. |
| 3 | **Navigation Link Underline** | `200ms` `--ease-standard` | `::after` pseudo-element scales `scaleX(0) → scaleX(1)` from left (`transform-origin: left`); active route keeps `scaleX(1)`. Keyboard `:focus-visible` shows `2px solid #546B41` outline. | Instant `opacity` swap on underline; no `scaleX` slide. |
| 4 | **Request Card Hover & Focus** | `220ms` `--ease-standard` | `translateY(-2px)` + soft shadow elevation (`0 8px 24px -8px rgba(31,41,24,0.12)`) + border `#DCCCAC` → `#99AD7A`. `:focus-within` / `:focus-visible` displays clear `2px` moss ring. | Border color & shadow change only; no `translateY`. |
| 5 | **Category Icon Micro-Interactions** | `180ms` `--ease-standard` | On parent card/chip hover, Phosphor SVG icon scales `1 → 1.08` inside a fixed-size container (prevents text shift). | Static icon; tint color change only. |
| 6 | **Interactive SVG Dhaka Zone Hover & Selection** | `200ms` `--ease-standard` | Hover: zone fill `#DCCCAC` → `#99AD7A` (`opacity: 0.85`). Selected: fill `#546B41` with `#FFF8EC` label. Keyboard-accessible `<button>`/`<g tabindex="0">` with `:focus-visible` ring. | Instant fill/stroke change; no transition delay. |
| 7 | **Filter Tab Transitions** | `180ms` `--ease-standard` | Active tab indicator slides via `transform: translateX(...)` or fades smoothly; list container crossfades `opacity: 0.6 → 1`. | Instant tab switch with no slide/fade. |
| 8 | **Modal & Drawer Entrance / Exit** | Enter `260ms` `--ease-standard`, Exit `180ms` `--ease-exit` | Backdrop fades `opacity: 0 → 1`. Modal scales `0.96 → 1` + `opacity: 0 → 1`; Mobile Drawer slides `translateX(100%) → 0`. Focus trapped inside; `Esc` closes and restores focus. | Instant open/close at final opacity/position. |
| 9 | **Toast Notification Animation** | Enter `240ms` `--ease-standard`, Exit `180ms` `--ease-exit` | Slides `translateY(12px) → 0` + `opacity: 0 → 1` in bottom-right (top-center on mobile). Announced via `aria-live="polite"`. | Appears/disappears immediately without slide. |
| 10 | **Skeleton Loading Shimmer** | `1400ms` `linear infinite` | Subtle `opacity` pulse or `translateX` gradient sheen across `#F5ECDA` / `#DCCCAC` placeholder blocks matching final card dimensions. | Static `#F5ECDA` placeholder block (no pulse/shimmer). |
| 11 | **Hero Illustration Ambient Motion** | `6000ms` `ease-in-out infinite alternate` | Restrained floating `translateY(0 → -6px)` on decorative SVG community nodes only (`aria-hidden="true"`). Never applied to text or interactive controls. | Completely static at `translateY(0)`. |
| 12 | **Staggered Section / Card Reveal** | `420ms` `--ease-standard`, `60ms` stagger (capped at 5 items) | `IntersectionObserver` (`threshold: 0.12`, once-only) transitions `opacity: 0 → 1` and `translateY(14px) → 0`. | Renders immediately at `opacity: 1, translateY(0)`. |
| 13 | **Animated Statistics Counter** | `800ms` `--ease-standard` | Numbers (`tabular-nums`) count up once when entering viewport. | Displays final number immediately. |

---

## 6. Core UI Component Inventory

1. **Navigation & Chrome:**
   - `Navbar`: Brand mark, Public Directory links, Language Toggle (`বাংলা / EN`), Notification Bell, Auth/Dashboard CTA.
   - `DashboardShell`: Role-badged sidebar, mobile drawer, verification status banner (for pending Volunteers/Orgs).
2. **Cards & Domain Display:**
   - `HelpRequestCard`: Category icon, Zone chip, Urgency badge, Title, Masked Requester (`Rahim A.`), Beneficiary count, CTA.
   - `CommunityNeedCard`: Neighborhood landmark, Affected households, Status badge, Pledge button.
   - `AidProgramCard`: Organization type badge (`Govt` / `NGO` / `Community`), Capacity progress bar (`#99AD7A`), Schedule, Apply button.
   - `MatchScoreCard`: Deterministic score ring/bar (0–100) + bilingual match reason pills.
3. **Interactive & Data:**
   - `DhakaZoneSelector`: Custom interactive 8-zone SVG map + accessible zone pill grid with mandatory DNCC/DSCC non-official disclaimer.
   - `FilterBar`: Category, Zone, Urgency, Concept type filters.
   - `ContactRevealPanel`: Locked state (privacy explanation) vs. Unlocked state (post-acceptance phone & meeting note).
   - `AnimatedStatCard`: Editorial metric card with count-up and `tabular-nums`.
   - `FormControls`: Accessible labeled inputs, inline error messages, focus-visible rings.
