<div align="center">

<img src="public/brand/wasa-logo-original.png" width="110" alt="WASA Lahore emblem" style="border-radius:14px">

# WASA Digital

### Smart Water. Smarter Cities.

**The integrated digital platform of the Water & Sanitation Agency, Lahore** — the complaint cell,
billing, tanker dispatch, water quality and GIS-based network operations of a city utility, replaced
by one civic operating system.

[![Live App](https://img.shields.io/badge/Live_App-wasa--sigma.vercel.app-0066CC?style=for-the-badge&logo=vercel)](https://wasa-sigma.vercel.app/)
[![Next.js 14](https://img.shields.io/badge/Next.js-14_App_Router-000000?style=for-the-badge&logo=next.js)](#technology)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript)](#technology)
[![Prisma + SQLite](https://img.shields.io/badge/Prisma-SQLite-336791?style=for-the-badge&logo=prisma)](#technology)
[![Government of Punjab](https://img.shields.io/badge/Government_of_Punjab-HUD%26PHE-003366?style=for-the-badge)](#-the-ask)

*Business Proposal · December 2026 · Lahore, Punjab*

</div>

---

> **The one-line pitch.** A city's water infrastructure should not depend on disconnected records,
> delayed information and reactive maintenance. WASA Digital brings infrastructure data, engineering
> intelligence and modern software together — every connection, complaint, tube well and filtration
> plant of Lahore recorded, tracked and resolved on time.

## ▶ Run it

```bash
npm install            # installs deps + generates the Prisma client
npm run db:setup       # creates prisma/dev.db and seeds the full demonstration dataset
npm run dev            # http://localhost:3000
```

`npm run build && npm start` for a production build. The seeded SQLite database (`prisma/dev.db`) is
committed, so clones and hosted builds boot with the complete dataset already in place.

### Demo accounts (also listed quietly under the sign-in card)

| Portal | Login | Password | Lands on |
|---|---|---|---|
| 🧑‍💼 **Officer Command** | `EMP-1001` | `wasa2026` | Command dashboard — KPIs, live feed, heat map |
| 🦺 **Field Crew** | `EMP-1042` | `crew2026` | Today's route — SLA timers, job flow |
| 🏠 **Citizen** | `35202-1010101-1` | `lahore2026` | Outstanding bill, complaints, notices |

## Screens

| | |
|---|---|
| ![Landing](.github/assets/landing.png) | ![Command dashboard](.github/assets/admin-dashboard.png) |
| *Public landing — real-footage hero, count-up stat strip* | *Officer command portal — the mission control* |
| ![GIS](.github/assets/admin-gis.png) | ![Citizen portal](.github/assets/citizen-home.png) |
| *GIS registry — pipelines, tube wells, plants, valves, complaints* | *Citizen portal — bill, complaints, notices* |
| ![Crew](.github/assets/crew-today.png) | ![Mobile citizen](.github/assets/mobile-citizen.png) |
| *Field crew — today's route with SLA clocks* | *Mobile — 390px, no horizontal overflow* |

## About the project

Municipal water authorities run on paper: separate departmental records, manual inspections, delayed
maintenance reporting and fragmented operational information. The consequences are the seven
operational problems this platform was built against — taken directly from the business proposal:

| # | The problem (slide 3) | Domain |
|---|---|---|
| 1 | Aging and damaged pipelines | Distribution network |
| 2 | Underground leakage and water losses | Non-revenue water |
| 3 | Declining groundwater levels | Groundwater resources |
| 4 | Sewerage blockages and overflowing drains | Sewerage & drainage |
| 5 | Urban flooding during heavy rainfall | Stormwater |
| 6 | Inadequate wastewater treatment | Treatment capacity |
| 7 | High electricity expenses from pumping | Energy & operations |

**WASA Digital answers with one connected platform** — an interactive GIS asset map where every pipe,
well and manhole carries a digital record (location, specifications, condition, maintenance history),
leakage investigation guided by supply-vs-consumption data, risk-based maintenance prioritisation,
flood early-warning, pumping energy analytics and AI-assisted engineering operations — with five AI
agents (Water Intelligence, Infrastructure, Sewerage & Flood, Energy, Operations Assistant) whose
recommendations are always reviewed and approved by authorised engineers.

## Three portals, one operating system

| Portal | Audience | Route map |
|---|---|---|
| **Citizen** | Households | Overview · complaints (guided form, SLA countdown, photo evidence) · bills + simulated gateway (JazzCash / EasyPaisa / card / challan) with receipts · tanker tracking · locality water quality · connection profile |
| **Field Crew** | Line-men, valve-men, meter readers | Today's route (priority + SLA timers) · job flow (accept → en route → on-site → resolved with photo evidence + materials) · meter reading entry with anomaly flags · materials store · duty profile |
| **Officer / Admin** | SDOs, XENs, control room | Command dashboard (8-tile KPI strip, live event feed, charts, town heat map) · triage queue (bulk assign / reassign / escalate) · live dispatch · asset registry · Leaflet GIS map with layer toggles · billing runs & defaulters · quality lab (sample intake → auto-complaint on fail) · tanker fleet board · flood control room · staff & crews · analytics + CSV export · notice board composer |

Interaction completeness is treated as a hard requirement: loading states, real empty states, error
states and success toasts on every screen; filterable, paginated tables with row-click detail
drawers; inline validation (CNIC auto-formats 5-7-1); role-guarded routes that redirect gracefully
instead of 404ing.

## Technology

Per the proposal's engineering stack:

- **Frontend** — Next.js 14 (App Router), TypeScript strict, Tailwind CSS, Leaflet + OpenStreetMap for GIS, lucide-react icons
- **Backend** — Next.js server components + server actions (Node runtime), Prisma ORM
- **Data** — SQLite via Prisma for the demonstration dataset (schema is Postgres/PostGIS-portable for production)
- **Auth** — HMAC-signed httpOnly cookie sessions, hashed demo credentials, per-role route guards

**Seeded dataset** — 124 citizens · 210 complaints across the eleven towns · 746 bills + 585 payments ·
240 meter readings · 60 tube wells · 25 filtration plants · 36 pipeline segments · 48 valves ·
48 lab tests (one failing E. coli sample that has already raised `WSD-2026-0187` and a boil-water
advisory) · 15 tankers · 40 tanker requests · 16 work orders · notices, events and notifications.

## Design system

A deliberate, government-grade visual language — light theme everywhere, disciplined palette,
information density as a feature (13–14px table text, 44px rows, 8-tile KPI strips), JetBrains Mono
for every identifier, `tabular-nums` on every numeric column, and the signature **tri-color accent
bar** carried from the deck. The WASA emblem is recreated as inline SVG with its gear ring rotating
once every 12 seconds — like a running machine — pausing under `prefers-reduced-motion`.

| Token | Value | Role |
|---|---|---|
| `--navy` | `#003366` | primary, headers, authority |
| `--blue` | `#0066CC` | actions, links, focus |
| `--sky` | `#4A90E2` | info, secondary data |
| `--green` | `#00B894` | success, water, "resolved" |
| `--orange` | `#FF8C42` | dispatch, attention, "in progress" |
| `--ink` / `--muted` | `#0B1F33` / `#5A6B80` | text / secondary text |
| `--bg` / `--surface` | `#F6F8FB` / `#FFFFFF` | app background / cards |
| `--line` | `#E3E9F2` | borders |
| `--danger` / `--warn` | `#D64545` / `#E8A33D` | SLA breach, contamination / caution |

Status system — **Open** orange · **Assigned** blue · **In-Progress** sky · **Resolved** green ·
**Closed** gray · **SLA-breach** red.

## Repository structure

```text
wasa/
├── prisma/
│   ├── schema.prisma        ← 19 models: citizens, complaints, billing, assets, lab, fleet…
│   ├── seed.mjs             ← deterministic seed (one run, same data everywhere)
│   └── dev.db               ← seeded SQLite, committed so hosted builds boot with data
├── public/
│   ├── media/               ← hero.mp4 (real filmed footage) + poster fallback
│   ├── img/                 ← real photography: plant, streets, tankers, crews
│   └── brand/               ← official WASA emblem (extracted from the deck)
├── src/
│   ├── app/
│   │   ├── page.tsx         ← public landing
│   │   ├── (auth)/          ← sign-in · register · session actions
│   │   └── (portal)/
│   │       ├── citizen/     ← 7 routes
│   │       ├── crew/        ← 5 routes
│   │       └── admin/       ← 12 routes
│   ├── components/          ← brand emblem, ui primitives, charts, portal shell
│   └── lib/                 ← db, session, nav, domain constants, formatters
└── .github/assets/          ← README screenshots
```

```mermaid
flowchart LR
    subgraph Surfaces
        P["Public landing"] --> S["Sign in · role guard"]
        S --> C["Citizen portal"]
        S --> F["Field crew portal"]
        S --> A["Officer command portal"]
    end
    subgraph Core["Next.js server · one operating system"]
        DB[("Prisma + SQLite\nComplaints · Bills · Assets\nTests · Fleet · Work orders")]
        GIS["GIS network map"]
        AI["AI agents · risk scoring\nenergy & flood analytics"]
    end
    C --> DB
    F --> DB
    A --> DB
    DB --> GIS
    DB --> AI
    AI -- "recommendations reviewed by engineers" --> A
```

**Deploying on Vercel** — import the repository; the Next.js build is auto-detected. The database runs on
Turso (hosted libSQL) through the `@prisma/adapter-libsql` driver adapter. Set two environment variables in
Vercel → Settings → Environment Variables (Production, Preview and Development), then redeploy:

| Key | Value |
|---|---|
| `TURSO_DATABASE_URL` | `libsql://…turso.io` |
| `TURSO_AUTH_TOKEN` | Turso database token |

Local development falls back to the seeded `prisma/dev.db` (`file:./dev.db`) when the Turso variables are
absent, so `npm run dev` works offline. Schema changes: `npx prisma db push` against the file database,
then re-seed Turso.

## The Ask

| | |
|---|---|
| **PKR 5,000,000** | investment requested |
| **10%** | equity offered |
| **PKR 50,000,000** | post-investment valuation |
| **December 2026** | platform launch, Lahore |

Use of investment — product development & engineering 40% · infrastructure digitisation & GIS 25% ·
pilot deployment & integration 20% · marketing & customer acquisition 10% · operations & contingency 5%.
*Illustrative classroom-pitch figures from the business proposal — not an independently validated
financial forecast.*

## Team

<div align="center">

**Faisal Arslan Khan** · `L1F24BSSE0297`
BS Software Engineering · Final-year project · WASA Digital

*"Water infrastructure deserves a smarter future."*

</div>

---

<div align="center">

© 2026 WASA · Government of Punjab
Housing, Urban Development & Public Health Engineering Department
WASA Complex, LDA Plaza, Egerton Road, Lahore · Complaint Helpline **13551**

</div>
