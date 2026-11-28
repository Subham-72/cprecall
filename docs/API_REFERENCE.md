# REST API Reference — CPRecall

**Base URL (Production):** `http://cprecall.duckdns.org/api`  
**Base URL (Local Dev):** `http://localhost:5000/api`  
**OpenAPI 3.0.3 Spec:** [docs/api/openapi.json](api/openapi.json)  
**Content-Type:** `application/json`

---

## 1. Authentication & Security

Protected endpoints require **one** of the following credentials (`code/server/src/middleware/auth.js`):
1. **HTTP-Only Cookie:** `token=<JWT>` (sent automatically by the React SPA via `credentials: "include"`).
2. **Bearer Token Header:** `Authorization: Bearer <JWT>` (used by the Tampermonkey extension via `GM_xmlhttpRequest`).

### Standard Error Responses

| HTTP Status | Meaning | Common Cause |
|---|---|---|
| `400 Bad Request` | Validation error | Missing required fields or invalid input |
| `401 Unauthorized` | Missing, invalid, or expired JWT | User not logged in or 7-day token expired |
| `404 Not Found` | Route or resource missing | Invalid route or problem ID |
| `409 Conflict` | Conditional / Transaction conflict | Duplicate email on register, or `RESET_IN_PROGRESS` during submission |
| `500 Internal Server Error` | Unhandled server error | Downstream AWS/Gemini failure |

---

## 2. Health Endpoints

### `GET /api/health`
Public liveness check.
- **Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-28T09:00:00.000Z",
    "service": "CPRecal API"
  }
  ```

### `GET /api/ingestion/health`
Public ingestion subsystem health check.

---

## 3. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Registers user (`name`, `email`, `password`), reserves email atomically, sets JWT cookie, returns user + `token`. |
| `POST` | `/api/auth/login` | Public | Verifies credentials (`email`, `password`), sets JWT cookie, returns user + `token`. |
| `GET` | `/api/auth/me` | Required | Returns authenticated user profile (`userId`, `name`, `email`). |
| `POST` | `/api/auth/logout` | Public | Clears the HTTP-only `token` cookie. |

---

## 4. Dashboard & Recommendations (`/api/dashboard`, `/api/recommendations`)

### `GET /api/dashboard` *(Auth Required)*
Returns complete dashboard state for the authenticated user:
- `stats`: `{ totalSolved, totalAttempted, averageMastery, patternsCovered, resetVersion, resetStatus, lastResetAt }`
- `totalProblems`, `isLibraryCompleted`, `completionPromptDismissed`
- `todaysRevision`: Due FSRS items for today/overdue
- `weakPatterns` & `strongPatterns`

### `GET /api/dashboard/stats` *(Auth Required)*
Lightweight KPI endpoint returning user summary metrics.

### `GET /api/recommendations` *(Auth Required)*
Returns strictly **fresh, unsolved** problems targeting the user's weakest patterns (`A -> B` separation invariant).

---

## 5. Problem Library (`/api/problems`)

### `GET /api/problems` *(Auth Required)*
Returns paginated problem catalog merged with the user's mastery/FSRS state.
- **Query Parameters:** `difficulty` (`Easy|Medium|Hard`), `pattern`, `status` (`solved|unsolved`), `search`, `limit` (default `20`), `offset` (default `0`).
- **Response (`200 OK`):**
  ```json
  {
    "problems": [ ... ],
    "total": 4027,
    "limit": 20,
    "offset": 0
  }
  ```

### `GET /api/problems/:id` *(Auth Required)*
Returns full problem metadata, user mastery breakdown (`components`), accepted code solution, and FSRS review state.

---

## 6. Pattern Mastery (`/api/patterns`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/patterns` | Required | Returns all patterns with cumulative mastery, strong/weak tiers, and problem counts. |
| `GET` | `/api/patterns/:patternName` | Required | Returns pattern-specific mastery and associated problems for the user. |

---

## 7. Reviews & FSRS (`/api/reviews`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/reviews` | Required | Submits review outcome (`{ problemId, status: "completed"|"skipped"|"failed", satisfiedByProblemId }`), updates FSRS interval & logs `ReviewHistory`. |
| `GET` | `/api/reviews/due` | Required | Lists all due/overdue FSRS problems chronologically via `FSRSReviewDateIndex`. |

---

## 8. Extension Ingestion & AI Analysis (`/api/analyze`, `/api/ingestion`)

### `POST /api/analyze` *(Auth Required)*
Evaluates accepted code via Google Gemini AI using problem context from DynamoDB.
- **Request Body:** `{ code, problemTitle, difficulty, language, titleSlug }`
- **Response (`200 OK`):** `{ actualTimeComplexity, actualSpaceComplexity, optimalTimeComplexity, optimalSpaceComplexity, explanation, richAnalysis: { problemUnderstanding, yourApproach, correctness, optimalApproach, comparison, efficiencyAssessment, improvementSuggestions } }`

### `POST /api/ingestion/submission` *(Auth Required)*
Processes an end-to-end LeetCode solving session.
- **Request Body:** `{ problemId, title, titleSlug, difficulty, patterns, sessionStart, sessionEnd, submissionHistory, acceptedSubmissionId, acceptedCode, language, hintsUsed, analysisResult }`
- **Response (`200 OK`):** `{ success: true, problem, problemMastery, fsrs, session }`
- **Error (`409 Conflict`):** Returned if `resetStatus === "IN_PROGRESS"` (`code: "RESET_IN_PROGRESS"`).

---

## 9. Library Completion & Progress Reset (`/api/progress`)

### `POST /api/progress/dismiss-completion` *(Auth Required)*
Marks the library completion modal dismissed for the user's current `resetVersion`.

### `POST /api/progress/reset` *(Auth Required)*
Executes the concurrency-safe progress reset:
- Acquires lock token on `STATS`, batch-deletes active mastery/FSRS/pattern items, verifies zero remaining active items, preserves historical records, wipes `STATS`, and increments `resetVersion`.
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Question library progress has been successfully reset. All problems are now incomplete.",
    "resetAt": "2026-11-28T09:00:00.000Z",
    "resetVersion": 1,
    "stats": { "totalSolved": 0, "patternsCovered": 0, "reviewDue": 0, "averageMastery": 0 }
  }
  ```
