# CPRecall — Competitive Programming Spaced Repetition & Mastery Engine

> **Live Production App:** [http://cprecall.duckdns.org](http://cprecall.duckdns.org)  
> **Health Check:** [http://cprecall.duckdns.org/api/health](http://cprecall.duckdns.org/api/health)  
> **Tech Stack:** React 19 + Vite 8 + Tailwind CSS v4 · Node.js + Express · AWS DynamoDB Cloud (`ap-southeast-2`) · Google Gemini AI · Tampermonkey v3.1.0 · AWS EC2 + Nginx + PM2

CPRecall is a full-stack competitive programming training platform that turns LeetCode practice into a structured, science-backed mastery system. A Tampermonkey browser extension captures live LeetCode solving sessions, analyzes accepted solutions with **Gemini AI**, computes a 5-component **Mastery Score (0–100)**, schedules spaced-repetition reviews using **FSRS**, and recommends fresh problems targeting your weakest algorithmic patterns.

---

## Key Features

- **Automated LeetCode Session Tracking (`code/extension/cp-recal.user.js`)**:
  - Tracks solving duration, failed attempts, runtime, memory, and accepted source code directly on `leetcode.com/problems/*`.
  - Authenticates cross-origin using a dashboard-issued **JWT Extension Key** (`Authorization: Bearer <token>`) via `GM_xmlhttpRequest`.
- **Context-Aware Gemini AI Code Analysis (`POST /api/analyze`)**:
  - Evaluates submitted code against the actual problem description and constraints.
  - Returns exact Time/Space Complexity, Optimal Time/Space Complexity, and a 7-part pedagogical breakdown.
- **5-Component Mastery Scoring & FSRS Spaced Repetition**:
  - Weighted Mastery Score: Solution Efficiency (25%), Time Complexity (25%), Submissions Until Success (20%), Time Taken (15%), and Hints Used (15%).
  - Maps mastery scores to FSRS ratings (1–4) and schedules cumulative review intervals without duplicating records on re-solves.
- **Smart Targeted Practice (`GET /api/recommendations`)**:
  - Separates **FSRS Recall** (previously solved problems due for review) from **Targeted Practice** (strictly fresh, unsolved problems matching your weakest patterns).
- **Library Completion & Concurrency-Safe Reset Engine (`POST /api/progress/*`)**:
  - Triggers a celebratory completion modal when all problems in the library are solved, with options to dismiss or perform a two-step progress reset.
  - Uses DynamoDB conditional lock tokens, 60-second stale-lock recovery, strongly consistent deletion verification, and immutable historical activity preservation.
- **Modern Developer SaaS UI (`code/client/`)**:
  - Responsive React 19 interface with Bento-grid dashboard KPIs, 4,000+ problem library with pagination/filtering, pattern strength tiers, code viewer, and Light/Dark themes.

---

## Repository Structure

```text
cprecall/
├── code/
│   ├── client/                 # React 19 + Vite 8 + Tailwind CSS v4 frontend
│   ├── server/                 # Node.js + Express REST API (DynamoDB primary + MongoDB dual-write support)
│   └── extension/              # Tampermonkey userscript (cp-recal.user.js v3.1.0)
├── CPRecal_Antigravity_Docs/   # Internal architecture & context documentation
├── DEPLOYMENT_HANDBOOK.md      # Production AWS EC2, Nginx, PM2, DuckDNS & DynamoDB operations guide
├── IMPLEMENTATION_PLAN.md      # End-to-end implementation phases, invariants & verification audit
├── PROJECT_SUMMARY.md          # Complete chronological journey from MongoDB prototype to AWS Cloud
└── render.yaml                 # Legacy Render deployment blueprint
```

---

## Production Architecture (AWS)

```text
[LeetCode + Tampermonkey v3.1.0] ──(Bearer JWT via GM_xmlhttpRequest)──┐
                                                                       ▼
[Browser SPA] ──(HTTP :80)──► [AWS EC2 Ubuntu 24.04 — Nginx] ──► [Express API :5000 (PM2)]
                                  └── Serves code/client/dist          │
                                                                       ├──► AWS DynamoDB Cloud (ap-southeast-2, 5 tables)
                                                                       └──► Google Gemini AI API
```

---

## Local Development Quick Start

### 1. Backend (`code/server/`)

```bash
cd code/server
npm install
# Configure code/server/.env (see code/server/README.md for variables)
npm run dev
```

### 2. Frontend (`code/client/`)

```bash
cd code/client
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

### 3. Running Tests

```bash
# Client Vitest suite (19 tests across 7 test files)
cd code/client && npm test

# Backend DynamoDB repository & integration suites
cd code/server && npm run db:test
cd code/server && npm run test:phase3
```

---

## Documentation Index

- **[docs/README.md](docs/README.md)** — Full Engineering Documentation Portal ([SRS](docs/SRS.md), [Architecture & C4 Diagrams](docs/ARCHITECTURE.md), [API Reference](docs/API_REFERENCE.md), [Testing & QA](docs/TESTING_AND_QA.md), [Runbook](docs/RUNBOOK.md), and [ADRs](docs/adr/))
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** — Complete journey from initial build through DynamoDB migration, reset engine, `code/` restructure, and AWS EC2 deployment.
- **[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)** — Technical milestones, architectural invariants, and verification test results.
- **[DEPLOYMENT_HANDBOOK.md](DEPLOYMENT_HANDBOOK.md)** — Live AWS EC2 (`cprecall.duckdns.org`), Nginx, PM2, DuckDNS, and DynamoDB Cloud operations guide.
- **[code/server/README.md](code/server/README.md)** — Backend API endpoints, DynamoDB repositories, mastery formulas, and scripts.
- **[code/client/README.md](code/client/README.md)** — Frontend architecture, pages, components, and testing guide.
