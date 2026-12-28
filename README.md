# Ads Manager Simulator

A practice sandbox that mirrors Meta Ads Manager's interface so students can rehearse **campaign execution, reporting, and analysis** without touching a real ad account or spending real money.

## What it does

- **Replicates the real Ads Manager UI**: the Campaigns / Ad sets / Ads table hierarchy, column pickers, saved-view chips, the multi-step "Create campaign" flow (objective → campaign/ad set/ad setup with a live ad preview → review & publish), the full-screen Performance/Budget/Actions insights drill-down with charts, and the Edit side panel.
- **Simulates realistic delivery**: every campaign/ad set/ad generates deterministic, objective-aware performance (impressions, reach, clicks, spend, results, CPM/CPC/CTR, cost per result, a "learning phase" during the first few days, daily pacing noise, Advantage+ budget distribution across ad sets/ads).
- **A simulator clock**: a distinct purple/blue bar at the very top (clearly separate from the Meta-style chrome below it) lets students fast-forward the account's simulated date by 1 or 7 days so results accumulate without waiting in real time. All data is deterministic given the clock position, so reloading the page never changes the numbers.
- **Analysis tools**: a Breakdown dropdown (Age / Gender / Platform / Device) expands every row into sub-rows so students can practice reading where delivery concentrated.
- **Reporting**: CSV export at the account level, per-table level, and per-entity level (from the insights panel).
- **No backend required**: all state lives in the browser via `localStorage` (Zustand `persist`), so it deploys as a static-friendly Next.js app with zero environment variables or database setup.

This is a teaching tool, not a connector to any real Meta account — nothing here spends money, touches Meta's API, or publishes real ads.

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, "Add New… → Project" and import the repo. No environment variables are needed — accept the Next.js defaults and deploy.

## Resetting a student's data

Each browser stores its own simulator state in `localStorage` under the key `meta-ads-simulator-store`. The purple top bar has a **Reset** button that reseeds the account back to the original demo data — useful between class sessions or students.

## Project structure

- `src/lib/types.ts` – data model (Campaign/AdSet/Ad/Audience/etc.)
- `src/lib/simulate.ts` – the deterministic performance engine (budget allocation, learning phase, pacing, CPM/CTR/conversion simulation)
- `src/lib/breakdown.ts` – age/gender/platform/device breakdown math
- `src/lib/store.ts` – Zustand store (persisted to `localStorage`)
- `src/lib/seed.ts` – the demo campaigns an account starts with
- `src/components/` – UI, organized by area (`manager/` table chrome, `create/` the campaign wizard, `insights/` the drill-down panel, `edit/` the edit drawer)
