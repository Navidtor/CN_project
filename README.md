# دیدبان مزایده (Didban Mozayedeh)

RTL Persian web platform for visual and technical documentation of auctioned vehicles, built with React 19, TypeScript, Vite, and Tailwind CSS.

**Live Demo:** https://didban-mozayedeh-5gvges.heyweb.page/

## Features

- **Auction Showcase & Packs**: 4 auction packs (governmental, insurance, impounded, Setad) and 12 vehicles with filtering, sorting, and single/pack/VIP unlock flows.
- **Visual & Audio Reports**: 24 local multi-angle vehicle photos with dynamic watermarks, missing-parts checklists, and 6 synthesized WAV engine sound profiles.
- **Investor & Resale Tools**: Unit-economics/ROI simulator, Winning Bids Archive (VIP), Resale Showcase, and Layer 4/5 service requests.
- **Admin & Persistence**: Local state persistence with catalog migrations, resale conversion, and automated UI (Vitest) + domain logic (`node --test`) test suites.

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
- `npm test` — Run UI tests with Vitest
- `npm run test:logic` — Run domain logic tests with Node's test runner
