# System Architecture & Design Document (ADD) — CPRecall

**Version:** 2.0  
**Last Updated:** 2026-11-28

---

## 1. C4 Model — Level 1: System Context

CPRecall connects three external actors/systems around its core platform:

```mermaid
flowchart LR
    User["Competitive Programmer<br/>(Web Browser)"]
    LeetCode["LeetCode Platform<br/>(GraphQL API & Problem Pages)"]
    Gemini["Google Gemini AI<br/>(LLM Analysis API)"]
    CPRecall["CPRecall Platform<br/>(Web App + REST API + DynamoDB)"]

    User -- "Views dashboard, library, patterns & reviews" --> CPRecall
    User -- "Solves DSA problems" --> LeetCode
    LeetCode -- "Extension captures session & code" --> CPRecall
    CPRecall -- "Evaluates code complexity & pedagogy" --> Gemini
```

---

## 2. C4 Model — Level 2: Container Architecture

```mermaid
flowchart TB
    subgraph "Client Tier (User Browser)"
        SPA["React 19 SPA<br/>(Vite 8, Tailwind v4, Recharts)<br/>http://cprecall.duckdns.org"]
        EXT["Tampermonkey Userscript v3.1.0<br/>(code/extension/cp-recal.user.js)<br/>Runs on leetcode.com/problems/*"]
    end

    subgraph "Compute Tier (AWS EC2 t3.micro — Ubuntu 24.04)"
        NGINX["Nginx Reverse Proxy (:80)<br/>- / serves code/client/dist<br/>- /api/* proxies to :5000"]
        API["Node.js 20 + Express API (:5000)<br/>Managed by PM2 (cprecall-backend)"]
        DISK["Claim-Check Overflow Dir<br/>code/server/dynamo-data/s3-overflow/"]
    end

    subgraph "Data & AI Tier (Cloud)"
        DDB[("AWS DynamoDB Cloud<br/>ap-southeast-2 (Sydney)<br/>5 Tables + 8 GSIs (On-Demand)")]
        AI["Google Gemini API<br/>(@google/genai)"]
    end

    SPA -- "HTTP + Cookie / Bearer JWT" --> NGINX
    EXT -- "GM_xmlhttpRequest + Bearer JWT" --> NGINX
    NGINX --> API
    API -- "AWS SDK v3" --> DDB
    API -- "Payloads >= 300 KB" --> DISK
    API -- "HTTPS" --> AI
```

---

## 3. End-to-End Ingestion & Mastery Data Flow

```mermaid
sequenceDiagram
    actor U as User (LeetCode)
    participant E as Tampermonkey Extension
    participant A as Express API (/api)
    participant G as Gemini AI
    participant D as AWS DynamoDB

    U->>E: Opens LeetCode problem (timer starts)
    U->>E: Submits code (attempts tracked via GraphQL)
    U->>E: Gets Accepted
    E->>A: POST /api/analyze (Bearer JWT, code, titleSlug)
    A->>D: Fetch problem description & constraints
    A->>G: Prompt with code + problem context
    G-->>A: TC/SC + 7-part richAnalysis
    A-->>E: Return analysis JSON
    E->>U: Render Efficiency Score & Analysis in widget
    U->>E: Enter hintsUsed & click "Submit to CPRecal"
    E->>A: POST /api/ingestion/submission
    A->>D: Check reset lock (abort 409 if IN_PROGRESS)
    A->>D: Save SolvingSession, Submissions, AcceptedSolution
    A->>D: Compute 5-component Mastery & update STATS
    A->>D: Update PatternMastery & FSRSState
    A-->>E: Return Mastery + Next Review Date
```

---

## 4. Database Design (AWS DynamoDB 5-Table Architecture)

CPRecall uses a purpose-built 5-table DynamoDB schema with 8 Global Secondary Indexes (GSIs):

| Table | Partition Key (`PK`) | Sort Key (`SK`) | GSIs | Purpose |
|---|---|---|---|---|
| **`CPRecal_Users`** | `USER#<userId>` / `EMAIL#<email>` | `PROFILE` / `RESERVATION` | — | User profiles + transactional email uniqueness lock |
| **`CPRecal_Problems`** | `PROBLEM#<id>` / `PATTERN#<pat>` | `META` / `PROBLEM#<id>` | `LeetcodeIdIndex`, `TitleSlugIndex`, `DifficultyIndex`, `PatternDifficultyIndex` | 4,027+ problem catalog + deduplicated pattern adjacency |
| **`CPRecal_UserProblemData`** | `USER#<userId>` | `MASTERY#<pid>`, `SOLUTION#<pid>`, `FSRS#<pid>`, `STATS` | `FSRSReviewDateIndex`, `ProblemMasteryScoreIndex` | Per-user problem state, pre-aggregated `STATS`, and reset lock fields |
| **`CPRecal_UserPatternMastery`** | `USER#<userId>` | `PATTERN#<pattern>` | `UserPatternMasteryRankIndex` | Cumulative pattern mastery for weak/strong ranking |
| **`CPRecal_UserActivity`** | `USER#<userId>` | `SESSION#...`, `SUBMISSION#...`, `REVIEW#...`, `COMPLETION_DISMISSAL` | `SessionIdIndex` | Immutable append-only telemetry & cycle dismissal markers |

### Key Design Invariants
1. **Strict GSI Sparsity (`CPRecal_Problems`)**: Top-level `difficulty` and `title` attributes exist **only** on `SK: META` items. Pattern adjacency items (`PK: PATTERN#<pat>`) use `patternGSI_PK` and `patternGSI_SK`, ensuring zero duplicate entries in `DifficultyIndex`.
2. **Claim-Check Overflow (`acceptedSolutionRepo.js`)**: Any accepted solution + analysis payload `>= 300 KB` is transparently written to `code/server/dynamo-data/s3-overflow/` and referenced by pointer in DynamoDB.
3. **Database Abstraction (`dbBackend.js`)**: Services branch via `isDynamoDB()` and optionally shadow-sync to MongoDB when `DUAL_WRITE=true` (disabled in production with `DUAL_WRITE=false`).

---

## 5. Mathematical Models

### 5.1 Problem Mastery Formula (`code/server/src/services/mastery/scoring.js`)
$$\text{Mastery} = (\text{SE} \times 0.25) + (\text{TC} \times 0.25) + (\text{SUS} \times 0.20) + (\text{TT} \times 0.15) + (\text{HU} \times 0.15)$$

- **SE (25%) — Solution Efficiency:** Compares user's actual Time & Space Complexity against optimal TC/SC.
- **TC (25%) — Time Complexity:** Evaluates asymptotic time complexity against optimal target.
- **SUS (20%) — Submissions Until Success:** $100 - (\text{attempts} - 1) \times 20$.
- **TT (15%) — Time Taken:** Normalized against difficulty benchmarks (`Easy: 5m`, `Medium: 15m`, `Hard: 30m`).
- **HU (15%) — Hints Used:** $100 - (\text{hintsCount} \times 15)$.

### 5.2 FSRS Rating Mapping
- `0–39` → Rating `1` (`1 day` interval)
- `40–59` → Rating `2` (`3 days` interval)
- `60–79` → Rating `3` (`7 days` interval)
- `80–100` → Rating `4` (`14 days` interval)

---

## 6. Concurrency-Safe Progress Reset State Machine

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> IN_PROGRESS: acquireResetLock(userId) generates resetToken
    IN_PROGRESS --> IN_PROGRESS: batchDeleteKeys (25-item chunks + heartbeat)
    IN_PROGRESS --> FAILED: Verification detects remaining items or error
    FAILED --> IN_PROGRESS: Stale lock (>60s) or retry acquires new resetToken
    IN_PROGRESS --> IDLE: verifyAllDeleted() clean -> finalizeResetSuccess() wipes STATS & increments resetVersion
```

- **Distinct-Item Transactions:** DynamoDB transactions never reference the same `STATS` item with multiple actions.
- **Submission Guard:** `processSubmission.js` checks `isResetInProgress(userId)` and rejects concurrent writes with `409 RESET_IN_PROGRESS`.
- **Immutable History:** `SolvingSession`, `Submission`, `ReviewHistory`, and `AcceptedSolution` items in `CPRecal_UserActivity` / `SOLUTION#` are preserved across resets.
