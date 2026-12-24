# Didban Mozayedeh (دیدبان مزایده) — UI, Visual Depth & Perceptual Color Master Plan

> **Document Scope:** Complete, citation-backed visual design system, perceptual color algorithm (`OKLCH` + `APCA-W3` + `WCAG 2.1` + `Machado-2009 CVD`), spatial depth & motion architecture, and screen-by-screen UX overhaul blueprint for **Didban Mozayedeh** (`React 19`, `Tailwind CSS v4.0.9`, `@fontsource/vazirmatn`, `lucide-react`, zero added runtime npm dependencies).
>
> **Status:** **FINALIZED & LOCKED — Option A Selected by User (2026-12-24 / ۴ دی ۱۴۰۵).** Zero source code files modified yet; awaiting explicit user `"proceed"` approval to begin Phase 1–3 implementation.

---

## Table of Contents

0. [Current Project Status & Locked User Decision (Option A)](#0-current-project-status--locked-user-decision-option-a)
1. [Executive Summary & Grounded Visual Audit](#1-executive-summary--grounded-visual-audit)
2. [Perceptual Color Algorithm (OKLCH + APCA-W3 + WCAG 2.1 + Machado-2009 CVD)](#2-perceptual-color-algorithm-oklch--apca-w3--wcag-21--machado-2009-cvd)
3. [Spatial Depth, Light Physics & Mobile GPU Budget](#3-spatial-depth-light-physics--mobile-gpu-budget)
4. [Screen-by-Screen Deep UX & Visual Architecture Blueprint](#4-screen-by-screen-deep-ux--visual-architecture-blueprint)
5. [Non-Negotiable Domain Invariants & Safety Guardrails](#5-non-negotiable-domain-invariants--safety-guardrails)
6. [Phased Implementation Roadmap, File Impact Matrix & Verification Plan](#6-phased-implementation-roadmap-file-impact-matrix--verification-plan)
7. [Consolidated Research Bibliography & Citations](#7-consolidated-research-bibliography--citations)

---

## 0. Current Project Status & Locked User Decision (`Option A`)

### 0.1 Verified Codebase & Chat Milestone Status (As of 2026-12-24 / ۴ دی ۱۴۰۵)

All functional, data, audio, and photo foundations of **Didban Mozayedeh** are already built, verified, and green prior to this UI & Visual Depth pass:

| Workstream | Current Verified State | Key Artifacts / Files |
| :--- | :--- | :--- |
| **Core 7-Module PWA Prototype** | Complete & verified; original spec untouched (`16,843` bytes) | `project_prototype1.md`, `src/App.tsx`, `src/context/AppContext.tsx` |
| **25 Azar 1405 Pricing & `v3` Iran-Market Catalog** | All 12 vehicles (`920M–2.85B`), 4 auction packs (exact `60%` off, `5/4/3` filters), 8 archive winning bids (`مرداد–آذر ۱۴۰۵`), 4 resales, `۱,۲۰۰,۰۰۰` Setad & `۶۵۰,۰۰۰` video fees, minimal LTR English trim/lot badges + bilingual search, non-destructive `v2 → v3` `localStorage` migration (`CURRENT_STATE_VERSION = 3`) | `src/data/mockData.ts`, `src/utils/pricing.ts`, `src/utils/stateStore.ts`, `src/types/auction.ts` |
| **Realistic Engine Cold-Start Audio** | Zero-white-noise `22,050 Hz` 16-bit mono PCM WAV physical synthesis across 6 profiles (`tu5_smooth`, `xu7p_utility`, `ef7_quick`, `tu5_hatch`, `m13_jumpstart`, `tu5p_modern`) + dynamic 72-bar RMS waveform player | `src/utils/audio.ts`, `src/components/EngineAudioPlayer.tsx` |
| **Matched Car Imagery (`24/24` JPEGs)** | All 24 photos in `public/cars/*.jpg` verified `4:3` `FF D8 FF` JPEGs (`2` authentic originals + `22` freshly AI-generated unbadged `1200×900` documentary photos; **zero Wikimedia or cropped fallbacks remaining**; captions synced) | `public/cars/*.jpg`, `src/data/mockData.ts` |
| **Automated Quality Baseline** | `npm run typecheck` (`tsc -b`, `0` errors), `npm run test:logic` (`14/14` pass), `npm test` (`8/8` pass), `npm run build` (clean `dist/`), live headless Chrome QA (`28/28` checks, `0` errors) | `tests/domain.node.test.ts`, `tests/ui.vitest.test.tsx`, `src/vite-env.d.ts` |
| **UI Research & Visual Option Previews** | 3-track internet research + codebase audit verified (`0` issues) + **12 high-DPI visual comparison boards** generated across Day/Night, Detail/Paywall, Investor SVG/VIP Archive, and 6-Phone Mobile Matrix | `UIImprovments.md`, `design_options_preview.md` |
| **Codebase Edit Status (This Plan)** | **Clean / Unmodified** — `src/`, `tests/`, `public/`, and `package.json` have not yet been modified for the UI overhaul. *(Note: Vite dev server stopped after host restart and will be restarted after execution.)* | Ready for Phase 1 upon approval |

### 0.2 Locked-In Visual Selection & Execution Configuration

The user reviewed the 12 visual comparison boards and explicitly selected **Option A**:

- **Active Visual Direction:** **Option A — Deep Petrol & Burnished Ochre (`پترول عمیق و کهربای سوخته`)**
  - **Primary Default Theme (Daylight Inspection):** Warm Limestone surfaces (`Z0 #f0ede7` → `Z1 #f8f6f2` → `Z2 #fefefc` → `Z3 #ffffff`), authoritative Deep Petrol header chrome (`--surface-chrome: #0c1c21`), Bezold-Brücke rotated Burnished Ochre primary CTAs (`#f4aa23` with `#160b06` ink, `9.78:1` / `Lc +65.6`), dark-anchored Champagne Gold VIP (`#f9cc64` on `#0b1d24`), opaque Signal Crimson urgent countdowns (`#b21823`, `6.67:1` / `Lc -84.4`), and Verified Emerald audio/present cues (`#085840`).
  - **1-Click Companion Theme (Showroom Dark Toggle in `Header`):** Deep Petrol Dark luminance ladder (`Z0 #050b0d` → `Z1 #0b1417` → `Z2 #131f22` → `Z3 #1d2a2e`) with `1px` top specular catchlight rims (`inset 0 1px 0 oklch(1 0 0 / 0.13–0.20)`), warm ochre CTAs (`#f6b12d`), luminous emerald telemetry (`#5de0b0`), and champagne VIP (`#fad575`). Persisted in isolated key `didban_ui_theme_v1` (zero impact on `didban_mozayedeh_state_v1` `v3` data).
  - **Shared 4-Auction CVD-Safe Quartet:** Civic Cobalt `255°` (`دولتی`), Signal Crimson `28°` (`بیمه`), Dashed Impound Plum `332°` (`توقیفی`), Sovereign Jade `182°` (`ستاد اجرایی`) with 4-channel dual-coding (`min ΔE_OK >= 0.126` under Machado-2009 Deuteranopia/Protanopia/Tritanopia).
  - **Execution Scope:** Full cohesive rollout across **Phase 1 (Color Engine, Tokens, Chrome & Contrast/CVD Proof Tests) → Phase 2 (Buyer Journey, Dossier Cards, Acoustic Oscilloscope Deck & Multi-Photo Lightbox) → Phase 3 (Investor SVG Break-Even & Waterfall, VIP Bullet Bars & Blur Bugfix, Resale Anti-Scam & Spread, Full Token Sweep)** followed by all 5 verification gates, refreshed dual-theme screenshots, updated `walkthrough.md`, and live `npm run dev`.
  - **Execution Gate:** **PAUSED — waiting for explicit user `"proceed"` confirmation before editing any code.**

---

## 1. Executive Summary & Grounded Visual Audit

**Didban Mozayedeh** serves two demanding audiences simultaneously inside one Persian RTL web app:
1. **Iranian automotive auction buyers, dealers (دلالان), and body-shop rebuilders (صافکاران)** who inspect time-sensitive lots on mid-range `375px–412px` Android phones in bright outdoor yards and demand institutional, scam-free clarity.
2. **Institutional investors** evaluating the platform's high-margin *"Produce Once, Sell Infinitely"* unit economics (`InvestorSimulator`) and proprietary `WinningBidsView` price-dispersion moat.

A comprehensive read-only audit of all **17 UI/utility source files**, `src/index.css`, `src/utils/audio.ts`, `src/utils/format.ts`, `src/utils/pricing.ts`, `src/utils/stateStore.ts`, `tests/ui.vitest.test.tsx`, and installed `tailwindcss@4.0.9/theme.css` uncovered **11 concrete, measurable visual, ergonomic, and accessibility defects** that currently dilute institutional trust and mobile conversion.

### 1.1 Baseline Codebase Audit Findings

| # | Defect Category | Grounded File & Line Anchors | Measured Failure / Impact |
| :-: | :--- | :--- | :--- |
| **1** | **688+ Hardcoded Color Utilities (Zero Token Architecture)** | All 17 UI/format files + `src/index.css:35-45` (`#f59e0b`, `rgba(15,23,42,0.95)`). Top hotspots: `VehicleDetailView.tsx` (**199**), `InvestorSimulator.tsx` (**83**), `AdminView.tsx` (**76**), `HomeView.tsx` (**61**), `WinningBidsView.tsx` (**49**), `ProfileView.tsx` (**41**), `ResaleShowcaseView.tsx` (**39**), `VehicleCard.tsx` (**23**), `PaymentGatewayModal.tsx` (**22**), `AuthModal.tsx` (**20**), `EngineAudioPlayer.tsx` (**20**), `format.ts` (**19**), `WatermarkedImage.tsx` (**17**), `Header.tsx` (**8**), `BottomNav.tsx` (**4**), `CountdownBadge.tsx` (**3**), `BrandLogo.tsx` (**2**). | Impossible to maintain Daylight/Dark parity, enforce contrast contracts, or shift brand palette without brittle find-and-replace. |
| **2** | **5-Way Amber/Orange Semantic Collision** | (1) Primary CTA & Active Nav: `Header.tsx:53,90`, `HomeView.tsx:515`, `VehicleCard.tsx:157`, `EngineAudioPlayer.tsx:345`, `index.css:36`; (2) VIP Tier & Archive Growth: `Header.tsx:81`, `HomeView.tsx:159`, `WinningBidsView.tsx:76,98,157,234-328`; (3) `impounded` Auction Category: `format.ts:143-146`; (4) Operational Warning / `No-Start`: `EngineAudioPlayer.tsx:100-121`, `VehicleCard.tsx:131-134`, `App.tsx:75`; (5) Countdown / Locked Teaser / Lot Code: `CountdownBadge.tsx:28-29`, `VehicleCard.tsx:58-61,96-101`. | Amber simultaneously means *"Buy now"*, *"VIP luxury"*, *"Impounded yard"*, *"Engine cannot start"*, and *"Lot locked"*, causing visual fatigue and erasing semantic hierarchy. |
| **3** | **Cold `slate` Neutral Clashing with Warm Iranian Yard Photography** | `App.tsx:42` (`bg-slate-50`), `Header.tsx:31` (`bg-slate-900`), `InvestorSimulator.tsx:55`, `WinningBidsView.tsx:73`, `tailwindcss@4.0.9/theme.css` (`slate` sits at cold blue-indigo `H = 248°–265°`, `C = 0.042` on `slate-900/950`). | Sterile blue-steel chrome clashes harshly against warm sunlit Iranian outdoor asphalt, dust, and car exteriors; dark panels look flat with zero tonal ladder or top specular rim. |
| **4** | **Urgent `CountdownBadge` Legibility Collapse Over Photos** | `CountdownBadge.tsx:28` (`bg-orange-500/15 text-orange-700 border-orange-300`), mounted over `VehicleCard.tsx:77` (immediately active on all 3 `auc-gov-elec` cars at `15.5h < 24h`). | Composited over mid-silver Iranian sedan (`#64748b` → `#6c5a4f`): **WCAG `1.26:1` / APCA `Lc 0.0`** (completely invisible). Over dark vehicle/asphalt (`#1e293b` → `#3c2e24`): **WCAG `2.52:1` / APCA `Lc -21.8`** (unreadable). Over white hood (`#fff` → `#fde6d8`): **WCAG `3.83:1` / APCA `Lc +54.9`** (borderline at `11px`). |
| **5** | **`WinningBidsView` Mobile `blur-sm` Bug & 3-Col Cramping** | `WinningBidsView.tsx:241-258` wraps the entire 3-column mobile price grid in `blur-sm`. | **Bugs:** Public `قیمت پایه` (the exact cognitive anchor that drives VIP conversion!) AND the `ویژه VIP` lock badge itself are blurred out on mobile; `grid-cols-3` crams 10-digit Toman strings (`۲٬۶۸۰٬۰۰۰٬۰۰۰ تومان`) into `~95px` columns on `375px` viewports; KPI card omits min–max growth spread (`+۲۳/۹٪` to `+۳۹/۳٪`). |
| **6** | **Wasted Mid-Range Android GPU `backdrop-filter` Budget** | `BottomNav.tsx:19` (`bg-white/95 backdrop-blur-md`), `WatermarkedImage.tsx` (`backdrop-blur-sm` × 3 pills + `backdrop-blur-[1px]` × 4–9 fallback stamps + `blur-lg`). | `12px` Gaussian blur behind **95%-opaque white** is visually invisible while forcing per-frame GPU texture readbacks over scrolling thumbnails—dropping frame rates to `20–35fps` on Mali-G57 / Adreno 610 phones. |
| **7** | **Missing `tabular-nums` & Zero Visual Data Storytelling** | `InvestorSimulator.tsx` (all 6 slider outputs, Net Profit hero, Gross Margin, pricing cards), `WinningBidsView.tsx` (`avgGrowth`, `basePrice`, `winningPrice`, `growthPercent`), `VehicleCard.tsx:145`, `PaymentGatewayModal.tsx:100`. | Proportional digits jitter horizontally while dragging sliders; `InvestorSimulator` has no Break-Even curve or Revenue-to-Profit waterfall; `WinningBidsView` lacks shared-scale dispersion bars. |
| **8** | **Peak-Anxiety Red Checkout Checkbox & Low-Contrast Disabled CTA** | `VehicleDetailView.tsx:637` (`border-rose-200 bg-rose-50/70`) & `VehicleDetailView.tsx:653` (disabled CTA `disabled:bg-slate-200 disabled:text-slate-400`), `ProfileView.tsx:179`. | Per Baymard Institute, styling a pre-error legal clickwrap box in alarm-red spikes abandonment at peak payment anxiety; per NN/g, pale `slate-400` on `slate-200` creates a contrast failure and dead-end perception. |
| **9** | **Missing Divar-Style Anti-Deposit-Scam Guardrail & Hidden Resale Spread** | `ResaleShowcaseView.tsx:180-196` (phone reveal lacks buyer warning; legal notice only exists inside the *seller* creation modal), missing markup delta calculation, `text-xs` (`12px`) unformatted `type="number"` inputs (`ResaleShowcaseView`, `VehicleDetailView`, `AdminView`). | Exposes buyers to Iran's #1 automotive marketplace fraud vector (بیعانه scams), hides buyer margin math (`askingPrice - auctionWinPrice`), and triggers Safari/iOS auto-zoom on `< 16px` mobile inputs. |
| **10** | **Unlabeled `EngineAudioPlayer` Waveform & `10fps` Playhead** | `EngineAudioPlayer.tsx:98-430` vs. `src/utils/audio.ts:64-287,457` (`primeEnd=0.22s`, `crankDurationSec=0.95–2.30s`, `rev1StartSec≈5.7–6.05s`, `rev2StartSec≈10.35–10.65s`). | Synthesizes 4 rich physical cold-start phases yet renders 72 unlabeled bars, no dB gridlines, `100ms` (`10fps`) `setInterval` stutter, tiny `12px` scrubber thumb, and no bridge CTA inside `no_permission` to request custom video. |
| **11** | **Mobile Fold Burying, Single-Photo Lightbox & Zero Motion System** | `HomeView.tsx:134-385` (~1,500px scroll before first `VehicleCard` on `375px`), `WatermarkedImage.tsx:266,281` (no Next/Prev/swipe in lightbox; hides phone deterrence pill on `< sm`), `App.tsx` (abrupt modal/tab snaps, no `prefers-reduced-motion`). | Hurts mobile discovery, forces 4 open/close cycles to inspect 4 photos, weakens Telegram leak deterrence on phones, and makes high-value modals feel abrupt. |

---

## 2. Perceptual Color Algorithm (`OKLCH` + `APCA-W3` + `WCAG 2.1` + `Machado-2009 CVD`)

Rather than hand-picking hex codes by eye, Didban Mozayedeh adopts a **deterministic, unit-tested perceptual color engine** (`src/utils/colorSystem.ts`) compiled into Tailwind CSS v4 `@theme inline` tokens. Every foreground/background pair and every categorical badge is mathematically proven across **four simultaneous criteria**:
1. **W3C CSS Color 4 Gamut Integrity** (`0` unmapped sRGB channel clips; optional Display P3 expansion).
2. **WCAG 2.1 Legal Compliance** (`>= 4.5:1` AA / `>= 7.0:1` AAA / `>= 3.0:1` non-text).
3. **APCA-W3 `0.0.98G-4g` Perceptual Readability** calibrated with a `+5 Lc` safety buffer for cursive Persian `Vazirmatn` glyphs.
4. **Machado, Oliveira & Fernandes (2009) Dichromacy Resilience** (`>= 6.0× JND` worst-case separation across Deuteranopia, Protanopia, and Tritanopia).

```mermaid
flowchart LR
  A["Brand Seed Hues and L Steps (OKLCH + Bell-Curve Neutrals)"] --> B["Bezold-Brucke Hue Curve (Ochre/Gold H_ochre)"]
  B --> C["W3C CSS Color 4 Gamut Clamp (sRGB Base + P3 Boost)"]
  C --> D["Dual-Gate Contrast Solver (WCAG 2.1 + APCA 0.0.98G-4g)"]
  D --> E["Machado-2009 CVD Audit (Protan / Deutan / Tritan)"]
  E --> F["Tailwind v4 @theme inline (Daylight + Dark Showroom)"]
  E --> G["Automated CI Proof (tests/colorSystem.node.test.ts)"]
```

### 2.1 Why APCA (`0.0.98G-4g`) Complements WCAG 2.1

WCAG 2.1's symmetric ratio `(Y1 + 0.05) / (Y2 + 0.05)` ignores **polarity** (light-on-dark vs. dark-on-light eye adaptation), **nonlinear lightness compression** (Stevens' power law), and **spatial frequency** (stroke thickness & size). Running exact **APCA-W3 `0.0.98G-4g`** (verified against official Myndex reference vectors: `#000/#fff = +106.0`, `#fff/#000 = -107.9`, `#888/#fff = +63.1`, `#fff/#888 = -68.5`) exposes five concrete traps in the existing codebase:

| Foreground / Background Pair | WCAG 2.1 Ratio | APCA `Lc` (`0.0.98G-4g`) | Perceptual Engineering Diagnosis |
| :--- | :---: | :---: | :--- |
| **`#ffffff` on `orange-600` (`#ea580c`)** | `3.56:1` (**FAIL AA**) | **`-67.6` (PASS CTA/Bold)** | **Orange Button Paradox:** WCAG rejects the *significantly more legible* crisp white-on-orange button... |
| **`slate-950` on `orange-600` (`#ea580c`)** | `5.67:1` (**PASS AA**) | **`+41.8` (FAIL UI/Text)** | ...while falsely passing the *far harder to read* dark-on-orange button! |
| **`slate-950` on `amber-500` (`#f59e0b`)** *(current CTA)* | `9.39:1` *(claims AAA)* | **`+62.0`** *(borderline small)* | Safe at `14px bold`, tight at `11–12px` Persian labels; nowhere near true AAA. |
| **`amber-500` on `slate-900` (`#0f172a`)** *(current dark accent)* | `8.31:1` *(claims AAA)* | **`-59.3`** *(below `Lc 60`)* | Inflated by WCAG's dark-mode symmetric-luminance bias; below fluent UI contrast. |
| **`slate-500` on `slate-950` (`#020617`)** *(dark muted copy)* | `4.24:1` *(near AA)* | **`-28.5` (ILLEGIBLE)** | Classic WCAG dark-mode false-pass; dark-on-dark collapses perceptually on dimmed phones. |

#### Calibrated Persian `Vazirmatn` APCA `|Lc|` & Dual WCAG 2.1 Thresholds

Because Persian/Arabic script is cursive with dense horizontal ligatures, small interior counters (`ف`, `ق`, `ه`, `م`), and diacritic dot clusters (`ب / پ / ت / ث`), small Persian typography (`11–13px`) has higher spatial frequency than Latin at equal pixel sizes. Applying Myndex APCA Bronze/Silver lookup tables with a **`+5 Lc` cursive legibility margin**:

| Didban UI Role | `Vazirmatn` Size / Weight | Min APCA `\|Lc\|` | Preferred `\|Lc\|` | Dual WCAG 2.1 Floor |
| :--- | :--- | :---: | :---: | :---: |
| **Primary Body & Legal Disclaimers** | `14–16px` / `400–500` | **`75`** | **`90+`** | `>= 7.0:1` (AAA) |
| **Secondary Copy & Technical Descriptions** | `12–14px` / `400–500` | **`75`** | **`80+`** | `>= 4.5:1` (AA) |
| **Compact Badges, Chips & Pill Labels** | `11–12px` / `700` *(never `800`)* | **`72`** *(+5 Persian buffer)* | **`75+`** | `>= 4.5:1` (AA) |
| **CTA Button Text & Active Navigation** | `13–14px` / `700` | **`62`** | **`68+`** | `>= 4.5:1` (AA) |
| **Muted Metadata, Captions & Timestamps** | `11–12px` / `500–600` | **`60`** | **`65+`** | `>= 4.5:1` (AA) |
| **Hero Headlines & Large KPI Numerals** | `24–36px` / `700–800` (`tnum`) | **`45`** | **`60+`** | `>= 3.0:1` (AA Large) |
| **Icons, Borders, Sliders & Chart Axes** | Non-text UI strokes (`>= 1.5px`) | **`30–45`** | **`45`** | `>= 3.0:1` (SC 1.4.11) |
| **Disabled Controls & Decorative Dividers** | Non-essential / inert chrome | **`15`** | `15–25` | Exempt *(except Checkout CTA: keep `>= 45`)* |

> **Key Dark-Mode Discovery:** On a `Z2` dark card (`L ≈ 0.22`), WCAG passes muted gray text at `L = 0.66` (`5.7:1`), yet APCA collapses to `-43`! Our dual-gate solver automatically lifts dark secondary copy to `L ≈ 0.85` (`Lc -75+`) and muted metadata to `L ≈ 0.77` (`Lc -60+`), ensuring effortless reading on low-brightness OLED/LCD screens.

### 2.2 Mathematical Specification: Neutrals, Bezold-Brücke Gold & Gamut Clamping

#### A. Bell-Curve Tinted Neutral Chroma Function
Inspired by Material Design 3 HCT (`Chroma 4–8`), Radix Colors 12-Step (Sand/Slate), and Tailwind v4's `stone` scale, neutral chroma MUST follow a **smooth bell curve**—peaking slightly in mid-tones (`L ≈ 0.50`) and tapering near white (`Z2` cards) and deep darks (`Z0` wells) so surfaces stay clean and vehicle paintwork stays true:

```text
C_neutral(L; C_max, p) = C_max * (4 * L * (1 - L))^p
  where:
    Daylight Warm Limestone (H = 82°): C_max = 0.0195, p = 0.50
      -> Z2 (L = 0.996): C = 0.0025 -> 0.002  (crisp warm paper, zero yellow cast)
      -> Z1 (L = 0.974): C = 0.0062 -> 0.006  (subtle gallery limestone canvas)
      -> Z0 (L = 0.946): C = 0.0088 -> 0.009  (tactile recessed input/track well)
    Dark Showroom Petrol (H = 218°):   C_max = 0.025, p = 1.00
      -> Z0 (L = 0.145): C = 0.0124 -> 0.012  (never pure #000000; eliminates OLED smear)
      -> Z1 (L = 0.185): C = 0.0151 -> 0.015  (canvas floor)
      -> Z2 (L = 0.228): C = 0.0176 -> 0.018  (raised card, +0.043 L step)
      -> Z3 (L = 0.276): C = 0.0200 -> 0.020  (floating modal/header, +0.048 L step)
```

#### B. Bezold-Brücke Warm-Gold / Ochre Hue-Rotation Curve
Although OKLCH eliminates CIELAB's blue-to-purple drift, human color appearance exhibits the **Bezold-Brücke hue shift**: constant-hue yellow-gold (`H ≈ 80–90°`) turns muddy olive/khaki as lightness drops. Verified directly in `tailwindcss@4.0.9/theme.css`, Tailwind's `amber` scale rotates hue counter-clockwise by **50.1°** from `amber-50` (`95.3°`) to `amber-950` (`45.6°`).

For Didban's Burnished Ochre & Gold tokens, `src/utils/colorSystem.ts` applies a smooth **logistic hue-rotation curve**:

```text
H_ochre(L) = H_dark + (H_light - H_dark) / (1 + exp(-k * (L - L_0)))
  where: H_dark = 46°, H_light = 92°, L_0 = 0.72, k = 9.5
```

**Verified Perceptual Comparison (Constant `H = 84°` vs. Logistic `H_ochre(L)`):**

| OKLCH `L` | Constant `H = 84°` (Naive) | Visual Verdict | Rotated `H_ochre(L)` | Visual Verdict |
| :---: | :---: | :--- | :---: | :--- |
| **`0.84`** | `#f5c252` | Bright gold | `80.9°` → **`#f9c053`** | Bright champagne gold |
| **`0.70`** | `#c7950f` | Flat mustard | `66.8°` → **`#dc890f`** | Burnished ochre |
| **`0.61`** | `#a67c0b` | **Olive-mud (FAIL)** | `58.0°` → **`#c1690a`** | **Rich bronze** |
| **`0.52`** | `#856307` | **Dirty khaki (FAIL)** | `52.0°` → **`#a24e06`** | **Metallic copper-ochre** |
| **`0.43`** | `#664b04` | **Army drab (FAIL)** | `48.8°` → **`#7e3909`** | **Deep saddle-copper** |
| **`0.34`** | `#493402` | **Swamp brown (FAIL)** | `47.2°` → **`#5a2709`** | **Espresso-bronze** |

#### C. Pure TypeScript Specification for `src/utils/colorSystem.ts`

Below is the exact zero-dependency mathematical core (Björn Ottosson exact `M1`/`M2` Oklab matrices with `< 1e-7` roundtrip accuracy, W3C CSS Color 4 binary-search gamut clamp at `deltaEOK <= 0.02` JND, WCAG 2.1 + APCA `0.0.98G-4g`, dual-gate lightness solver, and Machado-2009 dichromacy simulation):

```ts
// src/utils/colorSystem.ts (Architecture Specification)
export interface Oklch { l: number; c: number; h: number }
export interface Rgb { r: number; g: number; b: number } // normalized [0, 1]
export type Gamut = 'srgb' | 'p3';
export type CvdType = 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia';

// APCA-W3 0.0.98G-4g exact normative constants (Andrew Somers / Myndex)
const APCA = {
  mainTRC: 2.4,
  sRco: 0.2126729, sGco: 0.7151522, sBco: 0.0721750,
  blkThrs: 0.022, blkClmp: 1.414, deltaYmin: 0.0005,
  normBG: 0.56, normTXT: 0.57, revBG: 0.65, revTXT: 0.62,
  scaleBoW: 1.14, scaleWoB: 1.14, loClip: 0.1,
  loBoWoffset: 0.027, loWoBoffset: 0.027,
} as const;

export function bellCurveNeutralChroma(l: number, cMax: number, power = 0.50): number {
  const clampedL = Math.max(0, Math.min(1, l));
  return cMax * Math.pow(4 * clampedL * (1 - clampedL), power);
}

export function bezoldBruckeOchreHue(l: number): number {
  const hDark = 46;
  const hLight = 92;
  const l0 = 0.72;
  const k = 9.5;
  return hDark + (hLight - hDark) / (1 + Math.exp(-k * (l - l0)));
}

export function oklchToLinearSrgb({ l, c, h }: Oklch): Rgb {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;

  const L = l_ * l_ * l_;
  const M = m_ * m_ * m_;
  const S = s_ * s_ * s_;

  return {
    r: +4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    g: -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    b: -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S,
  };
}

export function linearSrgbToDisplayP3(rgb: Rgb): Rgb {
  return {
    r: 0.8224621 * rgb.r + 0.1775380 * rgb.g + 0.0000000 * rgb.b,
    g: 0.0331941 * rgb.r + 0.9668058 * rgb.g + 0.0000000 * rgb.b,
    b: 0.0170827 * rgb.r + 0.0723974 * rgb.g + 0.9105199 * rgb.b,
  };
}

function inUnitGamut({ r, g, b }: Rgb, eps = 1e-6): boolean {
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/** W3C CSS Color 4 binary-search chroma clamping at constant (L, H) */
export function clampOklchToGamut(color: Oklch, gamut: Gamut = 'srgb'): Oklch {
  const test = (c: number) => {
    const lin = oklchToLinearSrgb({ l: color.l, c, h: color.h });
    return inUnitGamut(gamut === 'p3' ? linearSrgbToDisplayP3(lin) : lin);
  };
  if (test(color.c)) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) * 0.5;
    if (test(mid)) lo = mid; else hi = mid;
  }
  return { l: color.l, c: lo, h: color.h };
}

export function srgbEncode(v: number): number {
  const c = Math.max(0, Math.min(1, v));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function wcagContrastRatio(fg: Oklch, bg: Oklch): number {
  const lum = (o: Oklch) => {
    const lin = oklchToLinearSrgb(clampOklchToGamut(o, 'srgb'));
    return 0.2126 * Math.max(0, lin.r) + 0.7152 * Math.max(0, lin.g) + 0.0722 * Math.max(0, lin.b);
  };
  const l1 = lum(fg);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function apcaContrastLc(txt: Oklch, bg: Oklch): number {
  const yOf = (o: Oklch) => {
    const lin = oklchToLinearSrgb(clampOklchToGamut(o, 'srgb'));
    const r = srgbEncode(lin.r), g = srgbEncode(lin.g), b = srgbEncode(lin.b);
    let y = APCA.sRco * Math.pow(r, APCA.mainTRC)
          + APCA.sGco * Math.pow(g, APCA.mainTRC)
          + APCA.sBco * Math.pow(b, APCA.mainTRC);
    if (y < APCA.blkThrs) y += Math.pow(APCA.blkThrs - y, APCA.blkClmp);
    return y;
  };
  const txtY = yOf(txt);
  const bgY = yOf(bg);
  if (Math.abs(bgY - txtY) < APCA.deltaYmin) return 0;

  let sapc = 0;
  if (bgY > txtY) {
    sapc = (Math.pow(bgY, APCA.normBG) - Math.pow(txtY, APCA.normTXT)) * APCA.scaleBoW;
    return sapc < APCA.loClip ? 0 : (sapc - APCA.loBoWoffset) * 100;
  } else {
    sapc = (Math.pow(bgY, APCA.revBG) - Math.pow(txtY, APCA.revTXT)) * APCA.scaleWoB;
    return sapc > -APCA.loClip ? 0 : (sapc + APCA.loWoBoffset) * 100;
  }
}

/** Dual-Gate Lightness Bisection Solver: guarantees BOTH WCAG 2.1 AND APCA Lc */
export function ensureAccessibleInk(
  hue: number,
  targetChroma: number,
  bg: Oklch,
  opts: { minWcag: number; minLc: number; gamut?: Gamut }
): Oklch {
  const gamut = opts.gamut ?? 'srgb';
  const preferDarkText = bg.l > 0.55;
  let lo = preferDarkText ? 0.12 : bg.l;
  let hi = preferDarkText ? bg.l : 0.985;
  let best = clampOklchToGamut({ l: preferDarkText ? 0.12 : 0.985, c: targetChroma, h: hue }, gamut);

  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) * 0.5;
    const candidate = clampOklchToGamut({ l: mid, c: targetChroma, h: hue }, gamut);
    const passes =
      wcagContrastRatio(candidate, bg) >= opts.minWcag &&
      Math.abs(apcaContrastLc(candidate, bg)) >= opts.minLc;

    if (passes) {
      best = candidate;
      if (preferDarkText) lo = mid; else hi = mid; // stay as close to target lightness as safe
    } else {
      if (preferDarkText) hi = mid; else lo = mid;
    }
  }
  return best;
}
```

#### D. Progressive Display P3 & Critical Tailwind CSS v4 `@theme inline` Architecture

1. **Mandatory Tailwind v4 `@theme inline` + `@custom-variant dark` Pattern:**
   In Tailwind CSS v4.0.9, declaring `@theme { --color-canvas: var(--surface-z1); }` statically inlines tokens and **breaks runtime `.dark` class switching** as well as `color-mix()` opacity modifiers (`bg-z2/80`). Instead, define runtime custom properties in `:root` and `.dark` and map them through **`@theme inline`**:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

:root {
  /* sRGB hex fallback for pre-Chrome 111 Android WebViews, overridden by oklch() below */
  --surface-z0: #f0ede7;
  --surface-z1: #f8f6f2;
  --surface-z2: #fefefc;
  --surface-z3: #ffffff;       /* Floating modals, tooltips, popovers */
  --surface-chrome: #0c1c21;   /* Dark-anchored Daylight Header & BrandLogo bar */
  --cta-primary: #f4aa23;
}

@supports (color: oklch(0 0 0)) {
  :root {
    --surface-z0: oklch(0.946 0.009 82);
    --surface-z1: oklch(0.974 0.006 82);
    --surface-z2: oklch(0.996 0.002 82);
    --surface-z3: oklch(1 0 0);
    --surface-chrome: oklch(0.215 0.024 218);
    --cta-primary: oklch(0.790 0.158 76);
  }
  .dark {
    --surface-z0: oklch(0.145 0.012 218);
    --surface-z1: oklch(0.185 0.015 218);
    --surface-z2: oklch(0.228 0.018 218);
    --surface-z3: oklch(0.276 0.020 218);
    --surface-chrome: oklch(0.276 0.020 218);
    --cta-primary: oklch(0.805 0.156 78);
  }
}

/* Progressive Display P3 headroom (+15%–24% chroma on OLED / iPhone / modern Android) */
@media (color-gamut: p3) {
  @supports (color: oklch(0 0 0)) {
    :root { --cta-primary: oklch(0.790 0.188 76); }
    .dark { --cta-primary: oklch(0.805 0.186 78); }
  }
}

@theme inline {
  --color-z0: var(--surface-z0);
  --color-z1: var(--surface-z1);
  --color-z2: var(--surface-z2);
  --color-z3: var(--surface-z3);
  --color-chrome: var(--surface-chrome);
  --color-cta: var(--cta-primary);
}
```

### 2.3 Color-Vision Deficiency (CVD) Resilient 4-Auction Semantic System

#### Computational Audit of Naive Equal-Lightness Hues (`254° / 18° / 302° / 158°`)
Simulating full dichromacy (`severity = 1.0`) using **Machado, Oliveira & Fernandes (2009)** linear sRGB matrices proves that naive equal-lightness category dots (`L = 0.52, C = 0.14`) and pastel backgrounds (`L = 0.92, C = 0.045`) suffer **three catastrophic `< 2 JND` collapses** (`1 JND = 0.02 ΔE_OK`):

| Vision Model | Naive Equal-`L` Dots (`254/18/302/158`) Min `ΔE_OK` | Colliding Pair & Dichromat Appearance | Naive Soft BG (`L=0.92`) Min `ΔE_OK` |
| :--- | :---: | :--- | :---: |
| **Normal** | `0.114` (`5.7 JND`) | `gov(254)` vs `imp(302)` | `0.035` |
| **Deuteranopia** *(~5% of men)* | **`0.019` (`0.95 JND` — FAIL!)** | `ins(18)` `#756c47` vs `set(158)` `#6f6950` (**identical olive-gray!**) AND `gov(254)` vs `imp(302)` = `0.029` (**blue-purple collapse!**) | **`0.003` (`0.15 JND` — PIXEL IDENTICAL!)** |
| **Protanopia** *(~1.3% of men)* | **`0.041` (`2.0 JND` — FAIL)** | `gov(254)` `#4370ba` vs `imp(302)` `#3364ae` (**blue-purple collapse!**) | **`0.014` (`0.7 JND` — FAIL!)** |
| **Tritanopia** | **`0.036` (`1.8 JND` — FAIL)** | `gov(254)` `#007c87` vs `set(158)` `#007c71` (**blue-green collapse!**) | **`0.011` (`0.55 JND` — FAIL!)** |

#### Upgraded 4-Rung Lightness-Staggered System (`255° / 28° / 332° / 182°`) + 4-Channel Dual-Coding
Inspired by **Okabe-Ito** and **Paul Tol Bright** qualitative palettes—while **reserving Gold/Ochre exclusively for CTA & VIP**—we assign four distinct hues AND a deliberate **4-rung Lightness staircase** (`L_dot = 0.34 / 0.43 / 0.56 / 0.63` Daylight; `0.52 / 0.64 / 0.68 / 0.78` Dark) plus mandatory **4-channel dual-coding (Hue + Lightness Offset + Lucide Glyph + Border/Shape Geometry)**:

- **Verified Machado (2009) Worst-Case Separation (Upgraded vs. Naive):**
  - **Normal:** `min ΔE_OK = 0.187` Daylight / `0.217` Dark (**`9.4–10.8× JND`**)
  - **Deuteranopia:** `min ΔE_OK = 0.126` Daylight (**`6.6×` better** than `0.019`!) / `0.140` Dark (**`7.0× JND`**)
  - **Protanopia:** `min ΔE_OK = 0.162` Daylight (**`4.0×` better** than `0.041`!) / `0.204` Dark (**`10.2× JND`**)
  - **Tritanopia:** `min ΔE_OK = 0.198` Daylight (**`5.5×` better** than `0.036`!) / `0.142` Dark (**`7.1× JND`**)

| Auction Category (`AUCTION_TYPE_META`) | Hue & Staggered Dot `L` | Daylight (`bg` / `fg` / `dot` — 100% sRGB) | Daylight `W` / `Lc` | Dark Showroom (`bg` / `fg` / `dot` — 100% sRGB) | Dark `W` / `Lc` | Mandatory 4-Channel Dual-Coding |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **`governmental`** *(دولتی / سازمانی)* | `H = 255°` (Mid-Dark `L = 0.43`) | `oklch(0.935 0.030 255)` `#ddebfe`<br/>`oklch(0.365 0.118 255)` `#023d7a`<br/>`oklch(0.430 0.140 255)` `#024e9a` | `8.89:1`<br/>`Lc +81.6` | `oklch(0.270 0.052 255)` `#14273f`<br/>`oklch(0.870 0.064 252)` `#b6d8fe`<br/>`oklch(0.640 0.155 254)` `#408ee7` | `10.21:1`<br/>`Lc -77.5` | `Landmark` icon + solid `1px` architectural tag (`rounded-md`) |
| **`insurance`** *(بیمه — تصادفی)* | `H = 28°` (Mid-Bright `L = 0.56`) | `oklch(0.940 0.028 28)` `#fee5e1`<br/>`oklch(0.430 0.162 28)` `#951513`<br/>`oklch(0.560 0.205 28)` `#d22824` | `7.32:1`<br/>`Lc +75.9` | `oklch(0.280 0.068 28)` `#451915`<br/>`oklch(0.875 0.066 30)` `#ffc6bc`<br/>`oklch(0.680 0.195 29)` `#f95c4c` | `10.03:1`<br/>`Lc -76.6` | `ShieldAlert` icon + `border-s-[3px]` thick accent edge (`rounded-full`) |
| **`impounded`** *(توقیفی / پارکینگ)* | `H = 332°` (Darkest `L = 0.34`) | `oklch(0.915 0.036 332)` `#f2dbee`<br/>`oklch(0.340 0.118 332)` `#591952`<br/>`oklch(0.340 0.118 332)` `#591952` | `9.57:1`<br/>`Lc +80.1` | `oklch(0.250 0.058 332)` `#31162e`<br/>`oklch(0.865 0.088 332)` `#f6beed`<br/>`oklch(0.520 0.160 332)` `#9b3e91` | `10.48:1`<br/>`Lc -75.3` | `ParkingSquare` (or `KeyRound`) icon + **`border-dashed`** pill (unmistakable even in grayscale!) |
| **`setad`** *(ستاد اجرایی)* | `H = 182°` (Lightest `L = 0.63`) | `oklch(0.955 0.032 182)` `#daf8f2`<br/>`oklch(0.385 0.068 182)` `#024f46`<br/>`oklch(0.630 0.112 182)` `#069f8e` | `8.40:1`<br/>`Lc +83.3` | `oklch(0.275 0.045 182)` `#062f29`<br/>`oklch(0.875 0.088 182)` `#91e9da`<br/>`oklch(0.780 0.122 182)` `#44d1bd` | `10.34:1`<br/>`Lc -80.0` | `Scale` (or `BadgeCheck`) icon + double-ring dot indicator (`rounded-full`) |

> **Decoupling `getPartAvailabilityMeta` (`src/utils/format.ts:158`):** Part availability stays strictly decoupled from both the 4 auction categories and Ochre/VIP: `present` = Verified Emerald (`H = 166°`, `CheckCircle2`), `missing` = Signal Crimson (`H = 25°`, `XCircle`), `unverified` = Neutral Limestone Slate (`HelpCircle`).

---

### 2.4 Selected Implementation Palette (`Option A`) & Archived Reference Presets (`B` / `C`)

Every single token below has been computationally verified with **zero sRGB gamut clipping** and **100% pass across BOTH WCAG 2.1 AA/AAA and APCA `Lc` floors**, with Display P3 chroma headroom (`P3 C`) documented where applicable.

#### Option A: **Deep Petrol & Burnished Ochre** *(SELECTED & LOCKED IMPLEMENTATION TARGET)*
*Institutional Editorial + Warm Iranian Yard Photography Harmony.* Warm Limestone Daylight (`H = 82°`) paired with authoritative Deep Petrol (`H = 218°`), Bezold-Brücke rotated Burnished Ochre CTAs (`H = 76° → 52°`), dark-anchored Champagne Gold VIP (`H = 86°`), and opaque Signal Crimson urgent pills (`H = 25°`). Completely eliminates the 5-way Amber collision.

| Semantic Token | Daylight OKLCH (sRGB Hex) | Daylight `W` / `Lc` | Dark Showroom OKLCH (sRGB Hex) | Dark `W` / `Lc` |
| :--- | :--- | :---: | :--- | :---: |
| `--surface-z0` *(Recessed Well)* | `oklch(0.946 0.009 82)` `#f0ede7` | — | `oklch(0.145 0.012 218)` `#050b0d` | — |
| `--surface-z1` *(Canvas)* | `oklch(0.974 0.006 82)` `#f8f6f2` | — | `oklch(0.185 0.015 218)` `#0b1417` | — |
| `--surface-z2` *(Card)* | `oklch(0.996 0.002 82)` `#fefefc` | — | `oklch(0.228 0.018 218)` `#131f22` | — |
| `--surface-z3` *(Floating Modals / Tooltips)* | `oklch(1 0 0)` `#ffffff` | — | `oklch(0.276 0.020 218)` `#1d2a2e` | — |
| `--surface-chrome` *(Dark Header / Logo Bar)* | `oklch(0.215 0.024 218)` `#0c1c21` | `16.70:1` / `-103.2` *(on_petrol)* | `oklch(0.276 0.020 218)` `#1d2a2e` *(shares Z3)* | — |
| `--ink-primary` *(on Z2)* | `oklch(0.210 0.020 218)` `#0d1b1e` | `17.45:1` / `+103.6` | `oklch(0.948 0.007 82)` `#f0ede9` | `14.52:1` / `-94.8` |
| `--ink-secondary` *(on Z2)* | `oklch(0.435 0.014 218)` `#495356` | `7.80:1` / `+86.6` | `oklch(0.855 0.011 210)` `#c8d1d3` | `10.91:1` / `-76.1` |
| `--ink-muted` *(on Z2)* | `oklch(0.525 0.011 215)` `#646c6e` | `5.31:1` / `+76.0` | `oklch(0.770 0.012 215)` `#acb6b9` | `8.19:1` / `-60.3` |
| `--brand-primary` / `--on-brand` | `oklch(0.370 0.062 215)` `#084854` / `#fbfaf7` | `9.77:1` / `-94.1` | `oklch(0.855 0.132 83)` `#f9c761` *(accent ink)* | `10.78:1` / `-75.5` |
| `--cta-ochre` / `--cta-ink` | `oklch(0.790 0.158 76)` `#f4aa23` / `oklch(0.165 0.022 50)` `#160b06` *(P3 `0.191`)* | `9.78:1` / `+65.6` | `oklch(0.805 0.156 78)` `#f6b12d` / `oklch(0.160 0.022 50)` `#150a05` | `10.40:1` / `+68.4` |
| `--cta-text-link` *(on Z2)* | `oklch(0.515 0.128 52)` `#9f4e0a` *(H_rot)* | `5.83:1` / `+78.2` | `oklch(0.855 0.132 83)` `#f9c761` | `10.78:1` / `-75.5` |
| `--vip-bg` / `--vip-gold` | `oklch(0.220 0.028 224)` `#0b1d24` / `oklch(0.865 0.132 86)` `#f9cc64` | `11.38:1` / `-77.8` | `Z2` / `oklch(0.885 0.122 89)` `#fad575` | `11.95:1` / `-81.8` |
| `--warn-bg` / `--warn-ink` *(No-Start)* | `oklch(0.955 0.036 78)` `#feeed6` / `oklch(0.445 0.102 50)` `#7f4017` | `6.92:1` / `+77.9` | `oklch(0.275 0.048 55)` / `oklch(0.855 0.132 83)` | `> 7.5:1` / `-72+` |
| `--urgent-bg` / `--urgent-ink` | `oklch(0.490 0.185 25)` `#b21823` / `oklch(0.988 0.005 80)` `#fdfbf7` | `6.67:1` / `-84.4` | `oklch(0.525 0.195 26)` `#c22026` / `#fdfbf9` | `5.80:1` / `-81.0` |
| `--ok-bg` / `--ok-ink` *(Audio/Present)* | `oklch(0.945 0.032 166)` `#daf4e8` / `oklch(0.410 0.082 166)` `#085840` | `7.29:1` / `+78.6` | `Z2` / `oklch(0.820 0.135 166)` `#5de0b0` | `10.24:1` / `-72.7` |

#### Option B: **Persian Cobalt-Teal & Brushed Copper** *(Archived Reference Preset)*
*Solves the Orange Button Paradox completely.* Travertine Warm Alabaster (`H = 74°`) + Persian Lapis-Cobalt Chrome (`H = 254°`) + Turquoise-Teal Data Accent (`H = 192°`) + **Hammered Copper CTA (`H = 43°, L = 0.525`)** whose crisp ivory ink passes **both WCAG `5.62:1` AND APCA `Lc -81.4`**.

| Semantic Token | Daylight OKLCH (sRGB Hex) | Daylight `W` / `Lc` | Dark OKLCH (sRGB Hex) | Dark `W` / `Lc` |
| :--- | :--- | :---: | :--- | :---: |
| `--surface-z0` / `z1` / `z2` / `z3` | `0.944 0.007 74` `#efece7` / `0.972 0.005 74` `#f8f5f2` / `0.996 0.002 74` `#fffefc` / `1 0 0` `#ffffff` | — | `0.148 0.016 255` `#070b11` / `0.188 0.020 255` `#0d141c` / `0.230 0.024 255` `#151e28` / `0.278 0.026 255` `#202935` | — |
| `--surface-chrome` *(Lapis Header Bar)* | `oklch(0.240 0.052 255)` `#0d2037` | `15.90:1` / `-103.1` | `oklch(0.278 0.026 255)` `#202935` *(shares Z3)* | — |
| `--ink-primary` / `sec` / `muted` | `0.215 0.022 252` `#121a23` / `0.440 0.018 252` `#4c535c` / `0.530 0.014 250` `#666d74` | `17.3/103.5` · `7.7/86.1` · `5.2/75.4` | `0.950 0.006 75` `#f1eeea` / `0.855 0.013 248` `#c9d0d8` / `0.772 0.014 248` `#aeb6be` | `14.6/-95.2` · `10.9/-75.9` · `8.2/-60.5` |
| `--brand-cobalt` / `--on-cobalt` | `oklch(0.440 0.138 254)` `#03529c` / `#fdfbf8` *(P3 `0.180`)* | `7.58:1` / `-88.6` | `oklch(0.815 0.095 250)` `#93c8fe` *(link on Z2)* | `9.56:1` / `-68.7` |
| `--cta-copper` / `--cta-ink` | `oklch(0.525 0.148 43)` `#ad460f` / `oklch(0.992 0.003 78)` `#fdfcfa` | **`5.62:1` / `-81.4`** | `oklch(0.780 0.144 60)` `#fa9f4e` / `oklch(0.160 0.022 46)` `#150a06` | `9.39:1` / `+63.4` |
| `--accent-teal` *(Data / Charts)* | `oklch(0.495 0.084 192)` `#04716e` *(P3 `0.114`)* | `5.81:1` / `+78.1` | `oklch(0.840 0.106 192)` `#6ce1dc` *(on Z2)* | `10.77:1` / `-75.7` |
| `--vip-bg` / `--vip-gold` | `oklch(0.220 0.038 260)` `#101b2c` / `oklch(0.865 0.132 86)` `#f9cc64` | `11.45:1` / `-77.9` | `Z2` / `oklch(0.885 0.125 88)` `#fcd472` | `11.91:1` / `-81.7` |
| `--urgent-bg` / `--urgent-ink` | `oklch(0.495 0.190 24)` `#b51425` / `#fdfbf9` | `6.59:1` / `-84.2` | `oklch(0.525 0.195 26)` `#c22026` / `#fdfbf9` | `5.80:1` / `-81.0` |

#### Option C: **Obsidian Showroom Dark-First** *(Archived Reference Preset)*
*Ultra-low-chroma Carbon-Obsidian (`H = 255°, C <= 0.011`) putting 100% visual spotlight on vehicle paintwork.* Paired with high-luminance Saffron-Gold CTAs (`H = 80°`), Electric Cyan acoustic/financial telemetry (`H = 205°`), and an Alabaster Daylight companion (`C <= 0.005`).

| Semantic Token | Dark-First Primary OKLCH (sRGB Hex) | Dark `W` / `Lc` | Daylight Companion OKLCH (sRGB Hex) | Daylight `W` / `Lc` |
| :--- | :--- | :---: | :--- | :---: |
| `--surface-z0` / `z1` / `z2` / `z3` | `0.132 0.007 255` `#06080a` / `0.168 0.008 255` `#0d0f12` / `0.214 0.010 255` `#161a1e` / `0.262 0.011 255` `#21252a` | — | `0.942 0.005 85` `#edece8` / `0.970 0.003 85` `#f6f5f3` / `0.996 0.001 85` `#fefefd` / `1 0 0` `#ffffff` | — |
| `--surface-chrome` *(Obsidian Header Bar)* | `oklch(0.262 0.011 255)` `#21252a` *(shares Z3)* | — | `oklch(0.185 0.009 255)` `#101317` | `17.90:1` / `-104.3` |
| `--ink-primary` / `sec` / `muted` | `0.955 0.004 85` `#f1f0ed` / `0.852 0.008 250` `#cbcfd3` / `0.768 0.009 250` `#afb4b9` | `15.4/-96.8` · `11.2/-75.8` · `8.4/-60.2` | `0.195 0.009 255` `#121519` / `0.435 0.009 255` `#4e5156` / `0.525 0.008 255` `#676b6f` | `18.1/104.1` · `7.8/86.7` · `5.3/76.1` |
| `--cta-gold` / `--cta-ink` | `oklch(0.822 0.154 80)` `#f9b837` / `oklch(0.155 0.018 50)` `#120a06` *(P3 `0.196`)* | `11.12:1` / `+71.5` | `oklch(0.805 0.155 78)` `#f5b12f` / `oklch(0.155 0.018 50)` `#120a06` | `10.47:1` / `+68.4` |
| `--telemetry-cyan` *(Audio/Charts)* | `oklch(0.840 0.106 205)` `#6bdfeb` *(on Z2)* | `11.15:1` / `-75.8` | `oklch(0.475 0.080 210)` `#096875` *(on Z2)* | `6.39:1` / `+80.8` |
| `--vip-platinum` *(VIP Gold)* | `oklch(0.892 0.112 90)` `#f8d882` *(on Z2)* | `12.70:1` / `-83.7` | `oklch(0.865 0.132 86)` `#f9cc64` *(on `--surface-chrome`)* | `11.38:1` / `-77.8` |
| `--urgent-bg` / `--urgent-ink` | `oklch(0.530 0.200 26)` `#c51d24` / `#fdfbf9` | `5.69:1` / `-80.4` | `oklch(0.495 0.195 25)` `#b70d20` / `#fdfbf9` | `6.60:1` / `-84.1` |
| `--ok-ink` *(Recorded/Verified)* | `oklch(0.825 0.140 162)` `#62e2aa` *(on Z2)* | `10.82:1` / `-74.1` | `oklch(0.410 0.082 166)` `#085840` *(on ok_bg)* | `7.29:1` / `+78.6` |

#### Direction Decision Matrix & Recommendation

| Decision Criterion | Option A: Petrol & Ochre *(Recommended)* | Option B: Cobalt-Teal & Copper | Option C: Obsidian Dark-First |
| :--- | :--- | :--- | :--- |
| **Outdoor Yard Readability (`375px` Sun Glare)** | **Best** (Warm Limestone Daylight default) | **Excellent** (Travertine Alabaster default) | Good via Daylight toggle; dark default dims in noon sun |
| **Warm Iranian Car Photo Harmony** | **Best** (Deep Petrol + Warm Limestone) | Very High (Lapis + Warm Travertine) | **Best for Dark Showroom** (Zero chroma cast) |
| **Investor Pitch "Wow" Factor** | High (Daylight editorial + 1-click Petrol Dark) | High (Heritage-tech distinctive identity) | **Highest on Projector / Demo Room** |
| **Brand Continuity from Current Prototype** | Seamless evolution of Dark Chrome + Gold CTA | Moderate shift (Copper ivory-text CTAs) | Direct luxury dark-mode evolution |

> **Locked Decision (2026-12-24):** **Option A (Deep Petrol & Burnished Ochre)** is selected and locked as the Daylight default paired with its **Deep Petrol Showroom Dark** 1-click toggle in `Header`. Options B and C remain archived as verified presets inside `src/utils/colorSystem.ts` for reference/testing without altering the Option A production stylesheets.

---

## 3. Spatial Depth, Light Physics & Mobile GPU Budget

### 3.1 Four-Layer Z-Axis Elevation Grammar

Real physical depth differs fundamentally by lighting mode:
- **Daylight Mode (Josh W. Comeau Chromatic Layered Shadows):** Single-layer black shadows look muddy. Stack **3 shadow passes** (tight contact umbra + mid penumbra + wide ambient diffuse) tinted to the neutral surface hue (`--shadow-tint`).
- **Showroom Dark Mode (Linear UI Redesign + Material Design 3):** Drop shadows disappear against dark backgrounds. Communicate Z-elevation via **monotonically stepped surface luminance** (`+0.036` to `+0.048` OKLCH `L` per tier, never pure `#000000`) plus a razor-thin **`1px` top specular catchlight rim** (`inset 0 1px 0 oklch(1 0 0 / 0.13–0.20)`) simulating overhead showroom lighting.

```css
/* Complete 4-Layer Z-Axis Elevation Grammar (Option A Petrol & Ochre defaults) */
:root {
  --shadow-tint: 215 24% 18%;

  /* Z0: Recessed Well (slider tracks, KPI sub-wells, table headers, input wells, oscilloscope interior) */
  --surface-z0: oklch(0.946 0.009 82);
  --border-z0: oklch(0.25 0.015 218 / 0.09);
  --shadow-z0:
    inset 0 1px 2px hsl(var(--shadow-tint) / 0.09),
    inset 0 0 0 1px hsl(var(--shadow-tint) / 0.04);

  /* Z1: Page Canvas (App shell floor) */
  --surface-z1: oklch(0.974 0.006 82);

  /* Z2: Raised Primary Card (VehicleCard, Simulator panels, WinningBids container) */
  --surface-z2: oklch(0.996 0.002 82);
  --border-z2: oklch(0.25 0.015 218 / 0.08);
  --shadow-z2:
    0 0.5px 1px hsl(var(--shadow-tint) / 0.07),
    0 2px 4px -1px hsl(var(--shadow-tint) / 0.06),
    0 8px 18px -6px hsl(var(--shadow-tint) / 0.08);

  /* Z3: Floating Modals, Lightbox Sheets, Chart Tooltips */
  --surface-z3: oklch(1 0 0);
  --surface-chrome: oklch(0.215 0.024 218); /* Dark-anchored Daylight Header / BrandLogo bar */
  --border-z3: oklch(0.25 0.015 218 / 0.11);
  --shadow-z3:
    0 1px 2px hsl(var(--shadow-tint) / 0.08),
    0 6px 14px -3px hsl(var(--shadow-tint) / 0.11),
    0 20px 40px -12px hsl(var(--shadow-tint) / 0.16);
}

/* Reusable on BOTH global .dark mode AND dark showroom hero cards inside Daylight mode */
.surface-dark, .dark {
  --shadow-tint: 218 45% 4%;

  --surface-z0: oklch(0.145 0.012 218);
  --border-z0: oklch(1 0 0 / 0.06);
  --shadow-z0:
    inset 0 2px 6px hsl(var(--shadow-tint) / 0.65),
    inset 0 -1px 0 oklch(1 0 0 / 0.05);

  --surface-z1: oklch(0.185 0.015 218);

  --surface-z2: oklch(0.228 0.018 218);
  --border-z2: oklch(1 0 0 / 0.085);
  --shadow-z2:
    inset 0 1px 0 oklch(1 0 0 / 0.13),
    0 2px 6px hsl(var(--shadow-tint) / 0.35),
    0 10px 24px -8px hsl(var(--shadow-tint) / 0.45);

  --surface-z3: oklch(0.276 0.020 218);
  --surface-chrome: oklch(0.276 0.020 218);
  --border-z3: oklch(1 0 0 / 0.13);
  --shadow-z3:
    inset 0 1px 0 oklch(1 0 0 / 0.20),
    0 8px 20px -4px hsl(var(--shadow-tint) / 0.55),
    0 24px 48px -12px hsl(var(--shadow-tint) / 0.72);
}

/* Linear/Stripe Overhead Radial Spotlight + Masked 1px Specular Rim (Hero / Profit Card / Bank Card) */
.hero-specular {
  position: relative;
  background-image: radial-gradient(
    75% 65% at 50% 0%,
    oklch(0.75 0.12 var(--spotlight-hue, 76) / 0.13),
    transparent 70%
  );
}
.hero-specular::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(
    180deg,
    oklch(1 0 0 / 0.28) 0%,
    oklch(1 0 0 / 0.07) 42%,
    oklch(1 0 0 / 0.01) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}
```

### 3.2 Strict Android GPU `backdrop-filter` Budget

`backdrop-filter: blur()` forces the GPU compositor to copy underlying pixels to an offscreen texture, run multi-pass Gaussian shaders, and re-composite **every frame** when content scrolls behind fixed/sticky surfaces. On budget/mid-range Android GPUs prevalent in Iran (Mali-G57, Adreno 610), `>= 12px` blur over scrolling photo grids drops frame rates to `20–35fps` and spikes thermal throttling.

| Component | Current Implementation | GPU Verdict & Zero-Jank Replacement |
| :--- | :--- | :--- |
| **`BottomNav.tsx`** | `bg-white/95 backdrop-blur-md` (fixed over scrolling feed) | **REMOVE blur.** 95%-opaque white hides the blur visually while paying 100% GPU readback cost. Replace with solid `bg-[var(--surface-z2)]/98` + `1px` top hairline + layered upward `Z3` shadow. |
| **`WatermarkedImage.tsx` pills & fallback stamps** | `backdrop-blur-sm` × 3 pills + `backdrop-blur-[1px]` × 4–9 fallback stamps | **REMOVE blur on pills & stamps.** Replace with calibrated dark translucent scrim (`oklch(0.14 0.015 218 / 0.86)`) + `1px` `oklch(1 0 0 / 0.16)` inner hairline—higher contrast over sunlit car hoods, `0` GPU readbacks. |
| **`Header.tsx`** | Solid `bg-slate-900` | **Zero blur on mobile (`< md`).** Solid Deep Petrol `--surface-chrome` surface + crisp `1px` bottom catchlight rim. Desktop (`md+`) may enable `md:backdrop-blur-[8px]` at `90%` opacity wrapped in `@supports (backdrop-filter: blur(8px))`. |
| **`PaymentGatewayModal`, `AuthModal`, Lightbox scrim** | `backdrop-blur-sm` on `fixed inset-0` | **KEEP (capped `6px–8px`), static only.** Behind-modal content is inert (renders once). **Never** animate `backdrop-filter`; animate modal `opacity` & `transform` only, guarded with `@supports` + opaque `oklch(0.12 0.015 218 / 0.82)` fallback. |
| **`VehicleCard` hover elevation** | `shadow-sm hover:shadow-md` | **Never transition `box-shadow` directly** (triggers full paint every frame). Transition `transform` (`translateY(-2px)`) and `border-color`, or fade `opacity` on a pre-painted `::after` shadow layer. |

### 3.3 Motion Choreography, RTL Mirroring Matrix & Numeric Stability

#### A. Timing & Easing Tokens (Emil Kowalski & Rauno Freiberg Standards)
- **Frequency Law:** Utilitarian high-frequency controls (slider dragging) track `0ms` 1:1; rapid filter pill toggles use crisp `140–160ms` color shifts with zero bounce.
- **No `ease-in` on user feedback:** Slow starts feel laggy. Use sharp custom `ease-out` curves (`180–260ms`) and Baseline CSS `linear()` springs for subtle settle cues.
- **GPU-only properties:** Animate strictly `transform` and `opacity` (zero transitions on `width`, `height`, `box-shadow`, or `backdrop-filter`).

```css
@theme {
  /* Entrances, modals, tooltips, popovers (crisp ease-out) */
  --ease-snappy: cubic-bezier(0.23, 1, 0.32, 1);
  /* On-screen state morphs (active tab pill, chart focus) */
  --ease-morph: cubic-bezier(0.77, 0, 0.175, 1);
  /* Mobile bottom sheets & drawers (AuthModal on < sm) */
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  /* Baseline CSS linear() subtle spring for tactile badge/pill settle */
  --ease-spring: linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%,
    1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%,
    1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%,
    0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1
  );

  --duration-press: 120ms;   /* Tactile button yield: active:scale-[0.97] */
  --duration-micro: 180ms;   /* Tooltips, tab pills, toasts */
  --duration-surface: 240ms; /* Desktop modals, view crossfades */
  --duration-sheet: 280ms;   /* Mobile bottom sheet slide-up */
}
```

- **Component Choreography:**
  - Primary CTAs, Preset Pills & Audio Play button: `active:scale-[0.97] transition-transform duration-[120ms]` (tactile press yield).
  - `PaymentGatewayModal` & Lightbox: backdrop fades `0 → 1` (`180ms`), dialog enters `scale(0.96) translateY(6px) → scale(1) translateY(0)` (`220ms var(--ease-snappy)` — never scale from `0`).
  - `AuthModal`: mobile (`< sm`) bottom-sheet slides `translateY(24px) → 0` (`260ms var(--ease-sheet)`); Phone → OTP step uses directional RTL horizontal slide (`180ms`).
  - `Header` & `BottomNav`: active tab highlight (`180ms var(--ease-snappy)`) + subtle `scale(1.06)` icon settle.

#### B. Explicit RTL vs. LTR Mirroring Matrix (Apple HIG & Material Bidirectionality)

| UI Interaction / Visual Element | Persian RTL (`dir="rtl"`) Behavior | Rule |
| :--- | :--- | :---: |
| **View transitions** (`Home` ↔ `VehicleDetail`), `AuthModal` Phone → OTP | Forward enters from **left** (`-16px → 0`); Back returns toward **right**; Back chevron points `→`, Forward arrow points `←` | **MIRROR** |
| **`InvestorSimulator` range sliders** (`--range-dir`) | Min on **right**, Max on **left**; active fill paints right → left via `:dir(rtl)` + `[dir="rtl"]` fallback (Firefox handles RTL natively via `::-moz-range-progress`) | **MIRROR** |
| **Inline progress bars, `WinningBids` sparkbars & severity spines** | Anchor start on **right** (CSS `inset-inline-start` / Tailwind `border-s-*`), grow leftward | **MIRROR** |
| **`EngineAudioPlayer` oscilloscope, scrub bar, Play (`▶`), `00:05/00:15`** | Audio timeline always flows **left → right**; Play triangle points right | **KEEP LTR** |
| **`InvestorSimulator` SVG Break-Even Curve & Waterfall Bridge** | Mathematical Cartesian X-axis runs **left → right** (upward-right slope = profit growth); HTML overlay tooltip copy remains Persian RTL | **KEEP LTR PLOT** |
| **Mobile numbers, PAN (`6037-...`), `Lot #GOV-101`, `HH:MM:SS`, `\u200e−`** | Wrap in `<bdi dir="ltr">` (`unicode-bidi: isolate`) so neutral punctuation (`#`, `•`, `:`, `−`) never jumps | **KEEP LTR** |

#### C. Zero-CLS Numeric Stability (`tnum`), `Vazirmatn` Optical Weights & `prefers-reduced-motion`

1. **Zero-CLS Tabular Numerals:** `@fontsource/vazirmatn` (`v5.2.5`) ships full OpenType `tnum` tables for Persian digits (`۰–۹`). Add a global utility in `src/index.css` and apply it to **every** live, tabular, or financial readout (`InvestorSimulator`, `WinningBidsView`, `VehicleCard`, `CountdownBadge`, `PaymentGatewayModal`, `EngineAudioPlayer`, `ResaleShowcaseView`):
   ```css
   .num-stable {
     font-variant-numeric: tabular-nums;
     font-feature-settings: "tnum" 1;
   }
   ```
2. **Persian `Vazirmatn` Optical Weight Guardrail:** `font-extrabold` (`800`) at `10px–12px` clogs small Persian counters (`م، ه، و، ۹`) on mid-range Android screens. Restrict micro-UI/badges/chips (`11–12px`) to `font-semibold` (`600`) or `font-bold` (`700`), reserving `font-extrabold` (`800`) strictly for `>= 16px` headings and hero KPIs; maintain `leading-[1.65–1.8]` on Persian prose.
3. **Global `prefers-reduced-motion` Safeguard:**
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
       scroll-behavior: auto !important;
     }
   }
   ```
4. **Zero-Dependency Bundle Budget:** All SVG visualizations, machined RTL sliders, elevation layers, and easing curves add **`< 2 KB` gzipped CSS** and **`0 KB` third-party JS**.

---

## 4. Screen-by-Screen Deep UX & Visual Architecture Blueprint

Every screen specification below fuses global automotive benchmarks (**Bring a Trailer**, **Cars & Bids**, **Copart**, **IAAI**, **Autohero / AUTO1**, **Carvana**, **ACV Auctions AMP**, **Stripe**, **Linear**) with verified Iranian marketplace trust mechanics (**Divar**, **Bama**, **Hamrah-Mechanic**, **Karnameh**, **Setad Iran**).

```mermaid
flowchart TD
  H["HomeView: Condensed Hero, Snap Pack Carousel, Filter Pills"] --> VC["VehicleCard: 3px Semantic Spine, Opaque Urgent Clock, 4-Signal Row"]
  VC --> VD["VehicleDetailView: Bento Dossier, Lightbox, Calm Clickwrap Paywall"]
  VD --> EAP["EngineAudioPlayer: ACV AMP 4-Phase Oscilloscope Deck / Video Bridge"]
  VD --> WM["WatermarkedImage: Uncropped 4:3 Canvas + Prev/Next Lightbox"]
  H --> WB["WinningBidsView: Unblurred Base Price + Stephen Few Bullet Bars"]
  H --> RS["ResaleShowcaseView: Divar Anti-Scam Banner + Spread Pill"]
  H --> AD["AdminView & InvestorSimulator: SVG Break-Even Curve + Waterfall + RTL Sliders"]
```

### 4.1 `Header`, `BottomNav` & `BrandLogo`
- **`Header.tsx`:**
  - Deep Petrol `--surface-chrome` (`oklch(0.215 0.024 218)` Daylight / `oklch(0.276 0.020 218)` Dark) with `1px` bottom catchlight hairline. Zero blur on `< md`; optional `md:backdrop-blur-[8px]` on desktop only.
  - **1-Click Daylight ↔ Dark Showroom Toggle:** Compact `Sun` / `Moon` icon button (`min-w-[40px] min-h-[40px]`, `aria-label="تغییر تم روشن و تاریک"`) positioned cleanly beside the user session pill—enabling effortless switching during outdoor yard visits vs. dim investor pitch rooms.
  - Active desktop tab shifts from flat `bg-amber-500` to Burnished Ochre (`--cta-ochre`) with dark espresso ink (`--cta-ink`, `9.78:1` / `Lc +65.6`) and `180ms var(--ease-snappy)` transition.
- **`BottomNav.tsx`:**
  - **Eliminate wasted `backdrop-blur-md`** over 95%-opaque white. Use solid `var(--surface-z2)` (`98%` opacity) with `1px` top border and layered upward shadow, preserving `pb-[env(safe-area-inset-bottom)]` and `>= 44×44px` thumb-zone tap targets (`Steven Hoober` ergonomics).
  - Active tab uses high-contrast `--brand-primary` (Daylight) / `--cta-ochre` (Dark) with an inset pill highlight and subtle `scale(1.06)` icon focus.
- **`BrandLogo.tsx`:**
  - Replace hardcoded `#0f172a`, `#1e293b`, `#f59e0b` SVG fills with CSS custom properties (`var(--surface-chrome)`, `var(--brand-primary)`, `var(--cta-ochre)`) so the shield-and-eye mark adapts natively across Option A/B/C and Light/Dark modes.

### 4.2 `HomeView.tsx`
- **Solving the `1,500px` Mobile Below-the-Fold Burying:**
  - Condense mobile Hero vertical padding and headline rhythm so users see the auction feed within the first viewport scroll.
  - **Buyer / Investor Identity Separation:** Remove the prominent investor-pitch button from the buyer Hero banner (which makes real دلالان/صافکاران question whether the site is a prototype); keep investor access cleanly inside the `پنل میدانی و مالی` navigation tab and a discreet utility link in desktop footer/header.
- **Layered Telemetry Hero & Live Market Pulse Bar:**
  - Apply `.surface-dark.hero-specular` with subtle overhead radial spotlight and `1px` masked gradient rim.
  - Surface the `بروزرسانی نرخ‌های بازار: ۲۵ آذر ۱۴۰۵` provenance pill alongside a live auction counter (`۱۲ خودروی مستندسازی‌شده`) with `.num-stable`.
  - Style the VIP highlight panel as a brushed dark-petrol metallic card with Champagne Gold (`#f9cc64`, `11.38:1` / `Lc -77.8`) typography—visually separating VIP luxury from standard action buttons.
- **Auction Pack Carousel (Preserving Zero `P_pack` Leak):**
  - On mobile (`< md`), convert the 4 stacked Pack cards into a **horizontal snap-scroll carousel** (`flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2`, `w-[84vw] max-w-[320px] shrink-0`), expanding to a crisp `md:grid-cols-2` grid on desktop.
  - Add `<CountdownBadge compact />` and clear per-car savings framing (`۶۰٪ تخفیف نسبت به خرید تکی`) on every Pack card while keeping `P_pack` **strictly absent** from all rendered text in `HomeView`.
  - Make auction-type and price-range filter pills single-row horizontally scrollable chips on `< sm` (`min-h-[40px]`), keeping `مرتب‌سازی` select at `text-base sm:text-xs` (`16px` mobile) to prevent Safari auto-zoom.

### 4.3 `VehicleCard.tsx` & `CountdownBadge.tsx`
- **3px Semantic Auction Spine:** Add a `border-s-[3px]` (right edge in RTL) colored to the CVD-safe auction category (`255°` Cobalt / `28°` Vermilion / `332°` Mulberry / `182°` Turquoise) so rebuilders distinguish lot origins peripherally while scrolling.
- **Refined Thumbnail & Eliminated Double-Lock Clutter:**
  - Remove the redundant top-left `پیش‌نمایش قفل‌شده` pill on locked cards (which duplicated the center lock chip).
  - Keep **two clean, non-competing overlays**: (1) top-start CVD dual-coded auction category chip (icon + shape/border), and (2) a crisp bottom metadata rail holding the opaque `CountdownBadge` and a single frosted-dark inspection-lens teaser pill (`۴ زاویه عکس • ۲ کسری ثبت‌شده • صدای موتور`).
- **Opaque High-Contrast `CountdownBadge.tsx`:**
  - Replace the failing `bg-orange-500/15 text-orange-700` urgent state (`1.26:1` / `Lc 0.0` over silver cars!) with an **opaque solid Signal Crimson pill**: `oklch(0.490 0.185 25)` (`#b21823`) + warm ivory ink `oklch(0.988 0.005 80)` (`#fdfbf7`) → **WCAG `6.67:1` / APCA `Lc -84.4`** over *any* car photo!
  - Wrap `HH:MM:SS` in `<bdi dir="ltr" className="num-stable">` with fixed minimum digit widths so ticking seconds never jitter horizontally. Keep calm/neutral styling when `>= 24h` remain (NN/g ethical urgency standard).
- **Copart / IAAI-Inspired 4-Signal Quick-Scan Row:**
  - Directly beneath the `Lot #GOV-101` / `IKCO Pars LX • TU5` `<bdi dir="ltr">` strip, display up to 4 ultra-scannable binary condition signals (e.g., `صدای موتور دارد` vs. `عدم مجوز استارت`, missing-parts count `۲ کسری ثبت‌شده` vs. `بدون کسری مشهود`, parking yard location, and key/plate status when available).
- **Zero-Fatigue Price Anchoring & Keyboard Semantics:**
  - Display `basePrice` cleanly with `formatMillionToman` (`۲/۳۵ میلیارد تومان`) + `.num-stable whitespace-nowrap` (eliminating 10-digit zero counting on cards), while keeping exact `formatToman(singlePrice)` on the Burnished Ochre unlock pill.
  - Ensure full keyboard focusability (`tabIndex={0}`, `onKeyDown` Enter/Space, or semantic button wrapper) and subtle GPU-only hover lift (`hover:-translate-y-0.5`).

### 4.4 `VehicleDetailView.tsx` & `WatermarkedImage.tsx`
- **Bento Inspection Dossier & Provenance Header:**
  - Add an institutional provenance strip above the gallery (Karnameh / Hamrah-Mechanic credibility cues): `Lot Code` (`<bdi dir="ltr">`), parking yard identity, inspection scope boundary (`مستندسازی ظاهری • بدون کارشناسی رنگ/فنی`), and `CountdownBadge`.
- **Multi-Photo Lightbox & Preserved Anti-Copy Canvas (`WatermarkedImage.tsx`):**
  - Upgrade the zoom lightbox to accept the vehicle's photo array (`photos`, `activeIndex`, `onNavigate`) with **Next/Prev arrows (mirrored for RTL), keyboard `ArrowLeft`/`ArrowRight`/`Escape`, touch swipe, and `۱ از ۴` index pill**—so rebuilders inspect all 4 angles without closing and reopening zoom 4 times.
  - **Every** lightbox slide and main photo continues rendering through `drawWatermarkedCanvas` (`<canvas>` baked watermark) and `object-contain` uncropped `4:3` framing.
  - Remove `backdrop-blur-sm` from photo pills (replace with `oklch(0.14 0.015 218 / 0.86)` + `1px` crisp rim). Replace `hidden sm:inline` on the mobile watermark pill with a compact mobile deterrence cue (`۰۹۱۲... • Didban Verified`) so anti-leak deterrence stays visible on phones where Telegram forwarding happens.
- **3-Tier Paywall with Unit Economics Anchor & Calm Clickwrap Legal Box:**
  - Add a visual **`پیشنهاد به‌صرفه`** ribbon on eligible 60%-off Auction Packs alongside explicit **per-car unit cost** (e.g., `هر خودرو ۱۸۰٬۰۰۰ تومان به‌جای ۴۵۰٬۰۰۰ تومان`) and VIP break-even framing (`معادل ۷/۵ گزارش تکی برای کل ۵۰ خودرو + آرشیو VIP`). Unify tier selection polarity (clean ring + check indicator instead of jarring light-to-black flip on VIP).
  - **Baymard Legal Clickwrap Fix:** Replace alarm-red `border-rose-200 bg-rose-50/70` (`VehicleDetailView.tsx:637`) with an authoritative neutral **"تاییدیه شفافیت حقوقی"** card (`bg-[var(--surface-z0)] border-[var(--border-z2)]` → transitions to verified emerald tint once checked) with a `>= 48px` tap target.
  - **NN/g Disabled CTA Affordance Fix:** Preserve `disabled={!disclaimerChecked}` and exact test label `برای فعال‌شدن پرداخت، تیک سلب مسئولیت را بزنید` (`VehicleDetailView.tsx:653`), while raising disabled contrast from pale `slate-400` to readable `var(--ink-secondary)` on `var(--surface-z0)` with a subtle dashed border and helper arrow pointing directly to the checkbox above.
  - Keep the existing mobile quick-jump CTA (`انتخاب مدل و بازگشایی`), and add a sleek sticky thumb-zone bar above `BottomNav` when `#unlock-paywall` scrolls out of view.
- **Severity-Coded Checklists & Missing-Parts Cost Impact Meter:**
  - Add semantic `border-s-4` status accents on critical checklist items (Signal Crimson on `ایربگ‌ها باز شده‌اند`, `سوییچ ندارد`, `کسری مشهود`; Verified Emerald on `قابل شماره‌گذاری`, `موجود در محل`).
  - Add a **Missing-Parts Cost Impact Meter** directly beside the parts estimator totals (`missingTotals.min`–`missingTotals.max`, computed as the sum of `estimatedMinPrice`–`estimatedMaxPrice` over `missingOnly` in `MissingPartEstimate`, expressed as a `%` range of `basePrice` plus a combined *"برآورد قیمت پایه + کسری قطعات مشهود"* callout, Copart all-in cost mental model).
- **Locked Funnel Hygiene & `16px` Mobile Inputs:**
  - While locked, keep Layer 4/5a services (`کارگزاری ستاد`, `ویدئوی اختصاصی`) accessible, but collapse **Layer 5b (`تبدیل به ویترین فروش فوری`)** behind a compact disclosure toggle so unlocked-winner resale doesn't compete directly below the buyer paywall.
  - Upgrade all Setad/Video/Resale form inputs to `text-base sm:text-xs` (`16px` mobile) with live `formatMillionToman` preview readouts underneath price inputs.

### 4.5 `EngineAudioPlayer.tsx` (ACV AMP-Inspired Acoustic Oscilloscope Deck)
`src/utils/audio.ts` already synthesizes **4 deterministic cold-start acoustic stages** across all 6 Iranian engine profiles (`tu5_smooth`, `xu7p_utility`, `ef7_quick`, `tu5_hatch`, `m13_jumpstart`, `tu5p_modern`).

- **Export Synced Phase Metadata from `src/utils/audio.ts`:**
  Add a lightweight helper `getEngineAudioPhases(durationSec, profile)` returning the exact 4 stages computed from `ENGINE_PROFILES`:
  1. **پرایم / رله** (`0.00s – 0.22s`)
  2. **استارت سرد (کرنک)** (`0.22s – crankEnd`: e.g., `1.17s` on `ef7_quick` vs. `2.52s` on `m13_jumpstart`)
  3. **شعله‌وری و دور آرام** (`crankEnd – rev1Start`, `~5.7–6.05s`)
  4. **گازدهی آزمایشی (×۲)** (`rev1Start – 15.0s`, marking both rev peaks at `~5.8s` and `~10.45s`)
- **Dark Anodized `Z0` Oscilloscope Deck (Strictly `dir="ltr"` Timeline):**
  - Deep recessed obsidian/petrol `Z0` well (`var(--surface-z0)` + `inset` bezel shadow) with faint dashed horizontal dB graticules (`0 dB`, `-6 dB`, `-12 dB`, `-24 dB` at `opacity: 0.14`) and vertical `0s / 5s / 10s / 15s` ticks in `9px` monospace `.num-stable`.
  - **Interactive 4-Stage Phase Chips:** Tapping any chip (`استارت سرد`, `دور آرام`, `گازدهی ۱`, `گازدهی ۲`) calls `seekTo(phase.startSec)` immediately; the currently active phase illuminates live as `elapsedSec` advances.
  - **Bipolar Centered 72-Bar SVG Waveform + 60fps `requestAnimationFrame` Playhead:** Replace 72 flex `div`s and the `100ms` (`10fps`) `setInterval` with a single symmetric `<svg>` mirrored vertically around `0 dB` + a `1.5px` illuminated playhead beam updated at `60fps` via `requestAnimationFrame` + GPU `transform: translateX(...)` (preserving `role="slider"`, `aria-label="نوار زمان صدای موتور"`, exact `click`/`pointer`/`ArrowLeft`/`ArrowRight`/`Home`/`End` handlers, and jsdom test compatibility!).
  - **Mobile Scrubbing & Provenance:** Expand scrubber touch area to `min-h-[48px]` with an `18px` tactile handle, keep `۰۰:۰۷ / ۰۰:۱۵` inline with `.num-stable`, add capture provenance caption (`ضبط بدون فیلتر در محوطه پارکینگ • ۱۶ بیت PCM`), and inside the **`no_permission`** (`عدم مجوز استارت در پارکینگ`) card add a direct contextual button scrolling to / opening **"درخواست ویدئوی اختصاصی از موتور و پشت آمپر"**.

### 4.6 `InvestorSimulator.tsx` (Stripe / Linear Fintech Visual Storytelling)
Zero third-party chart libraries—pure React + responsive inline SVG using Tailwind v4 `@theme inline` variables.

1. **Interactive SVG Break-Even & Profit Scaling Curve (`Revenue(K)` vs. `Total Cost` across `K ∈ [0, 25]`):**
   - `viewBox="0 0 560 220"`, `dir="ltr"` mathematical plot:
     - Dashed horizontal cost floor: `Total Doc Cost = M × E`.
     - Solid primary revenue line: `Total Revenue(K) = (M × K × P₁) + (S × P_sub) + R_extra`.
     - Subtle secondary dashed line: `Report-Only Revenue(K) = M × K × P₁` (proving visually how VIP + Layer 4/5 ancillary revenue pushes break-even left toward `K = 0`).
     - Shaded `<polygon>` semantic zones: soft rose where `Revenue < Cost` (loss zone), emerald gradient where `Revenue > Cost` (profit zone).
     - Two focal pins: vertical dashed break-even pin at `K_be` (`outputs.breakEvenRemainingBuyersAfterVipAndExtra`, showing a gold `"سودآور از K=۰"` badge when `K_be === 0`), and a glowing focal marker at current `inputs.avgBuyersPerReportK`.
   - **Touch & Pointer Crosshair Tooltip:** Single transparent hit `<rect>` (`onPointerMove`/`onPointerDown`/`onPointerLeave`, snapping `K` to `0.5` steps) driving a **clamped HTML Persian overlay `<div>`** (`left` clamped `[8%, 92%]`) so Persian `Vazirmatn` labels and `.num-stable` Toman amounts wrap cleanly with zero SVG bidi bugs.
2. **5-Column SVG Revenue-to-Profit Waterfall Bridge (`viewBox="0 0 520 180"`):**
   - Upgrades the flat 3-color bar into a floating waterfall with `1px` dashed horizontal step connectors:
     `+ فروش گزارش` → `+ اشتراک VIP` → `+ درآمد جانبی` → `− هزینه مستندسازی` (descending rose bar) → `= سود خالص` (grounded summary bar dipping cleanly below zero axis on loss scenarios, preserving exact `\u200e−` RTL negative signs).
3. **Cross-Browser RTL-Safe Machined Range Sliders (`44px` Touch Target):**
   - `linear-gradient(to right, ...)` paints backward in RTL! Flip `--range-dir` to `to left` via `:dir(rtl)` + `[dir="rtl"]` fallback, keeping WebKit (`::-webkit-slider-*`) and Firefox (`::-moz-range-*`) in strictly separate CSS rule blocks:
   ```css
   input[type="range"].didban-range {
     --range-pct: 0%;
     --range-dir: to right;
     --track-h: 6px;
     --thumb-d: 20px;
     -webkit-appearance: none;
     appearance: none;
     width: 100%;
     height: 44px;
     background: transparent;
     cursor: pointer;
     touch-action: pan-y;
   }
   input[type="range"].didban-range:dir(rtl),
   [dir="rtl"] input[type="range"].didban-range {
     --range-dir: to left;
   }
   input[type="range"].didban-range::-webkit-slider-runnable-track {
     height: var(--track-h);
     border-radius: 9999px;
     background: linear-gradient(
       var(--range-dir),
       var(--slider-fill) 0%,
       var(--slider-fill) var(--range-pct),
       var(--surface-z0) var(--range-pct),
       var(--surface-z0) 100%
     );
     box-shadow: var(--shadow-z0);
   }
   input[type="range"].didban-range::-webkit-slider-thumb {
     -webkit-appearance: none;
     width: var(--thumb-d);
     height: var(--thumb-d);
     border-radius: 9999px;
     background: var(--surface-z2);
     border: 2.5px solid var(--slider-fill);
     box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
     margin-top: calc((var(--track-h) - var(--thumb-d)) / 2);
     transition: transform 140ms var(--ease-snappy);
   }
   input[type="range"].didban-range:active::-webkit-slider-thumb { transform: scale(1.16); }
   input[type="range"].didban-range::-moz-range-track {
     height: var(--track-h); border-radius: 9999px; background: var(--surface-z0); box-shadow: var(--shadow-z0);
   }
   input[type="range"].didban-range::-moz-range-progress {
     height: var(--track-h); border-radius: 9999px; background: var(--slider-fill);
   }
   input[type="range"].didban-range::-moz-range-thumb {
     width: var(--thumb-d); height: var(--thumb-d); border-radius: 9999px;
     background: var(--surface-z2); border: 2.5px solid var(--slider-fill);
   }
   ```
4. **Zero-CLS Readouts:** Apply `.num-stable` to all 6 slider outputs, Net Profit hero, exact Toman line, Gross Margin pill, `P₁`/`P_pack`/`P_sub` cards, and break-even metrics.

### 4.7 `WinningBidsView.tsx` (Stephen Few Micro-Visualizations & Mobile Bugfix)
- **Fix Mobile `blur-sm` Bug (`WinningBidsView.tsx:241-258`):**
  - Keep **`قیمت پایه` 100% unblurred** on both mobile and desktop (high-trust public baseline anchor).
  - Lock **only** `قیمت برنده` and `رشد قیمت` on rows `idx > 0`, rendering crisp, unblurred `🔒 ویژه VIP` redacted-bar pills on rows `1–2` and a **single unified CSS `mask-image: linear-gradient(to bottom, black 25%, transparent 100%)`** veil over rows `3+` anchored by an elevated `Z3` VIP unlock CTA (eliminates per-cell GPU blurs and maximizes conversion).
- **Eliminate `375px` Mobile 3-Col Cramping:**
  - Switch mobile price cards from cramped 3-column full Toman strings to `formatMillionToman` (`۲/۶۸ میلیارد`) + `.num-stable` inside a clean 2-row comparison layout (Base vs. Winning + Growth pill).
- **Stephen Few Shared-Scale Dispersion Bullet Bars & Cohort Mean Sparkbar:**
  - Render an inline SVG bullet range bar (`width="136" height="18"`) sharing a single `0 → maxWinningPrice` scale across all visible rows: recessed `Z0` track, hollow anchor dot at `basePrice`, filled bid-premium span bar, and solid terminal dot at `winningPrice`.
  - Pair `growthPercent` with a `56px` inline sparkbar (`[0, max(50%, maxGrowth)]`) crossed by a thin vertical mean tick at `avgGrowth` (`+29.5%`), making fiercely contested lots (`+39.3%`) vs. bargain lots (`+23.9%`) jump off the page.
- **Min–Max Spread KPI:** Display the cohort range (`بازه رشد: +۲۳/۹٪ تا +۳۹/۳٪`) right beneath `avgGrowth` in the hero KPI card (all `.num-stable`), and upgrade the VIP legal disclaimer box to the calm institutional style.

### 4.8 `ResaleShowcaseView`, `AdminView`, `ProfileView`, `AuthModal` & `PaymentGatewayModal`
- **`ResaleShowcaseView.tsx`:**
  - **Divar-Style Anti-Deposit-Scam Guardrail:** Whenever a buyer clicks `تماس با فروشنده` (revealing `sellerPhone`), display an inline contextual warning banner directly below the number: *"دیدبان مزایده صرفاً معرف آگهی است؛ پیش از بازدید حضوری خودرو و احراز اصالت برگ ترخیص، هیچ‌گونه بیعانه‌ای واریز نکنید."*
  - **Computed Resale Markup / Spread Badge:** Automatically compute `askingPrice - auctionWinPrice` and `% markup` (e.g., `+۱۹۰ میلیون تومان (+۱۱/۵٪ نسبت به قیمت برنده)`) with `.num-stable` on every card that has `auctionWinPrice`.
  - **Quick Filters & `16px` Mobile Inputs:** Add quick filter chips (`همه آگهی‌ها`, `دارای گزارش دیدبان`, search input) and upgrade all modal inputs to `text-base sm:text-xs` with live `formatMillionToman` previews beneath `winPrice` and `askPrice`.
- **`AdminView.tsx`:**
  - Tokenize all 76 color utilities onto `Z0–Z3` + CVD-safe auction type pills.
  - Upgrade all numeric/text inputs (`basePrice`, `depositAmount`, `year`, `odometerKm`, `deadlineHours`) to `text-base sm:text-xs` (`16px` mobile) with live formatted Toman helpers, and give the one-handed Field Mode part-missing toggles clear semantic active states (`missing` = Crimson pill + `XCircle`, `present` = Emerald pill + `CheckCircle2`).
- **`ProfileView.tsx`:**
  - Tokenize account & VIP summary cards using `.surface-dark.hero-specular` + Champagne Gold VIP badge, apply `.num-stable` to phone and price readouts, and align the VIP upgrade legal disclaimer with the calm institutional clickwrap card.
- **`AuthModal.tsx` & `PaymentGatewayModal.tsx`:**
  - `AuthModal`: mobile bottom-sheet entrance (`260ms var(--ease-sheet)`), RTL horizontal Phone → OTP step transition, `16px` `inputMode="numeric"` inputs, and tokenized `Z2`/`Z3` dark/light surfaces.
  - `PaymentGatewayModal`: elevated `Z3` modal (`220ms var(--ease-snappy)`), cohesive Burnished Ochre header (replacing raw amber gradient) + overhead-lit dark metallic Shaparak demo bank card (`.hero-specular`), `.num-stable` on both Toman and Rial totals, and `1px` hairline separators.

---

## 5. Non-Negotiable Domain Invariants & Safety Guardrails

The visual overhaul is strictly a **presentation, ergonomics, and token architecture upgrade**. Implementation MUST preserve every business, legal, persistence, and test invariant below:

### 5.1 Untouchable Files & Domain Economics
1. **`project_prototype1.md`:** Strictly read-only — **never modify**.
2. **25 Azar 1405 Pricing, Layer 4 Service Fees & Economic Formulas (`src/utils/pricing.ts` & `VehicleDetailView.tsx`):**
   - `DEFAULT_TRAVEL_COST_C = 1_800_000`, `DEFAULT_PILOT_MONTHLY_VEHICLES_M = 50`, `TEST_OTP_CODE = '1234'`.
   - `P_1 = Math.round(Math.max(0.25 * C, 0.0002 * V))`.
   - `P_pack` gives `60%` off total individual reports (`0.4 * sum(P_1)`) for `N >= 2`, floored at `maxSinglePrice`.
   - `P_sub = Math.round(baseP1 * M * 0.15)`.
   - `Profit = (M * K * P_1) + (S * P_sub) + R_extra - (M * E)`.
   - Layer 4 fixed tariffs preserved verbatim: **Setad Iran brokerage** (`کارمزد خدمات: ۱,۲۰۰,۰۰۰ تومان`, `tests/ui.vitest.test.tsx:301`) and **Custom close-up video** (`تعرفه ثابت: ۶۵۰,۰۰۰ تومان`, `tests/ui.vitest.test.tsx:309`).
3. **`P_pack` Strictly Absent from `HomeView`:** Never render the literal identifier `P_pack` anywhere in `HomeView` (explicitly asserted twice in `tests/ui.vitest.test.tsx:31,61`).
4. **Mandatory Legal Disclaimer Before Every Checkout:** Every unlock path (Single report, Auction Pack modal, VIP subscription in `WinningBidsView` / `ProfileView` / `VehicleDetailView`) MUST require an explicit unchecked clickwrap checkbox with `disabled={!disclaimerChecked}` until ticked.
5. **Non-Destructive Persistence & Separate UI Theme Key:**
   - Keep `STORAGE_KEY = 'didban_mozayedeh_state_v1'` and `CURRENT_STATE_VERSION = 3` in `src/utils/stateStore.ts` **completely untouched** (preserving v2→v3 migration and `tests/domain.node.test.ts` contracts).
   - Store the Daylight/Dark preference in a **separate lightweight key**: `THEME_STORAGE_KEY = 'didban_ui_theme_v1'` (`'light' | 'dark'`), read early to avoid Flash of Unstyled Content (FOUC) and unaffected by `resetDemoData()`.
6. **Anti-Copy Watermark & Mobile History Back Stack:**
   - Preserve `<canvas>` baked watermark (`drawWatermarkedCanvas`), `object-contain` uncropped `4:3` photos, `.protected-media` anti-drag / print warning, and `contextmenu` toast deterrence.
   - Preserve `useModalBackNavigation` / `popstate` back-button handling across all modals, drawers, and the upgraded multi-photo lightbox.

### 5.2 Preserved Vitest Selectors, ARIA Contracts & Persian Strings (`tests/ui.vitest.test.tsx`)

| Component | Exact Preserved Text / Role / Attribute Contract |
| :--- | :--- |
| **`HomeView`** | `بروزرسانی نرخ‌های بازار: ۲۵ آذر ۱۴۰۵`, `پکیج کامل مزایده‌ها`, `خودروهای مستندسازی‌شده (۱۲ خودرو)`, `همه (۱۲)`, `بیمه (۳)`, `بالای ۲.۲ میلیارد`, `همه قیمت‌ها`, `aria-label` / `<label>` `مرتب‌سازی`, search placeholder matching `/جستجوی مدل/`, `خرید پکیج مزایده`, `پکیج باز شده`, zero `P_pack`. |
| **`VehicleCard` / `VehicleDetailView`** | `Lot #GOV-101`, `IKCO Pars LX • TU5`, `انتخاب مدل و بازگشایی`, `#unlock-paywall`, disabled button name matching `/برای فعال‌شدن پرداخت، تیک سلب مسئولیت را بزنید/`, enabled button `/پرداخت .* و باز کردن گزارش/`, `حالت پیش‌نمایش عمومی (قفل)`, `گالری استاندارد با واترمارک پویا و ضدکپی`, `Didban Verified`, `object-contain` on main & thumbnail photos, `عدم مجوز استارت در پارکینگ`, English checklist chips (`Odometer`, `Chassis & Pillars`, `SRS Airbag`, `Engine & Gearbox`, `Key & Immobilizer`, `ECU`, `Catalyst`), service buttons & tariffs (`کارگزاری سامانه ستاد ایران` with `کارمزد خدمات: ۱,۲۰۰,۰۰۰ تومان`, `درخواست ویدئوی اختصاصی` with `تعرفه ثابت: ۶۵۰,۰۰۰ تومان`, `رزرو فوری خودروبر`, `تبدیل به ویترین فروش فوری`). |
| **`EngineAudioPlayer`** | `<audio src="...">`, `role="slider"` with `aria-label="نوار زمان صدای موتور"`, `aria-valuenow`, buttons `پخش صدای موتور`, `توقف صدای موتور`, `پخش مجدد`, `۰۰:۰۷ / ۰۰:۱۵` formatted timer, `click` / `pointerdown` / `pointermove` / `pointerup` / `ArrowLeft` / `ArrowRight` / `Home` / `End` seek math. |
| **`WinningBidsView`** | `بانک اطلاعات «قیمت‌های برنده شده قبلی»`, `VIP Archive`, `ویژه VIP` (rendered crisp & unblurred!), `فعال‌سازی اشتراک VIP`, `بانک قیمت‌ها (VIP)` nav button. |
| **`InvestorSimulator`** | `شبیه‌ساز درآمدی و مالی سرمایه‌گذار`, `هزینه مستندسازی هر خودرو (E)`, 6 `role="slider"` inputs in exact order `[C, M, K, S, E, R_extra]`, `اعمال روی قیمت‌گذاری زنده ویترین`, `فعال در ویترین فعلی`, exact negative loss formatting (`\u200e−۲۰ میلیون تومان`, `دقیق: \u200e−۲۰٬۰۰۰٬۰۰۰ تومان`, `\u200e−۲۰۰٪`) — **DOM constraint:** both loss readouts (`\u200e−۲۰ میلیون تومان` and `دقیق: \u200e−۲۰٬۰۰۰٬۰۰۰ تومان`) MUST remain `<div>` elements (`tagName === 'DIV'`, `tests/ui.vitest.test.tsx:394,400`). |
| **`ResaleShowcaseView` / `AdminView` / `ProfileView` / Modals** | `تماس با فروشنده` (**DOM constraint:** revealed phone `۰۹۱۲۵۵۵۴۴۳۳` MUST stay inside the `تماس با فروشنده` button per `within(targetContactBtn)` in `tests/ui.vitest.test.tsx:334`; render the Divar anti-scam banner cleanly as a separate sibling directly below the button), `ثبت آگهی فروش فوری برنده`, `انتشار در ویترین فروش فوری`, `حذف گزارش`, `ورود سریع با شماره موبایل`, `دریافت کد تایید آزمایشی`, `تایید و ورود به دیدبان مزایده`, `شبیه‌ساز درگاه پرداخت امن`, `پرداخت موفق`, `بازنشانی کامل داده‌ها و وضعیت تست`. |

---

## 6. Phased Implementation Roadmap, File Impact Matrix & Verification Plan

```mermaid
flowchart LR
  P1["Phase 1 Foundation: colorSystem.ts, index.css, theme.ts, format.ts CVD, Header/BottomNav/Logo, Contrast/CVD Tests"] --> P2["Phase 2 Buyer Journey: HomeView, VehicleCard, CountdownBadge, VehicleDetailView, WatermarkedImage, audio.ts + EngineAudioPlayer"]
  P2 --> P3["Phase 3 Investor & Marketplace: InvestorSimulator SVG/Sliders, WinningBidsView Bullets/Bugfix, Resale Anti-Scam, Admin/Profile/Modals"]
  P3 --> QA["Verification Gate: typecheck, test:logic, vitest, vite build, Dual-Theme Visual QA"]
```

### 6.1 Phase Breakdown

#### Phase 1 — Design Token Foundation, Perceptual Color Engine & App Chrome
1. Create `src/utils/colorSystem.ts` implementing Oklab/OKLCH conversion, W3C CSS Color 4 gamut clamping (`srgb` + `p3`), WCAG 2.1 + APCA-W3 `0.0.98G-4g` evaluators, dual-gate `ensureAccessibleInk`, bell-curve neutral chroma, Bezold-Brücke ochre hue rotation, Machado-2009 CVD simulator, and Option A/B/C token manifests.
2. Create `src/utils/theme.ts` managing `didban_ui_theme_v1` (`light` / `dark`), syncing `document.documentElement.classList.toggle('dark', ...)`, and exposing a lightweight React hook (`useTheme`).
3. Upgrade `src/index.css` with `@custom-variant dark`, Option A Daylight & Dark Showroom `:root` / `.dark` tokens (with sRGB hex fallback + `@supports (color: oklch(...))` + `@media (color-gamut: p3)`), `@theme inline` utility bindings, `Z0–Z3` shadows & `.hero-specular`, `.num-stable`, RTL-safe `.didban-range` slider rules, motion tokens, and global `prefers-reduced-motion`.
4. Update `src/utils/format.ts` (`AUCTION_TYPE_META` + `getPartAvailabilityMeta`) to emit CVD-safe semantic token classes + icon/shape/border dual-coding metadata.
5. Upgrade `Header.tsx` (1-click Daylight ↔ Dark toggle + Petrol `--surface-chrome`), `BottomNav.tsx` (zero-blur mobile dock), `BrandLogo.tsx` (CSS-variable SVG), and `App.tsx` (canvas token + tokenized toasts).
6. Add `tests/colorSystem.node.test.ts` (wired into `npm run test:logic`) asserting: `0` sRGB gamut clips across all 3 palettes, 100% WCAG 2.1 + APCA `Lc` pass on every semantic pair, and `min ΔE_OK >= 0.12` (`>= 6 JND`) under Machado-2009 Deuteranopia/Protanopia/Tritanopia for the 4 auction categories.

#### Phase 2 — Core Buyer Journey & Diagnostic Inspection Craft
1. Upgrade `CountdownBadge.tsx` (opaque Signal Crimson urgent pill `6.67:1` / `Lc -84.4`, `<bdi dir="ltr" className="num-stable">`).
2. Upgrade `VehicleCard.tsx` (`3px` semantic auction spine, single-lock inspection-lens teaser, Copart 4-signal quick-scan row, `formatMillionToman` + `.num-stable`, keyboard accessibility, GPU-only hover lift).
3. Upgrade `HomeView.tsx` (condensed mobile Hero, `.surface-dark.hero-specular` telemetry strip, mobile horizontal snap-scroll Pack carousel with countdowns & zero `P_pack` text, compact filter pills).
4. Export `getEngineAudioPhases(durationSec, profile)` in `src/utils/audio.ts` and rebuild `EngineAudioPlayer.tsx` (dark anodized `Z0` oscilloscope deck, dB graticules, 4 interactive phase chips, bipolar 72-bar SVG waveform, `60fps` `requestAnimationFrame` playhead, `48px` touch scrub bar, `no_permission` custom-video bridge CTA).
5. Upgrade `WatermarkedImage.tsx` (multi-photo Prev/Next + keyboard + swipe lightbox preserving `<canvas>` baked watermark & `object-contain`, zero blur on overlay pills, visible mobile phone deterrence badge).
6. Upgrade `VehicleDetailView.tsx` (Bento provenance dossier, severity-coded checklist borders, Missing-Parts Cost Impact Meter `% of basePrice`, calm institutional legal clickwrap + high-contrast disabled CTA, `پیشنهاد به‌صرفه` Pack per-car unit math, sticky mobile paywall jump bar, locked Layer 5b disclosure, `16px` mobile inputs with live Toman preview).

#### Phase 3 — Investor Data Visualization, VIP Moat & Complete Token Sweep
1. Upgrade `InvestorSimulator.tsx` (interactive SVG Break-Even & Profit Scaling Curve vs. `K` with HTML Persian crosshair tooltip, 5-column SVG Revenue-to-Profit Waterfall Bridge, cross-browser `:dir(rtl)` machined `44px` sliders, `.num-stable` across all figures).
2. Upgrade `WinningBidsView.tsx` (fix mobile `blur-sm` bug keeping `قیمت پایه` unblurred and `ویژه VIP` crisp, `formatMillionToman` mobile layout, Stephen Few shared-scale bullet range bars + cohort-mean growth sparkbar, unified CSS `mask-image` teaser veil for rows `3+`, min–max spread KPI).
3. Upgrade `ResaleShowcaseView.tsx` (Divar-style anti-deposit-scam banner on phone reveal, computed markup/spread pill, source/verified filters, `16px` mobile modal inputs with live formatted previews).
4. Complete token sweep on `AdminView.tsx`, `ProfileView.tsx`, `AuthModal.tsx` (mobile sheet animation + RTL Phone→OTP slide), and `PaymentGatewayModal.tsx` (`.hero-specular` demo card + `.num-stable`).
5. Audit repo via grep to confirm `0` stray un-tokenized `bg-slate-*` / `bg-amber-*` / `backdrop-blur-md` regressions remain on core surfaces.

### 6.2 File Impact Matrix

| File Path | Phase | Action | Key Changes | Risk / Test Sensitivity |
| :--- | :---: | :---: | :--- | :--- |
| `src/utils/colorSystem.ts` | P1 | **Create** | Oklab/OKLCH math, gamut clamp, WCAG 2.1 + APCA `0.0.98G-4g`, Machado-2009 CVD, Option A/B/C token tables | Low (pure functions; unit-tested) |
| `src/utils/theme.ts` | P1 | **Create** | `didban_ui_theme_v1` light/dark toggle hook + FOUC-safe DOM class sync | Low (isolated from `stateStore.ts`) |
| `tests/colorSystem.node.test.ts` | P1 | **Create** | Automated gamut, APCA/WCAG dual-gate, Bezold-Brücke & Machado-2009 CVD proof suite | Zero (new verification gate) |
| `src/index.css` | P1 | **Edit** | `@custom-variant dark`, `:root`/`.dark` OKLCH + P3 tokens, `@theme inline`, `Z0–Z3`, `.hero-specular`, `.num-stable`, RTL `.didban-range`, motion tokens, `prefers-reduced-motion` | Medium (global visual foundation) |
| `src/utils/format.ts` | P1 | **Edit** | CVD-safe `AUCTION_TYPE_META` (4 hues + icon/shape/border metadata) + decoupled `getPartAvailabilityMeta` | Low (keep all formatters intact) |
| `src/components/Header.tsx` | P1 | **Edit** | Deep Petrol `--surface-chrome`, 1-click Daylight/Dark toggle, desktop-only frosted option | Low (preserve nav labels) |
| `src/components/BottomNav.tsx` | P1 | **Edit** | Remove Android GPU `backdrop-blur-md`, solid `Z2` + hairline + upward shadow | Low |
| `src/components/BrandLogo.tsx` | P1 | **Edit** | Replace hardcoded SVG hexes with CSS token variables | Low |
| `src/App.tsx` | P1 | **Edit** | Tokenized `Z1` canvas, footer & toast semantic tones | Low |
| `src/components/CountdownBadge.tsx` | P2 | **Edit** | Opaque Signal Crimson urgent pill (`6.67:1` / `Lc -84.4`), `<bdi dir="ltr">` + `.num-stable` | Low |
| `src/components/VehicleCard.tsx` | P2 | **Edit** | `3px` auction spine, single-lock lens teaser, 4-signal quick-scan row, `formatMillionToman`, keyboard access | Medium (preserve headings/lots/badges) |
| `src/components/HomeView.tsx` | P2 | **Edit** | Condensed Hero, `.hero-specular`, mobile snap-scroll Pack carousel, filter chips; **zero `P_pack`** | High (heavily tested in Vitest) |
| `src/utils/audio.ts` | P2 | **Edit** | Export `getEngineAudioPhases(durationSec, profile)` (read-only phase timing metadata; synth untouched) | Low (additive export only) |
| `src/components/EngineAudioPlayer.tsx` | P2 | **Edit** | Dark anodized `Z0` oscilloscope, dB gridlines, 4 synced phase chips, `rAF` 60fps playhead, `48px` scrub, `no_permission` CTA | High (preserve slider ARIA & keyboard/pointer tests) |
| `src/components/WatermarkedImage.tsx` | P2 | **Edit** | Multi-photo Prev/Next/swipe lightbox, remove pill blurs, mobile phone watermark badge | High (preserve `<canvas>`, `object-contain`, `Didban Verified`) |
| `src/components/VehicleDetailView.tsx` | P2 | **Edit** | Bento dossier, severity borders, Missing-Parts `%` meter, calm clickwrap, `پیشنهاد به‌صرفه` math, sticky CTA, `16px` inputs | High (preserve all checkout, disclaimer & service selectors) |
| `src/components/InvestorSimulator.tsx` | P3 | **Edit** | Interactive SVG Break-Even Curve + Waterfall Bridge + RTL machined sliders + `.num-stable` | High (preserve 6 sliders order & exact negative loss strings) |
| `src/components/WinningBidsView.tsx` | P3 | **Edit** | Fix mobile `blur-sm` bug, unblurred `قیمت پایه`, crisp `ویژه VIP`, Stephen Few bullet/sparkbars, CSS mask veil, min–max KPI | High (preserve `VIP Archive`, `ویژه VIP`, checkout flow) |
| `src/components/ResaleShowcaseView.tsx` | P3 | **Edit** | Divar anti-scam warning on phone reveal, markup spread pill, quick filters, `16px` modal inputs | Medium (preserve contact reveal & modal submit selectors) |
| `src/components/AdminView.tsx` | P3 | **Edit** | Full token migration, `16px` mobile inputs + live Toman preview, semantic part toggles | Medium (preserve publish & delete flow) |
| `src/components/ProfileView.tsx` | P3 | **Edit** | `.hero-specular` summary card, tokenized VIP section + calm clickwrap | Low (preserve login/logout/reset selectors) |
| `src/components/AuthModal.tsx` | P3 | **Edit** | Mobile `var(--ease-sheet)` drawer, RTL horizontal Phone→OTP transition, tokenized inputs | Medium (preserve dialog aria-label & placeholders) |
| `src/components/PaymentGatewayModal.tsx` | P3 | **Edit** | `Z3` snappy entrance, Burnished Ochre header, `.hero-specular` demo card, `.num-stable` Toman/Rial | Medium (preserve `شبیه‌ساز درگاه پرداخت امن` & `پرداخت موفق`) |

### 6.3 Automated & Visual Verification Plan

Every phase MUST clear all five gates before merging:

1. **TypeScript Strict Check:**
   ```powershell
   npm run typecheck
   ```
2. **Domain Logic + Automated Color Science Proof (`node:test`):**
   ```powershell
   npm run test:logic
   ```
   *Verifies pricing, state v2→v3 persistence, audio synthesis, AND newly added `tests/colorSystem.node.test.ts` (zero sRGB gamut clips, 100% dual WCAG 2.1 + APCA `0.0.98G-4g` contrast compliance across Option A/B/C in both Daylight & Dark, Bezold-Brücke hue monotonicity, and Machado-2009 `min ΔE_OK >= 0.12` across Protan/Deutan/Tritan).*
3. **End-to-End Component & Accessibility Suite (`Vitest`):**
   ```powershell
   npm test
   ```
   *All existing tests in `tests/ui.vitest.test.tsx` stay green, extended with targeted assertions for: Daylight ↔ Dark theme toggle persistence (`didban_ui_theme_v1`), `EngineAudioPlayer` 4-stage phase-chip jump seeking, `WinningBidsView` unblurred mobile `قیمت پایه` & crisp `ویژه VIP`, `ResaleShowcaseView` Divar anti-scam warning on phone reveal, and `WatermarkedImage` multi-photo lightbox Prev/Next.*
4. **Production Bundle & Dependency Gate:**
   ```powershell
   npm run build
   ```
   *Confirms zero added runtime dependencies in `package.json`, clean Tailwind CSS v4 Oxide compilation, and CSS delta `< 2 KB` gzipped.*
5. **Dual-Theme Headless Chrome Visual & GPU QA (`375×844` Mobile & `1440×900` Desktop):**
   - Capture and visually inspect screenshots across **both Daylight and Dark Showroom modes** for `HomeView`, `VehicleDetailView` (locked + unlocked + lightbox), `EngineAudioPlayer`, `InvestorSimulator` (profit + loss states), `WinningBidsView` (locked + VIP), `ResaleShowcaseView` (with phone revealed), `AdminView`, `AuthModal`, and `PaymentGatewayModal`.
   - Verify `0` horizontal overflow (`scrollWidth <= innerWidth`) at `375px`, `>= 16px` computed font-size on mobile inputs, zero `backdrop-filter` on `BottomNav` & photo pills, `prefers-reduced-motion: reduce` instant transitions, and zero layout jitter while dragging simulator sliders or ticking countdown clocks.

---

## 7. Consolidated Research Bibliography & Citations

### Color Science, Perceptual Contrast & CVD Simulation
1. **Andrew Somers (Myndex)** — *APCA-W3 `0.0.98G-4g` Reference Specification & Font Lookup Tables*: https://github.com/Myndex/apca-w3 and https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell
2. **W3C WCAG 3.0 Visual Contrast Exploratory Subgroup** — *APCA & Polarity Contrast Research*: https://www.w3.org/WAI/GL/task-forces/silver/wiki/Visual_Contrast_of_Text_Subgroup
3. **Björn Ottosson** — *A Perceptual Color Space for Image Processing (Oklab `M1`/`M2` Matrices)*: https://bottosson.github.io/posts/oklab/
4. **W3C CSS Color Module Level 4** — *CSS Gamut Mapping Algorithm (`deltaEOK <= 0.02` JND & Binary Search)*: https://www.w3.org/TR/css-color-4/#css-gamut-mapping
5. **Evil Martians** — *OKLCH in CSS: Why We Moved from RGB and HSL* & *Harmonizer*: https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl and https://github.com/evilmartians/harmonizer
6. **Machado, Oliveira & Fernandes (2009)** — *A Physiologically-based Model for Simulation of Color Vision Deficiency*, IEEE TVCG 15(6): https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html
7. **Okabe & Ito (2008) / Bang Wong (*Nature Methods* 2011) & Paul Tol (SRON)** — *CVD-Safe Qualitative Palettes*: https://jfly.uni-koeln.de/color/ and https://personal.sron.nl/~pault/
8. **Material Design 3** — *Color System & HCT Tonal Surface Containers*: https://m3.material.io/styles/color/the-color-system/color-roles
9. **Radix Colors** — *Understanding the 12-Step Scale & Tinted Neutrals*: https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
10. **Tailwind CSS v4.0** — *Oxide Engine, `@theme inline` & `@custom-variant`*: https://tailwindcss.com/blog/tailwindcss-v4 and https://tailwindcss.com/docs/theme
11. **Can I Use** — *CSS `oklch()` Browser Support*: https://caniuse.com/mdn-css_types_color_oklch

### Spatial Depth, Motion Physics & Fintech Data Visualization
12. **Josh W. Comeau** — *Designing Beautiful Shadows in CSS* (Layered Chromatic Umbra/Penumbra): https://joshwcomeau.com/css/designing-shadows/
13. **Linear** — *How We Redesigned the Linear UI (Part II)* (Dark Luminance Surface Ladder & Overhead Lighting): https://linear.app/now/how-we-redesigned-the-linear-ui
14. **Material Design 3** — *Elevation* (Tonal Surface Stepping vs. Selective Shadows): https://m3.material.io/styles/elevation
15. **Apple Human Interface Guidelines** — *Materials* & *Right to Left*: https://developer.apple.com/design/human-interface-guidelines/materials and https://developer.apple.com/design/human-interface-guidelines/right-to-left
16. **Emil Kowalski** — *Great Animations / Why You Should Use Ease-Out*: https://emilkowal.ski/ui/great-animations
17. **Rauno Freiberg** — *Invisible Details of Interaction Design*: https://rauno.me/craft/interaction-design
18. **MDN / W3C CSS Easing Level 2 & Selectors Level 4** — `linear()` Timing Function & `:dir()`: https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear and https://developer.mozilla.org/en-US/docs/Web/CSS/:dir
19. **Stephen Few** — *Bullet Graph Design Specification & Information Dashboard Design*: https://www.perceptualedge.com/articles/misc/Bullet_Graph_Design_Spec.pdf

### Automotive Auction, Inspection & Conversion UX
20. **Copart** — *Run & Drive, Engine Start Program, Enhanced Vehicles & Condition Reports*: https://www.copart.com
21. **IAAI** — *Run & Drive®, Starts & Engine Start Audio/Video Clips*: https://www.iaai.com
22. **ACV Auctions** — *Audio Motor Profile (AMP) Engine Telemetry*: https://www.acvauctions.com and https://www.verdict.co.uk
23. **Autohero / AUTO1 Group & Carvana** — *Imperfections Transparency & Guided Lightbox Flows*: https://www.autohero.com, https://www.auto1-group.com, and https://www.carvana.com
24. **Hagerty / Bring a Trailer / Cars & Bids UX** — *Auction Listing Hierarchy & Photo Checklists*: https://www.hagerty.com, https://carphotochecklist.com, https://www.iseecars.com, and https://www.premiumauctionsoftware.com
25. **Baymard Institute** — *Checkout Anxiety & Clickwrap UX Research*: https://baymard.com
26. **Nielsen Norman Group (NN/g)** — *Deceptive Urgency Patterns & Disabled Submit Button Pitfalls*: https://www.nngroup.com
27. **Paywall & Clickwrap Conversion Patterns** — Superwall (https://superwall.com), Smashing Magazine (https://www.smashingmagazine.com), UX Collective (https://uxdesign.cc), ThanksRoger (https://thanksroger.com)

### Iranian Marketplace Trust, Persian RTL & Mobile Ergonomics
28. **Iranian Auto Platforms & Setad Iran UX** — Divar (https://divar.ir), Hamrah Mechanic (https://www.hamrah-mechanic.com), Karnameh (https://karnameh.com), Zoomit / Setad Analyses (https://www.zoomit.ir, https://mozayedatkhodro.ir, https://heyvalaw.com)
29. **Saber Rastikerdar — `Vazirmatn` Typography & OpenType `tnum` / `ss01`**: https://github.com/rastikerdar/vazirmatn and https://fontsource.org
30. **W3C Arabic Layout Requirements (`alreq`) & BiDi Isolation (`<bdi>`)**: https://www.w3.org/TR/alreq/ and https://developer.mozilla.org
31. **Material Design — *Bidirectionality***: https://m2.material.io/design/usability/bidirectionality.html
32. **Mobile Thumb-Zone & Persian Mobile Form Ergonomics** — Steven Hoober / Scott Hurff (https://uxplanet.org, https://www.scotthurff.com) and Persian Mobile UX (https://alivaly.ir)
