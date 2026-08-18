# CPRecal — Complete Project Overview

**Date:** 2026-08-18  
**Status:** Production-Ready Phase 1-5 Complete  
**Tech Stack:** React + Vite (Frontend) | Node.js + Express (Backend) | MongoDB (Database)

---

## 🎯 Project Purpose

**CPRecal** is a personalized LeetCode learning, mastery, and recall platform. It observes how users solve LeetCode problems, analyzes submitted code via LLM, calculates problem-level mastery, aggregates mastery at the DSA-pattern level, and schedules personalized future reviews using FSRS (Spaced Repetition Scheduling).

### Core Flow

```
LeetCode → Tampermonkey Extension → LLM Code Analysis → Backend → MongoDB
           ↓
    Problem Mastery + Pattern Mastery + FSRS Scheduling
           ↓
    React Frontend (Personalized Dashboard)
```

---

## 📊 Data Model Architecture

### Global Data (Shared Across Users)

- **Problem**: `leetcodeId`, `title`, `titleSlug`, `difficulty`, `patterns`, `description`

### User-Specific Data (Scoped by `userId`)

| Collection           | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| **User**             | Name, email, passwordHash (BCrypt hashed)             |
| **SolvingSession**   | Start time, end time, total time                      |
| **Submission**       | Each submission attempt (WA, TLE, RE, Accepted, etc.) |
| **AcceptedSolution** | Final accepted code + LLM analysis results            |
| **ProblemMastery**   | Final problem score (0-100) + component breakdown     |
| **PatternMastery**   | Aggregated mastery for each DSA pattern               |
| **FSRSState**        | FSRS rating (1-4), next review date, interval         |
| **ReviewHistory**    | Audit trail of mastery changes                        |

**Critical Security Rule:** EVERY user-specific query MUST filter by `userId: req.user.userId` extracted from the JWT cookie. Never trust client-provided userId.

---

## 🧮 Mastery Calculation Formula

### Problem Mastery Components (Each 0-100)

```
Final Mastery = (SE × 0.25) + (TC × 0.25) + (SUS × 0.20) + (TT × 0.15) + (HU × 0.15)

Where:
  SE  = Solution Efficiency (25%) — user's complexity vs optimal complexity
  TC  = Time Complexity (25%) — normalized comparison
  SUS = Submissions Until Success (20%) — fewer = higher
  TT  = Time Taken (15%) — normalized per difficulty (Easy: 5m, Medium: 15m, Hard: 30m)
  HU  = Hints Used (15%) — each hint reduces by 15%
```

### Component Scoring Details

- **Solution Efficiency**: Perfect match with optimal TC/SC = 100; mismatch = penalty (-30 for TC, -10 for SC)
- **Time Complexity**: Match optimal = 100; worse = ~75
- **Submissions**: `100 - (count - 1) × 20`, min 0
- **Time Taken**: `100 / (minutes / baseline)`, capped at 100
- **Hints Used**: `100 - (hintsCount × 15)`, min 0

### FSRS Rating Mapping

```
Mastery 0–39   → Rating 1 (Learn) → Next review in 1 day
Mastery 40–59  → Rating 2 (Moderate) → Next review in 3 days
Mastery 60–79  → Rating 3 (Good) → Next review in 7 days
Mastery 80–100 → Rating 4 (Excellent) → Next review in 14 days
```

---

## 🏗️ Backend Architecture

### Tech Stack

- **Framework**: Express.js (Node.js)
- **Database**: MongoDB (Atlas)
- **Authentication**: JWT (HTTP-only cookies)
- **Password**: BCrypt (10 rounds)
- **Validation**: Form validation in controllers

### API Endpoints

#### Authentication (`/api/auth`)

| Method | Endpoint    | Auth | Purpose               |
| ------ | ----------- | ---- | --------------------- |
| POST   | `/register` | ❌   | Create new user       |
| POST   | `/login`    | ❌   | Login, set JWT cookie |
| GET    | `/me`       | ✅   | Get current user      |
| POST   | `/logout`   | ✅   | Clear cookie          |

#### Problems (`/api/problems`)

| Method | Endpoint | Auth | Purpose                                                          |
| ------ | -------- | ---- | ---------------------------------------------------------------- |
| GET    | `/`      | ✅   | List problems with filters (difficulty, pattern, status, search) |
| GET    | `/:id`   | ✅   | Get problem details + user's mastery + patterns + FSRS state     |

**Filters**: `difficulty`, `pattern`, `status` (solved/unsolved/recall), `search`, `limit`, `offset`

#### Patterns (`/api/patterns`)

| Method | Endpoint        | Auth | Purpose                                               |
| ------ | --------------- | ---- | ----------------------------------------------------- |
| GET    | `/`             | ✅   | All patterns with user mastery + weak/strong patterns |
| GET    | `/:patternName` | ✅   | Pattern details + problems + user mastery per problem |

#### Dashboard (`/api/dashboard`)

| Method | Endpoint | Auth | Purpose                                                        |
| ------ | -------- | ---- | -------------------------------------------------------------- |
| GET    | `/`      | ✅   | Full dashboard (stats, today's revision, weak/strong patterns) |
| GET    | `/stats` | ✅   | Lightweight stats only                                         |

**Response**: `totalSolved`, `totalAttempted`, `patternsCovered`, `reviewDue`, `todaysRevision[]`, `weakPatterns[]`, `strongPatterns[]`

#### Reviews (`/api/reviews`)

| Method | Endpoint | Auth | Purpose                               |
| ------ | -------- | ---- | ------------------------------------- |
| POST   | `/`      | ✅   | Submit review completion/failure/skip |

#### Ingestion (`/api/ingestion`)

| Method | Endpoint      | Auth | Purpose                                          |
| ------ | ------------- | ---- | ------------------------------------------------ |
| GET    | `/health`     | ❌   | Ingestion health check                           |
| POST   | `/submission` | ✅   | Receive solving data from Tampermonkey extension |

**Submission Payload**:

```json
{
  "problemId": 1,
  "title": "Two Sum",
  "titleSlug": "two-sum",
  "difficulty": "Easy",
  "patterns": ["Hash Table", "Array"],
  "sessionStart": "2026-08-18T10:00:00Z",
  "sessionEnd": "2026-08-18T10:15:00Z",
  "submissionHistory": [
    { "submissionId": "123", "status": "Wrong Answer", ... },
    { "submissionId": "124", "status": "Accepted", ... }
  ],
  "acceptedSubmissionId": "124",
  "acceptedCode": "...",
  "language": "python",
  "hintsUsed": 0,
  "analysisResult": {
    "actualTimeComplexity": "O(n)",
    "actualSpaceComplexity": "O(n)",
    "optimalTimeComplexity": "O(n)",
    "optimalSpaceComplexity": "O(1)",
    "explanation": "..."
  }
}
```

### Services Layer

| File                             | Responsibility                                                   |
| -------------------------------- | ---------------------------------------------------------------- |
| `mastery/scoring.js`             | Component normalization (SE, TC, SUS, TT, HU)                    |
| `mastery/problemMastery.js`      | Calculate & save problem mastery                                 |
| `mastery/patternMastery.js`      | Aggregate pattern mastery from problems                          |
| `fsrs/ratingMapper.js`           | Convert mastery to FSRS rating                                   |
| `fsrs/scheduler.js`              | FSRS state creation/update/review scheduling                     |
| `ingestion/processSubmission.js` | End-to-end flow: Problem → Session → Submission → Mastery → FSRS |
| `dashboard/dashboardService.js`  | Aggregate dashboard stats & due problems                         |

### Middleware

- **`auth.js`**: Extract JWT from cookies, validate, attach `req.user.userId`
- **Error Handler**: Global error handling (Mongoose duplicate, validation, 500s)

### Controllers

- **`authController.js`**: Register, login, getCurrentUser, logout
- **`problemController.js`**: getProblems, getProblem
- **`patternController.js`**: getPatterns, getPattern
- **`dashboardController.js`**: getDashboard, getDashboardStatsOnly
- **`ingestionController.js`**: receiveSubmission, ingestionHealth

---

## 🎨 Frontend Architecture

### Tech Stack

- **Framework**: React 19.2.8 + React Router 7.18.2
- **Build Tool**: Vite
- **Styling**: Tailwind CSS 4.3.3
- **Icons**: Lucide React
- **Charts**: Recharts 3.10.1

### Page Structure

| Page                  | Route           | Purpose                                                           |
| --------------------- | --------------- | ----------------------------------------------------------------- |
| **Home**              | `/`             | Dashboard with KPIs, today's revision, weak/strong patterns       |
| **Problem Library**   | `/problems`     | All problems with search, filters (difficulty, pattern, status)   |
| **Problem Details**   | `/problems/:id` | Individual problem mastery, solving metrics, code, patterns, FSRS |
| **Pattern Dashboard** | `/patterns`     | Cumulative mastery by DSA pattern                                 |
| **Login**             | `/login`        | Public route for authentication                                   |
| **Register**          | `/register`     | Public route for account creation                                 |

### Component Structure

```
src/
├── App.jsx (Router setup)
├── pages/
│   ├── Home/Home.jsx
│   ├── ProblemLibrary/ProblemLibrary.jsx
│   ├── PatternDashboard/PatternDashboard.jsx
│   ├── ProblemDetails/ProblemDetails.jsx
│   ├── Auth/Login.jsx
│   └── Auth/Register.jsx
├── components/
│   ├── auth/ProtectedRoute.jsx, PublicRoute.jsx
│   ├── common/
│   │   ├── DifficultyBadge.jsx
│   │   ├── MasteryBar.jsx
│   │   ├── MasteryIndicator.jsx
│   │   ├── MasteryRing.jsx
│   │   ├── MetricCard.jsx
│   │   ├── PatternTag.jsx
│   │   ├── StatCard.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── EmptyState.jsx
│   └── layout/
│       ├── AppShell.jsx
│       ├── Sidebar.jsx
│       ├── TopHeader.jsx
│       ├── MobileDrawer.jsx
│       └── PageLayout.jsx
├── context/
│   ├── AuthContext.jsx (login, register, logout, user state)
│   └── ThemeContext.jsx (dark/light theme)
├── hooks/
│   └── useApi.js
├── services/
│   ├── api.js (API client with credentials)
│   └── mockData.js (Static data for LeetCode URLs, patterns)
└── utils/
    └── userDisplay.js
```

### API Client (`services/api.js`)

```javascript
// Uses fetch with credentials: 'include' (sends cookies automatically)
// All requests automatically include JWT from HTTP-only cookie

api.auth.register(name, email, password);
api.auth.login(email, password);
api.auth.getMe();
api.auth.logout();
api.getDashboard();
api.getProblems(filters); // { difficulty, pattern, status, search, limit, offset }
api.getProblem(id);
api.getPatterns();
api.getPattern(patternName);
api.submitReview(problemId, status);
```

### Context Providers

- **AuthContext**: Manages login state, auto-checks session on mount, handles register/login/logout
- **ThemeContext**: Dark/light/system theme with localStorage persistence

---

## 🔐 Authentication Flow

### Registration

1. User provides name, email, password
2. Backend validates email format, password length (≥6 chars), no duplicates
3. Password hashed with BCrypt (10 rounds)
4. User created in MongoDB
5. JWT token generated, set as HTTP-only cookie
6. Cookie options: `httpOnly: true`, `sameSite: 'lax'`, `secure: prod-only`, 7-day expiration

### Login

1. User provides email + password
2. Backend finds user, extracts passwordHash, compares with BCrypt
3. JWT generated, set as HTTP-only cookie
4. Frontend automatically includes cookie on all subsequent requests

### Authorization

- Frontend checks `AuthContext.user` to show/hide Protected/Public routes
- Backend `requireAuth` middleware extracts JWT from cookies, validates signature
- `req.user.userId` available to all protected endpoints
- All user-specific queries filtered by `userId: req.user.userId`

---

## 📦 Project Structure

```
cprecall/
├── IMPLEMENTATION_PLAN.md
├── PROJECT_SUMMARY.md (this file)
├── temp.json
│
├── client/ (React Frontend)
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── App.css
│       ├── index.css
│       ├── pages/
│       ├── components/
│       ├── context/
│       ├── services/
│       ├── hooks/
│       ├── utils/
│       └── assets/
│
├── server/ (Node.js Backend)
│   ├── package.json
│   ├── README.md
│   ├── seed.js
│   ├── test-auth.js
│   └── src/
│       ├── app.js (Express setup)
│       ├── server.js (Entry point)
│       ├── config/
│       │   ├── db.js (MongoDB connection)
│       │   └── cookieConfig.js
│       ├── models/ (Mongoose schemas)
│       │   ├── User.js
│       │   ├── Problem.js
│       │   ├── SolvingSession.js
│       │   ├── Submission.js
│       │   ├── AcceptedSolution.js
│       │   ├── ProblemMastery.js
│       │   ├── PatternMastery.js
│       │   ├── FSRSState.js
│       │   └── ReviewHistory.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── problemController.js
│       │   ├── patternController.js
│       │   ├── dashboardController.js
│       │   ├── ingestionController.js
│       │   └── reviewController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── problemRoutes.js
│       │   ├── patternRoutes.js
│       │   ├── dashboardRoutes.js
│       │   ├── ingestionRoutes.js
│       │   └── reviewRoutes.js
│       ├── middleware/
│       │   └── auth.js
│       └── services/
│           ├── mastery/
│           │   ├── scoring.js
│           │   ├── problemMastery.js
│           │   └── patternMastery.js
│           ├── fsrs/
│           │   ├── ratingMapper.js
│           │   └── scheduler.js
│           ├── ingestion/
│           │   └── processSubmission.js
│           └── dashboard/
│               └── dashboardService.js
│
├── scripts/
│   └── seedProblems.js
│
└── CPRecal_Antigravity_Docs/
    ├── AI_MASTER_CONTEXT.md (Non-negotiable rules)
    ├── PROJECT_CONTEXT.md (Complete product flow)
    ├── ARCHITECTURE.md (Folder structure & responsibilities)
    └── ANTIGRAVITY_INSTRUCTIONS.md (Agent instructions)
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 16+
- MongoDB (local or Atlas)
- npm/yarn

### Backend Setup

```bash
cd server
npm install

# Create .env
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/cprecal
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5174
EOF

# Start MongoDB
mongod

# Seed problems
node seed.js

# Start server
npm start
# Server running on http://localhost:5000
```

### Frontend Setup

```bash
cd client
npm install

# Start dev server
npm run dev
# App running on http://localhost:5174
```

### Verify System

```bash
# Backend health check
curl http://localhost:5000/api/health

# Frontend
Open http://localhost:5174
Register/Login
See 51 problems load
```

---

## 📝 Key Endpoints Summary

### Public (No Auth Required)

- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Login
- `GET /api/ingestion/health` — Health check

### Private (Auth Required)

- `GET /api/auth/me` — Current user
- `POST /api/auth/logout` — Logout
- `GET /api/problems` — Problem library with filters
- `GET /api/problems/:id` — Problem details
- `GET /api/patterns` — All patterns
- `GET /api/patterns/:name` — Pattern details
- `GET /api/dashboard` — Full dashboard
- `GET /api/dashboard/stats` — Stats only
- `POST /api/reviews` — Submit review
- `POST /api/ingestion/submission` — Ingestion from extension

---

## 🔒 Security Features

1. **Password Hashing**: BCrypt (10 rounds), never stored plaintext
2. **JWT Authentication**: Signed tokens in HTTP-only cookies
3. **User Data Isolation**: All queries filtered by `userId` from JWT
4. **CORS**: Configured for `localhost:5174` (frontend origin)
5. **Cookie Security**:
   - `httpOnly: true` (inaccessible to JavaScript)
   - `sameSite: 'lax'` (CSRF protection)
   - `secure: true` (HTTPS only in production)
   - `path: /` (available to entire domain)
   - 7-day expiration

---

## 📊 Database Indexes

Key indexes for performance:

- `Problem`: `{ leetcodeId: 1 }`, `{ titleSlug: 1 }`, `{ difficulty: 1 }`, `{ patterns: 1 }`
- `ProblemMastery`: `{ userId: 1, problemId: 1 }` (unique), `{ userId: 1, mastery: -1 }`
- `PatternMastery`: `{ userId: 1, pattern: 1 }` (unique), `{ userId: 1, mastery: -1 }`
- `FSRSState`: `{ userId: 1, problemId: 1 }` (unique), `{ userId: 1, nextReviewDate: 1 }`

---

## 🔄 Ingestion Flow (Extension → Backend)

1. **Extension collects**: Problem metadata, session time, submissions, accepted code
2. **Extension requests LLM**: Sends question name + accepted code
3. **LLM returns**: Complexity analysis (actual & optimal for time & space)
4. **Extension sends to backend**: Complete payload including analysis
5. **Backend processes**:
   - Find or create global Problem record
   - Create SolvingSession record
   - Create Submission records for each attempt
   - Create AcceptedSolution with code + analysis
   - Calculate ProblemMastery (5 components, weighted average)
   - Update PatternMastery (aggregate from all problems for each pattern)
   - Create/Update FSRSState (rating + next review date)
   - Create ReviewHistory (audit trail)
6. **React consumes**: Fetches updated data via `/api/dashboard`, `/api/problems`, etc.

---

## 🎯 Next Steps

### Phase 2 (Not Yet Implemented)

- [ ] Real Tampermonkey extension integration
- [ ] Real LLM code analysis (currently mocked)
- [ ] Advanced FSRS scheduling logic
- [ ] Review UI for recall practice
- [ ] Statistics/analytics dashboard
- [ ] Problem recommendations engine
- [ ] User settings/preferences

### Known Limitations

- FSRS currently uses simplified scheduling (no advanced algorithm)
- No analytics/historical trends yet
- No problem recommendations
- Extension integration is POC only
- No real LLM integration

---

## 📖 Reference Documents

**Must read before modifying code:**

1. [AI_MASTER_CONTEXT.md](CPRecal_Antigravity_Docs/AI_MASTER_CONTEXT.md) — Non-negotiable project rules
2. [PROJECT_CONTEXT.md](CPRecal_Antigravity_Docs/PROJECT_CONTEXT.md) — Complete product flow
3. [ARCHITECTURE.md](CPRecal_Antigravity_Docs/ARCHITECTURE.md) — Recommended structure

---

## ✅ System Status (Last Tested: 2026-08-18)

- ✅ Backend (Express) running on `localhost:5000`
- ✅ Database (MongoDB) connected
- ✅ 51 LeetCode problems seeded
- ✅ Frontend (React) running on `localhost:5174`
- ✅ Authentication working (JWT cookies)
- ✅ API endpoints verified
- ✅ CORS configured
- ✅ End-to-end flow tested
- ✅ User data isolation verified
- ✅ Mastery calculation working
- ✅ FSRS scheduling working

---

**Last Updated:** 2026-08-18  
**Version:** 1.0.0 (Production Ready)
