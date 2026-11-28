# CPRecall Frontend (`code/client/`)

React 19 + Vite 8 + Tailwind CSS v4 Single Page Application for CPRecall.

---

## Tech Stack

- **Framework:** React 19 + React Router v7
- **Build Tool:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with Light/Dark theme support
- **Charts & Icons:** Recharts v3 + Lucide React
- **Testing & Linting:** Vitest + React Testing Library + jsdom + Oxlint

---

## Pages & Key Components

- **Routes (`src/App.jsx`)**:
  - `/login`, `/register` — Public authentication routes (`PublicRoute`)
  - `/` (`Home`) — Bento-grid KPIs, Targeted Practice recommendations, FSRS Due Review Queue, and `LibraryCompletionModal`
  - `/problems` (`ProblemLibrary`) — Paginated 4,000+ problem explorer with difficulty, pattern, status, and search filters
  - `/problems/:id` (`ProblemDetails`) — Mastery ring, 5-component score breakdown, 4 complexity cards, 7-card Gemini pedagogical analysis, and accepted code viewer
  - `/patterns` (`PatternDashboard`) — Pattern mastery tier rankings (strong vs. weak patterns)
- **Layout (`src/components/layout/`)**: `AppShell`, `Sidebar`, `TopHeader` (includes **Extension Key** JWT copy button & `ThemeSwitcher`), `MobileDrawer`.
- **API Client (`src/services/api.js`)**: Calls `/api/*` with `credentials: "include"` and automatic `Bearer` header fallback, 15-second GET response caching, and automatic cache invalidation on mutations.

---

## Development & Build Commands

```bash
cd code/client
npm install

# Start Vite dev server (http://localhost:5173, proxies /api -> http://localhost:5000)
npm run dev

# Run Vitest unit & integration test suite (19 tests across 7 files)
npm test

# Run Oxlint
npm run lint

# Build production static bundle (outputs to code/client/dist/)
npm run build
```

In production on AWS EC2, Nginx serves `code/client/dist/` directly and reverse-proxies `/api/*` to Express on port `5000`.
