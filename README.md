# دیدبان مزایده (Didban Mozayedeh)

RTL Persian web platform for visual and technical documentation of auctioned vehicles, built with React 19, TypeScript, Vite, and Tailwind CSS.
https://didban-mozayedeh-5gvges.heyweb.page/

## Features

- **Auction Showcase & Packs**: Browse and filter governmental, insurance, impounded, and Setad vehicles, with single-report, bundle, and VIP unlock flows.
- **Visual & Audio Reports**: Watermarked multi-angle vehicle galleries, missing-parts checklists, and synthesized WAV engine sound profiles.
- **Investor & Resale Tools**: Unit-economics/ROI simulator, Winning Bids Archive (VIP), Resale Showcase, and Layer 4/5 service requests.
- **Admin & Persistence**: Local state store with catalog updates, vehicle conversion to resale, and end-to-end Vitest + Node logic test suites.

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
