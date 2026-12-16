<div align="center">

<img src="docs/assets/wasa-logo-original.png" width="120" alt="WASA Lahore emblem" style="border-radius:12px">

# WASA Digital

### Smart Water. Smarter Cities.

**The integrated digital platform of the Water & Sanitation Agency, Lahore** — complaint cell, billing,
tanker dispatch, water quality and GIS-based network operations, replaced by one civic operating system.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0066CC?style=for-the-badge&logo=github)](https://faisukhan01.github.io/wasa/)
[![Next.js](https://img.shields.io/badge/Next.js-14+-000000?style=for-the-badge&logo=next.js)](#technology)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript)](#technology)
[![PostgreSQL + PostGIS](https://img.shields.io/badge/PostgreSQL-PostGIS-336791?style=for-the-badge&logo=postgresql)](#technology)
[![Government of Punjab](https://img.shields.io/badge/Government_of_Punjab-HUD%26PHE-003366?style=for-the-badge)](#about-the-project)

*Business Proposal · December 2026 · Lahore, Punjab*

</div>

---

> **The one-line pitch.** A city's water infrastructure should not depend on disconnected records, delayed
> information and reactive maintenance. WASA Digital brings infrastructure data, engineering intelligence
> and modern software together — every connection, complaint, tube well and filtration plant of Lahore
> recorded, tracked and resolved on time.

## Live demo — sign in and click through

The full platform ships as an **interactive single-page demo**: the public landing site, the sign-in
experience and all three role portals with a realistic seeded dataset — 124 citizens, 210+ complaints
across Lahore's eleven towns, 60 tube wells, 25 filtration plants, 15 tankers, live lab results and a
failing E. coli sample that has already triggered the auto-complaint workflow.

| Portal | Employee / Citizen | Password | Lands on |
|---|---|---|---|
| 🧑‍💼 **Officer Command** | `EMP-1001` | `wasa2026` | Command dashboard — KPIs, live feed, heat map |
| 🦺 **Field Crew** | `EMP-1042` | `crew2026` | Today's route — SLA timers, job flow |
| 🏠 **Citizen** | `35202-1010101-1` | `lahore2026` | Outstanding bill, complaints, bills, tanker |

<div align="center">

**[▶ Open the live demo](https://faisukhan01.github.io/wasa/)** · demo accounts are also listed quietly under the sign-in card.

</div>

## Screens

| | |
|---|---|
| ![Landing hero](docs/screenshots/landing-hero.png) | ![Command dashboard](docs/screenshots/admin-dashboard.png) |
| *Public landing — real-footage hero, count-up stat strip* | *Officer command portal — the mission control* |
| ![GIS map](docs/screenshots/admin-gis.png) | ![Citizen portal](docs/screenshots/citizen-home.png) |
| *GIS registry — pipelines, tube wells, plants, complaints* | *Citizen portal — bill, complaints, notices* |
| ![Field crew](docs/screenshots/crew-today.png) | ![Water quality lab](docs/screenshots/admin-quality-lab.png) |
| *Field crew — today's route with SLA clocks* | *Quality lab — failing samples auto-raise complaints* |

## About the project

Municipal water authorities in Punjab run on paper: separate departmental records, manual inspections,
delayed maintenance reporting and fragmented operational information. The consequences are the seven
operational problems this project was built against — taken directly from the business proposal:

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

| Portal | Audience | Feel | Route map |
|---|---|---|---|
| **Citizen** | Households | Clean, WhatsApp-era-simple self-service | Overview · complaints (guided form, SLA countdown, photo evidence) · bills + mock gateway (JazzCash / EasyPaisa / card / challan) · tanker tracking · locality water quality · connection profile |
| **Field Crew** | Line-men, valve-men, meter readers | Fast, mobile-first, task-driven | Today's route (priority + SLA timers) · job detail (accept → en route → on-site → resolved with photo evidence + materials) · meter reading entry with anomaly flags · materials store · duty roster |
| **Officer / Admin** | SDOs, XENs, control room | Dense, live, operational — mission control | Command dashboard (8-tile KPI strip, live event feed, charts, heat grid) · triage queue (bulk assign / reassign / escalate) · live dispatch · asset registry (tube wells, plants, pipelines, valves) · full GIS map with layer toggles · billing runs & defaulters · quality lab (sample intake → auto-complaint on fail) · tanker fleet board · flood control room (rainfall, pumps, hotspots, de-silting) · staff & crews · analytics + CSV export · notice board composer |

**Interaction completeness** is treated as a hard requirement: loading skeletons, real empty states,
error states and success toasts on every screen; sortable, filterable, paginated tables with
row-click detail drawers; inline form validation (CNIC auto-formats 5-7-1); role-guarded routes that
redirect gracefully instead of 404ing.

## Technology

Built with modern software engineering, per the proposal's stack:

- **Frontend** — React / Next.js (App Router), TypeScript strict, Tailwind CSS, interactive GIS maps
- **Backend** — Node.js REST APIs · Python FastAPI services
- **Data** — PostgreSQL · PostGIS · Redis
- **AI & analytics** — LLMs, agentic AI workflows, predictive risk scoring, anomaly detection
- **Integrations** — GIS datasets, weather information, laboratory records, municipal databases, optional IoT sensors

> **This repository today** carries the complete product as an interactive, self-contained demo
> (`docs/`) — one HTML file with the entire design system, seeded dataset and all three portals —
> deployed via GitHub Pages. It is the executable specification for the production Next.js +
> PostgreSQL/PostGIS build; the route map, design tokens and seed model above are the blueprint.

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
├── README.md                  ← you are here
└── docs/                      ← GitHub Pages root
    ├── index.html             ← the entire platform demo (self-contained)
    ├── assets/
    │   ├── hero.mp4           ← real stock footage (treatment works), local, no CDN at runtime
    │   ├── hero_poster.jpg    ← poster fallback — never a black box
    │   ├── favicon.svg        ← square WASA emblem
    │   ├── wasa-logo-original.png  ← official emblem, extracted from the deck
    │   └── *.jpg              ← real photography: plant, streets, tankers, crews
    └── screenshots/           ← QA captures at 1280px and 390px
```

```mermaid
flowchart LR
    subgraph Surfaces
        P["Public landing"] --> S["Sign in · role guard"]
        S --> C["Citizen portal"]
        S --> F["Field crew portal"]
        S --> A["Officer command portal"]
    end
    subgraph Core["One operating system"]
        DB[("Complaints · Bills · Assets\nTests · Fleet · Work orders")]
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

## The ask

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
