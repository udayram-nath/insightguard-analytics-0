# InsightGuard Analytics
### AI-Driven Crime Intelligence Hub — Karnataka State Crime Records Bureau (SCRB)

Built for **Datathon 2026 (Hack2Skill)**.

---

## Problem Statement

Police and crime-records units across Karnataka's districts generate large volumes of
incident, case, and suspect-network data, but rarely have a single, real-time view that
connects **where** crime is happening, **who** is connected to whom, and **where it's
heading next**. InsightGuard Analytics is a command-center dashboard that fuses
geospatial hotspot mapping, relational link analysis, predictive risk forecasting, and
case management into one modular intelligence hub — built so a district SP or SCRB
analyst can go from raw incidents to an actionable briefing in minutes.

## What It Does

| Tab | Capability |
|---|---|
| **Overview** | Live KPI strip, tactical district map with pulsing hotspots, 24h × district spatiotemporal heat matrix, network summary, live intelligence feed, 72h forecast, socio-economic correlation, anomaly callouts |
| **Geospatial** | Full incident map filterable by crime type & severity, lat/lng-projected markers, district risk ranking with drill-down |
| **Network** | Interactive link-analysis graph (suspects, syndicates, locations, victims) with click-to-inspect entity profiles and connection strength |
| **Predictive** | Per-district 72h risk timeline (observed vs. forecast band), model metrics, contributing features, socio-economic drivers |
| **Cases** | Searchable/filterable case management table with priority & status, drill-down to linked incidents and assigned officers |

All five tabs are data-driven from a single seeded mock dataset (`src/lib/mock-data.ts`)
covering 8 Karnataka districts, 420 incidents over 30 days, a 10-node/10-edge suspect
network, and 36 cases — deterministic, so numbers stay consistent across demo reloads.

## Tech Stack

- **TanStack Start** (React 19 + TanStack Router) — file-based routing, SSR-ready
- **Tailwind CSS v4** with custom OKLCH design tokens (tactical dark theme)
- **shadcn/ui** component primitives
- **TypeScript** throughout, strict-checked
- Deployable to Cloudflare Workers (Nitro `cloudflare-module` preset) or any static/edge host

## Architecture

```
src/
  lib/mock-data.ts          # Seeded mock dataset + derived analytics (single source of truth)
  components/dashboard/
    Header.tsx               # Live clock, connection status
    SideNav.tsx               # Tab switcher (OVR / MAP / NET / PRD / CAS)
    KpiStrip.tsx               # Shared KPI cards
    OverviewTab.tsx
    GeospatialTab.tsx
    NetworkTab.tsx
    PredictiveTab.tsx
    CasesTab.tsx
  routes/index.tsx            # Composes shell + active tab
```

Swapping the mock dataset for a live API/database only requires replacing the exports
in `src/lib/mock-data.ts` — every component consumes typed functions
(`districtRiskScore`, `computeKpis`, `liveFeed`, etc.), not hardcoded values.

## Running Locally

```bash
npm install
npm run dev       # http://localhost:3000
npm run build      # production build
npm run lint
```

## Team / Submission Notes

- Repo: `udayram-nath/insightguard-analytics`
- All data shown is synthetic/mock, generated for demonstration purposes only.
