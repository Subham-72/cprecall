# Software Requirements Specification (SRS) — CPRecall

**Version:** 2.0  
**Status:** Approved & Implemented  
**Last Updated:** 2026-11-28

---

## 1. Introduction

### 1.1 Purpose
CPRecall is an automated competitive programming learning, mastery evaluation, and spaced-repetition scheduling platform. It eliminates manual spreadsheet tracking for LeetCode practitioners by observing live problem-solving sessions, analyzing accepted code with an LLM, computing objective mastery scores, and scheduling personalized reviews.

### 1.2 Scope
- **In Scope:**
  - Browser-based session capture on `leetcode.com/problems/*` via Tampermonkey (`code/extension/cp-recal.user.js`).
  - AI-powered complexity and pedagogical analysis using Google Gemini (`POST /api/analyze`).
  - 5-component mathematical mastery scoring and per-pattern aggregation.
  - FSRS-inspired spaced repetition scheduling and fresh-problem recommendations.
  - Multi-user web dashboard (`code/client/`) with problem library, pattern analytics, and concurrency-safe progress reset.
  - Cloud-hosted persistence on AWS DynamoDB (`ap-southeast-2`) and deployment on AWS EC2.
- **Out of Scope:**
  - Hosting or executing user code in a custom online judge sandbox (execution is handled by LeetCode).
  - Supporting platforms other than LeetCode in the v3.1.0 userscript.

### 1.3 Target Audience & User Personas
1. **Competitive Programmer / Interview Candidate (End User):** Solves LeetCode problems, reviews due problems daily, and practices weak DSA patterns.
2. **Evaluator / Technical Reviewer:** Audits system architecture, database invariants, security, and live cloud deployment.
3. **System Maintainer / Operator:** Manages EC2, PM2, Nginx, DuckDNS, and DynamoDB Cloud operations.

---

## 2. Functional Requirements

| ID | Feature | Requirement Description |
|---|---|---|
| **FR-01** | **User Authentication** | Users shall register and log in securely with `bcrypt`-hashed passwords and JWT sessions. Duplicate email registrations shall be rejected atomically with HTTP `409`. |
| **FR-02** | **Multi-User Isolation** | Every user-specific read and write shall scope strictly to `req.user.userId` extracted from the verified JWT. Users shall never read or mutate another user's progress. |
| **FR-03** | **Extension Key Sync** | Authenticated users shall be able to copy a signed JWT ("Extension Key") from the dashboard and save it in the Tampermonkey widget to authenticate cross-origin requests via `Authorization: Bearer <token>`. |
| **FR-04** | **Automated Session Capture** | The Tampermonkey extension shall detect problem metadata, track total solving time, record failed attempts, and fetch accepted submission code/runtime/memory from LeetCode GraphQL. |
| **FR-05** | **Context-Aware LLM Analysis** | Upon an Accepted submission, the backend shall evaluate user code against the problem's description and constraints using Gemini AI, returning actual/optimal Time & Space Complexity plus a 7-part pedagogical breakdown. |
| **FR-06** | **Mastery Scoring & Aggregation** | The backend shall calculate a weighted `0–100` Problem Mastery score (`SE 25% + TC 25% + SUS 20% + TT 15% + HU 15%`) and aggregate cumulative Pattern Mastery across each problem's DSA tags. |
| **FR-07** | **FSRS Spaced Repetition** | Problem mastery shall map to FSRS ratings (`1–4`) to schedule `nextReviewDate`. Re-solving an existing problem shall update state cumulatively without creating duplicate mastery records or double-counting `totalSolved`. |
| **FR-08** | **Targeted Practice (`A -> B`)** | The recommender (`GET /api/recommendations`) shall suggest strictly **fresh, unsolved** problems targeting the user's weakest patterns, remaining completely separate from FSRS recall (solved problems due for review). |
| **FR-09** | **Problem Library & Filtering** | Users shall browse, search, paginate, and filter the 4,027+ problem catalog by difficulty, pattern, and user completion status. |
| **FR-10** | **Library Completion & Atomic Reset** | When all library problems are solved, the dashboard shall display a completion modal (dismissible per `resetVersion`). Users may trigger a two-step reset that atomically deletes active mastery, FSRS, and pattern records while preserving historical sessions/submissions/reviews. |

---

## 3. Non-Functional Requirements (NFRs)

| Category | Requirement | Implementation |
|---|---|---|
| **Performance** | Dashboard KPI lookups shall execute in single-digit milliseconds without full-table scans. | Pre-aggregated `STATS` item (`PK: USER#<id>, SK: STATS`) + sparse GSIs (`FSRSReviewDateIndex`, `UserPatternMasteryRankIndex`). |
| **Scalability** | System shall handle oversized code/analysis payloads exceeding DynamoDB's 400 KB item limit. | Claim-check overflow pattern in `acceptedSolutionRepo.js` offloads payloads ≥ 300 KB to `dynamo-data/s3-overflow/`. |
| **Concurrency & Integrity** | Concurrent registrations and progress resets shall not corrupt state or race. | `TransactWriteItems` email reservation lock (`CPRecal_Users`); reset lock token with 60s stale-lock recovery and `409 RESET_IN_PROGRESS` guard. |
| **Security** | Passwords shall never be stored in plaintext; cross-origin extension requests shall not expose Gemini API keys client-side. | `bcryptjs` hashing; Gemini calls proxied server-side via `POST /api/analyze`; JWT signed with `JWT_SECRET`. |
| **Availability & Cost** | Production deployment shall operate 24/7 within AWS Free Tier constraints. | AWS EC2 `t3.micro` + PM2 auto-restart + Nginx + DynamoDB `PAY_PER_REQUEST` (`\$0/month` within Free Tier limits). |
