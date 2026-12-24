# دیدبان مزایده (Didban Mozayedeh)

RTL Persian web platform for visual and technical documentation of auctioned vehicles, built with React 19, TypeScript, Vite, and Tailwind CSS.

**Live Demo:** https://didban-mozayedeh-5gvges.heyweb.page/

## Features

- **Perceptual Color System & Dual Theme**: Daylight and Showroom Dark themes backed by an `OKLCH` + `APCA-W3` + `WCAG 2.1` + `Machado-2009 CVD` color engine.
- **Auction Showcase & Packs**: 4 auction packs (governmental, insurance, impounded, Setad) and 12 vehicles with filtering, sorting, and single/pack/VIP unlock flows.
- **Visual & Audio Reports**: 24 local multi-angle photos with dynamic watermarks and multi-photo lightbox, missing-parts checklists, and 6 synthesized WAV engine sound profiles with phase-seeking controls.
- **Investor, VIP & Resale Tools**: Unit-economics/ROI simulator with interactive SVG charts, Winning Bids Archive (VIP), Resale Showcase, Layer 4/5 service requests, and admin/local persistence.

## Prerequisites

- **Node.js** `>=23.6` (tested on `v26.13.0`; required for running `test:logic` directly with `node --test`)
- **npm**

## Getting Started

```bash
git clone https://github.com/Navidtor/CN_project.git
cd CN_project
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run TypeScript type checking (`tsc -b`)
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run UI end-to-end tests with Vitest
- `npm run test:logic` — Run domain and color-system tests with Node's test runner
