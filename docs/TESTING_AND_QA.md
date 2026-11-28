# Testing Strategy & QA Verification Matrix — CPRecall

**Last Updated:** 2026-11-28

---

## 1. Testing Pyramid & Strategy

CPRecall validates correctness across four layers:
1. **Frontend Unit & Component Integration (`code/client/src/test/*.test.jsx`)**: Vitest + React Testing Library + jsdom verifying UI rendering, theme switching, auth forms, problem filtering, problem details, dashboard KPIs, and two-step reset modal workflows.
2. **Backend Repository Integration (`code/server/scripts/testAllRepositories.js`)**: Tests all DynamoDB data access patterns, concurrency race conditions, GSI sparsity deduplication, and 350 KB claim-check overflow payloads against DynamoDB Local.
3. **End-to-End Service & Cutover Suites (`testPhase3Integration.js`, `testPhase5Cutover.js`, `run_all_tests.js`)**: Verifies auth isolation, pagination contracts, Tampermonkey ingestion payloads, FSRS interval progression, `A -> B` recommendations, and MongoDB/DynamoDB parity (`reconcileDatabases.js`).
4. **Concurrency, Lock Recovery & Live AWS Cloud Scale (`testProgressReset.js`, `testProductionEndToEnd.js`, `testAwsCloudResetLargeLibrary.js`)**: Verifies >60s stale lock recovery, distinct-item DynamoDB transactions, multi-account isolation, and live AWS DynamoDB `ap-southeast-2` execution.

---

## 2. Verification Results Matrix

| Suite / Command | Scope | Result | Key Assertions Verified |
|---|---|---|---|
| `cd code/client && npm test` | Frontend (Vitest, 7 files) | **19/19 Passed** | Auth, Dashboard KPIs, Patterns, Problem Details (5-component + 7-part AI), Problems filtering, Reset Modal error/retry & confirmation, Theme |
| `cd code/client && npm run build` | Production Bundle | **Passed (~1.0s)** | Vite 8 bundle compiles cleanly with 0 errors |
| `cd code/server && npm run db:test` | DynamoDB Repositories | **29/29 Passed** | 5-way concurrent registration lock, GSI deduplication, re-solve `totalSolved` safety, 350 KB overflow |
| `cd code/server && npm run test:phase3` | Controllers & Services | **11/11 Passed** | Auth, Problem Library, Ingestion, Pattern, Dashboard, Review, Recommendations |
| `cd code/server && npm run db:reconcile` | MongoDB ↔ DynamoDB Parity | **100% Parity** | 0 discrepancies across 4,027 problems, 11,101 pattern adjacencies, and all user records |
| `cd code/server && npm run test:phase5` | End-to-End Cutover | **17/17 Passed** | Full ingestion, FSRS due reviews, `A -> B` recall invariant, dry-run rollback |
| Reset Safeguards & E2E (`testProgressReset.js`, `testProductionEndToEnd.js`) | Completion & Reset Engine | **Passed** | Distinct-item transactions, >60s stale lock recovery, multi-account isolation, history preservation |
| Live AWS Cloud Scale (`testAwsCloudResetLargeLibrary.js`) | AWS `ap-southeast-2` | **Passed** | Live DynamoDB Cloud pagination, retries, and cleanup (`cleanAwsTestFixtures.js`) |
| Production Smoke Check | `http://cprecall.duckdns.org/api/health` | **200 OK** | Nginx reverse proxy → Express PM2 → AWS DynamoDB Cloud active |
