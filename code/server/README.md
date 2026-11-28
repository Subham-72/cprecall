# CPRecall Backend (`code/server/`)

**Last Updated:** 2026-11-28  
**Status:** Production Live (AWS DynamoDB Cloud + Express on Port 5000)

---

## Quick Start (Local Development)

### 1. Install Dependencies

```bash
cd code/server
npm install
```

### 2. Environment Setup

Create `code/server/.env` (see `.env.example`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database Backend Selection
DB_BACKEND=dynamodb          # "dynamodb" (primary) or "mongodb"
DYNAMODB_MODE=local          # "local" (port 8000) or "cloud" (AWS)
DUAL_WRITE=false             # Optional shadow sync to MongoDB

# AWS DynamoDB Cloud (required when DYNAMODB_MODE=cloud)
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>

# Optional MongoDB (only if DB_BACKEND=mongodb or DUAL_WRITE=true)
MONGODB_URI=mongodb://localhost:27017/cprecall

# Auth & Cookies
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
USE_HTTPS=false              # Set true when serving over HTTPS

# Gemini AI Code Analysis
GEMINI_API_KEY=<your-gemini-api-key>
```

### 3. Start Database (Local Mode)

If running with `DYNAMODB_MODE=local` (no Docker required; uses Java):

```bash
# One-time install & table provisioning
npm run db:install
npm run db:local             # Starts DynamoDB Local on port 8000
npm run db:init              # Provisions all 5 tables + 8 GSIs
npm run db:verify            # Verifies tables & GSIs
```

### 4. Start Server

```bash
npm run dev                  # Development (nodemon)
npm start                    # Production (node src/server.js)
```

### 5. Verify Backend

```bash
curl http://localhost:5000/api/health
# Response: { "status": "ok", "timestamp": "...", "service": "CPRecal API" }
```

---

## Architecture Overview

### Multi-Backend Support (`src/config/dbBackend.js`)
- `DB_BACKEND=dynamodb` routes traffic through the 10 repositories in `src/repositories/` (against either DynamoDB Local or AWS Cloud DynamoDB).
- `DUAL_WRITE=true` optionally shadow-writes to MongoDB standby.
- `server.js` binds to `PORT` immediately and initializes `problemRepo.initCatalog()` in the background.

### DynamoDB 5-Table Model (`src/config/dynamodb.js`)
- **`CPRecal_Users`**: User profiles (`USER#<id>`) + atomic email reservation locks (`EMAIL#<email>`).
- **`CPRecal_Problems`**: Problem metadata (`PROBLEM#<id>`) + deduplicated pattern adjacency (`PATTERN#<pat>`).
- **`CPRecal_UserProblemData`**: Per-user `MASTERY#`, `SOLUTION#`, `FSRS#`, and `STATS` (including reset lock state).
- **`CPRecal_UserPatternMastery`**: Per-user pattern aggregations + `UserPatternMasteryRankIndex` GSI.
- **`CPRecal_UserActivity`**: Immutable `SESSION#`, `SUBMISSION#`, `REVIEW#`, and `COMPLETION_DISMISSAL` items.

### Critical Security Rule
Every user-specific query MUST scope strictly by the JWT-extracted user ID (`req.user.userId`) — never trust `req.body.userId` or query parameters. `requireAuth` (`src/middleware/auth.js`) accepts both HTTP-only cookies and `Authorization: Bearer <token>` headers (used by the Tampermonkey extension).

---

## API Endpoints

### Health & Authentication
```text
GET    /api/health                      (public)
POST   /api/auth/register               (public)
POST   /api/auth/login                  (public)
GET    /api/auth/me                     (authenticated)
POST   /api/auth/logout                 (public)
```

### Problems & Patterns
```text
GET    /api/problems                    (authenticated) ?difficulty=&pattern=&status=&search=&limit=20&offset=0
GET    /api/problems/:id                (authenticated)
GET    /api/patterns                    (authenticated)
GET    /api/patterns/:patternName       (authenticated)
```

### Dashboard & Recommendations
```text
GET    /api/dashboard                   (authenticated)
GET    /api/dashboard/stats             (authenticated, lightweight)
GET    /api/recommendations             (authenticated — fresh unsolved problems for weak patterns)
```

### Reviews & FSRS
```text
POST   /api/reviews                     (authenticated — body: { problemId, status, satisfiedByProblemId })
GET    /api/reviews/due                 (authenticated)
```

### Extension Ingestion & AI Analysis
```text
GET    /api/ingestion/health            (public)
POST   /api/ingestion/submission        (authenticated — end-to-end solve pipeline)
POST   /api/analyze                     (authenticated — Gemini complexity & 7-part pedagogical feedback)
```

### Library Completion & Progress Reset
```text
POST   /api/progress/reset              (authenticated — concurrency-safe batch reset of active mastery/FSRS/patterns)
POST   /api/progress/dismiss-completion (authenticated — marks completion modal dismissed for current resetVersion)
```

---

## Mastery Calculation & FSRS Mapping

```text
mastery = (SE × 0.25) + (TC × 0.25) + (SUS × 0.20) + (TT × 0.15) + (HU × 0.15)

SE  = Solution Efficiency (25%) — actual vs. optimal TC/SC
TC  = Time Complexity (25%)     — actual vs. optimal TC
SUS = Submissions Until Success (20%) — 100 - (count - 1) × 20
TT  = Time Taken (15%)          — normalized against Easy (5m), Medium (15m), Hard (30m)
HU  = Hints Used (15%)          — 100 - (hintsCount × 15)
```

FSRS rating mapping:
- `0–39` → Rating `1` (`1 day`)
- `40–59` → Rating `2` (`3 days`)
- `60–79` → Rating `3` (`7 days`)
- `80–100` → Rating `4` (`14 days`)

---

## Directory Structure (`code/server/`)

```text
code/server/
├── src/
│   ├── config/          # app/db/dynamodb/dbBackend/cookieConfig
│   ├── controllers/     # analyze, auth, dashboard, ingestion, pattern, problem, progress, recommendation, review
│   ├── middleware/      # auth.js (Cookie + Bearer JWT)
│   ├── models/          # Legacy Mongoose schemas (for dual-write / migration)
│   ├── repositories/    # 10 DynamoDB repositories (incl. progressResetRepo.js, acceptedSolutionRepo.js)
│   ├── routes/          # 9 Express route modules
│   ├── services/        # dashboard, fsrs, ingestion, llm, mastery, progress
│   ├── utils/           # validation.js
│   ├── app.js           # Express app, CORS, route mounting, 409/error middleware
│   └── server.js        # HTTP entrypoint + background catalog init
├── scripts/             # DynamoDB Local, init, migration, reconciliation, reset & scale test suites
└── dynamo-data/         # Local DynamoDB data & s3-overflow/ claim-check directory
```

---

## NPM Scripts

```bash
npm run dev              # Start dev server with nodemon
npm start                # Start production server
npm run db:install       # Download DynamoDB Local binaries
npm run db:local         # Run DynamoDB Local on port 8000
npm run db:init          # Create 5 DynamoDB tables & 8 GSIs
npm run db:verify        # Verify Phase 1 tables & connectivity
npm run db:test          # Run repository integration suite (29 assertions)
npm run test:phase3      # Run Phase 3 service/controller integration suite
npm run test:phase5      # Run Phase 5 end-to-end cutover suite
npm run db:migrate       # Migrate MongoDB collections -> DynamoDB
npm run db:reconcile     # Verify 100% parity between MongoDB & DynamoDB
npm run db:reverse-sync  # Emergency zero-loss DynamoDB -> MongoDB rollback
npm run test:cloud-db    # Verify live AWS Cloud DynamoDB integrity
```
