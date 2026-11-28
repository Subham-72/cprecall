# CPRecall — Complete Project Journey & Architecture Summary

**Current Status:** Production Live on AWS EC2 & AWS DynamoDB Cloud (`http://cprecall.duckdns.org`)  
**Tech Stack:** React 19 + Vite 8 + Tailwind CSS v4 | Node.js + Express | AWS DynamoDB Cloud (`ap-southeast-2`, On-Demand) | MongoDB (Legacy / Optional Dual-Write Standby) | Google Gemini AI | Tampermonkey Extension (`v3.1.0`)

> [!IMPORTANT]
> **LIVE PRODUCTION OVERVIEW**
> CPRecall is deployed on an AWS EC2 `t3.micro` instance (Ubuntu 24.04) behind Nginx and PM2, mapped to **`http://cprecall.duckdns.org`** (`3.106.181.110`), and connected directly to **AWS Cloud DynamoDB** in `ap-southeast-2` (Sydney).
> - **Primary Database:** AWS DynamoDB Cloud (5 tables, 8 GSIs, `PAY_PER_REQUEST`)
> - **Standby Database:** MongoDB dual-write disabled in production (`DUAL_WRITE=false`)
> - **Project Layout:** All deployable code is consolidated under `code/` (`code/client/`, `code/server/`, `code/extension/`)

---

## Chronological Project Journey (Beginning to End)

### Stage 1: Core Platform & MongoDB Foundation
CPRecall began as a full-stack MERN application designed to automate competitive programming retention:
- Built the **Express REST API** with JWT HTTP-only cookie authentication, strict `req.user.userId` multi-user data isolation, and 9 Mongoose models (`User`, `Problem`, `SolvingSession`, `Submission`, `AcceptedSolution`, `ProblemMastery`, `PatternMastery`, `FSRSState`, `ReviewHistory`).
- Implemented the **5-Component Mastery Scoring Engine** (`SE 25% + TC 25% + SUS 20% + TT 15% + HU 15%`) and **FSRS Spaced Repetition Scheduler** (handling cumulative re-solves without creating duplicate mastery records).
- Built the **Smart Problem Recommender** (`/api/recommendations`) enforcing the strict invariant that **Targeted Practice** recommends only fresh/unsolved problems in weak patterns, completely separate from **FSRS Recall** (previously solved problems due for review).
- Integrated **Google Gemini AI** (`/api/analyze`) for context-aware code complexity evaluation and a 7-part pedagogical breakdown.
- Built the **Tampermonkey Userscript** (`cp-recal.user.js`) to track LeetCode solving sessions via GraphQL and submit telemetry automatically.

### Stage 2: UI/UX Pro Max Frontend Redesign & Dynamic Data Audit
- Redesigned the React frontend using developer-SaaS aesthetics, Bento-grid KPIs, Recharts visualizations, responsive breakpoints (375px to 1440px+), and full Light/Dark theme support.
- Conducted an exhaustive hardcoded-data audit to ensure 100% live backend data rendering across `Home`, `ProblemLibrary` (4,000+ problems with dynamic pagination and tag filtering), `ProblemDetails`, and `PatternDashboard`.
- Upgraded the Tampermonkey extension (`v3.0` → `v3.1.0`) with **Extension Key (Bearer JWT)** support and `GM_xmlhttpRequest` to bypass modern browsers' third-party cookie restrictions between `leetcode.com` and the backend.

### Stage 3: MongoDB → AWS DynamoDB 5-Table Migration
To achieve single-digit millisecond reads, serverless scaling, and zero-idle-cost persistence, the database layer was migrated from MongoDB to AWS DynamoDB across 5 verified phases:
1. **Local Foundation & Provisioning**: Set up native DynamoDB Local (`code/server/scripts/installDynamoLocal.js`, Java-based, no Docker) and idempotent table/GSI provisioning (`initLocalDynamo.js`).
2. **Repository Data Access Layer**: Implemented 9 core DynamoDB repositories in `code/server/src/repositories/` (`userRepo`, `problemRepo`, `problemMasteryRepo`, `patternMasteryRepo`, `fsrsStateRepo`, `acceptedSolutionRepo`, `solvingSessionRepo`, `submissionRepo`, `reviewHistoryRepo`) featuring:
   - Transactional email uniqueness reservation (`CPRecal_Users`).
   - Strict GSI sparsity rules eliminating duplicate rows in `DifficultyIndex`.
   - **Claim-Check Overflow Pattern**: Accepted solutions ≥ 300 KB automatically offload to `dynamo-data/s3-overflow/` and decode transparently on read.
3. **Service & Controller Cutover**: Branched services and controllers dynamically via `isDynamoDB()` (`code/server/src/config/dbBackend.js`), mapping `TransactionCanceledException` and `ConditionalCheckFailedException` to HTTP `409`.
4. **Migration & 100% Parity Reconciliation**: Migrated all 4,027 problems, 11,101 pattern adjacencies, 15 users, masteries, solutions, sessions, submissions, and reviews (`migrateMongoToDynamo.js`), verified with 0 discrepancies (`reconcileDatabases.js`), plus an emergency dry-run-verified rollback script (`reverseSyncDynamoToMongo.js`).
5. **AWS Cloud Cutover**: Provisioned all 5 tables and 8 GSIs in AWS `ap-southeast-2` (`PAY_PER_REQUEST`) and verified live cloud integrity.

### Stage 4: Question Library Completion & Concurrency-Safe Progress Reset Engine
- Implemented library completion detection in `dashboardService.js` and `LibraryCompletionModal.jsx` (dismissible per `completionCycle`, or triggering a two-step confirmed reset).
- Built `progressResetRepo.js` and `progressResetService.js` with production-grade safeguards:
  - **Atomic Reset Lock**: Acquires a lock token on `STATS` (`resetStatus = "IN_PROGRESS"`) with a 60-second stale-lock recovery timeout, blocking concurrent submissions (`409 RESET_IN_PROGRESS`).
  - **Distinct-Item Transactions**: Ensures DynamoDB `TransactWriteItems` never target the same item twice in a single transaction.
  - **25-Item Chunked Batch Deletion & Strongly Consistent Verification**: Deletes active mastery, FSRS, and pattern mastery items while preserving immutable historical records (`SolvingSession`, `Submission`, `ReviewHistory`, `AcceptedSolution`), and verifies zero remaining active items before finalizing `resetVersion` and wiping `STATS`.
- Verified across unit, integration, concurrency/stale-lock recovery, and live AWS cloud scale tests, plus 19/19 client Vitest tests.

### Stage 5: `code/` Directory Consolidation & AWS EC2 Production Deployment
- Consolidated all deployable source directories (`client/`, `server/`, `extension/`, and root `node_modules/`) into `code/` for clean separation from documentation.
- Updated `cookieConfig.js` to support `USE_HTTPS` (`sameSite: 'lax', secure: false` for HTTP EC2; `sameSite: 'none', secure: true` when HTTPS/Certbot is enabled).
- Removed temporary QA `demoLibrarySize` overrides from `dashboardService.js` and `problemMasteryRepo.js`.
- Provisioned an AWS EC2 `t3.micro` instance (Ubuntu 24.04 LTS, Free Tier) in `ap-southeast-2`:
  - Installed Node.js 20, Nginx, Git, and PM2.
  - Built `code/client/dist` with Vite (`vite build`) and configured Nginx reverse proxy (`/api/*` → `127.0.0.1:5000`, SPA fallback `try_files`).
  - Started `code/server/src/server.js` via PM2 with `DUAL_WRITE=false` and `DYNAMODB_MODE=cloud`.
  - Mapped custom free domain **`http://cprecall.duckdns.org`** via DuckDNS to EC2 IP `3.106.181.110` and updated `code/extension/cp-recal.user.js`.

---

## DynamoDB 5-Table Architecture

```text
┌─────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────────────┐
│     CPRecal_Users   │     │   CPRecal_Problems  │     │      CPRecal_UserProblemData      │
│ PK: USER#<userId>   │     │ PK: PROBLEM#<id>    │     │ PK: USER#<userId>                 │
│ SK: PROFILE         │     │ SK: META            │     │ SK: MASTERY#<problemId>           │
│ PK: EMAIL#<email>   │     │ PK: PATTERN#<pat>   │     │ SK: SOLUTION#<problemId>          │
│ SK: RESERVATION     │     │ SK: PROBLEM#<id>    │     │ SK: FSRS#<problemId>              │
└─────────────────────┘     └─────────────────────┘     │ SK: STATS (incl. reset locks)     │
                                                        └─────────────────┬─────────────────┘
                                                                          │
                        ┌─────────────────────────────────────────────────┴──┐
                        ▼                                                    ▼
┌───────────────────────────────────────────────┐ ┌───────────────────────────────────────────────┐
│          CPRecal_UserPatternMastery           │ │              CPRecal_UserActivity             │
│ PK: USER#<userId>                             │ │ PK: USER#<userId>                             │
│ SK: PATTERN#<patternName>                     │ │ SK: SESSION#<startTime>#<sessionId>           │
│ GSI: UserPatternMasteryRankIndex (N: mastery) │ │ SK: SUBMISSION#<sid>#<timestamp>#<subId>      │
└───────────────────────────────────────────────┘ │ SK: REVIEW#<reviewedAt>#<problemId>           │
                                                  │ SK: COMPLETION_DISMISSAL                      │
                                                  │ GSI: SessionIdIndex (S: sessionId)            │
                                                  └───────────────────────────────────────────────┘
```

### GSIs & Access Patterns
- **`CPRecal_Problems`**: `LeetcodeIdIndex`, `TitleSlugIndex`, `DifficultyIndex`, `PatternDifficultyIndex`
- **`CPRecal_UserProblemData`**: `FSRSReviewDateIndex`, `ProblemMasteryScoreIndex`
- **`CPRecal_UserPatternMastery`**: `UserPatternMasteryRankIndex`
- **`CPRecal_UserActivity`**: `SessionIdIndex`

---

## Key Commands Reference (`code/` Layout)

```bash
# Client tests (19 Vitest tests across 7 files) & production build
cd code/client && npm test
cd code/client && npm run build

# Server DynamoDB Local daemon & provisioning
cd code/server && npm run db:local
cd code/server && npm run db:init
cd code/server && npm run db:verify

# Server test suites (Repositories, Phase 3 Integration, Phase 5 Cutover, Reconciliation)
cd code/server && npm run db:test
cd code/server && npm run test:phase3
cd code/server && npm run test:phase5
cd code/server && npm run db:reconcile

# Start Express server locally
cd code/server && npm run dev
```

---

**Last Updated:** 2026-11-28 (Live on AWS EC2 + DynamoDB Cloud at `http://cprecall.duckdns.org` under `code/` layout)
