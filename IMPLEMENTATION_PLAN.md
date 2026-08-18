# CPRecal Backend Implementation Plan

## Replace Mock Data with Real MongoDB + Express Backend

**Date:** 2026-08-18  
**Status:** PLANNING PHASE  
**Goal:** Replace mock data with production-ready backend while maintaining existing frontend UI

---

## 1. PROJECT SNAPSHOT

### Current State

- ✅ React frontend fully functional with mock data
- ✅ Authentication system working (JWT, HTTP-only cookies)
- ✅ User model in MongoDB
- ✅ Mock problem/pattern/mastery data
- ❌ Real problem data persistence
- ❌ Real mastery calculation backend
- ❌ Real FSRS scheduling
- ❌ Extension ingestion endpoint

### Target State

- ✅ Real MongoDB collections for all data types
- ✅ Backend calculates all mastery/FSRS
- ✅ Multi-user data isolation
- ✅ Extension can submit solving data
- ✅ Frontend consumes real APIs
- ✅ All frontend screens show real user data

---

## 2. CORE ARCHITECTURE OVERVIEW

### Data Flow (Real Backend)

```
LeetCode
   ↓
Tampermonkey Extension
   ↓
LLM Code Analysis
   ↓
Backend Ingestion API
   ↓
┌────────────────────────────────────────┐
│           MongoDB                      │
├────────────────────────────────────────┤
│ Global:                                │
│  └─ Problem (ID, title, patterns)      │
│                                        │
│ User-Specific (userId scoped):         │
│  ├─ SolvingSession                     │
│  ├─ Submission                         │
│  ├─ AcceptedSolution                   │
│  ├─ ProblemMastery                     │
│  ├─ PatternMastery                     │
│  ├─ FSRSState                          │
│  └─ ReviewHistory                      │
└────────────────────────────────────────┘
   ↓
Backend Services (Mastery, FSRS, Dashboard)
   ↓
Real APIs
   ↓
React Frontend (Authenticated)
   ↓
Personalized Dashboard/Library/Patterns
```

### Key Principle: User Data Isolation

- **EVERY** user-specific query must use: `{ userId: req.user.userId }`
- **NEVER** trust `req.body.userId`, `req.query.userId`, or URL parameters
- Authentication middleware extracts `req.user.userId` from JWT cookie
- This is NON-NEGOTIABLE for multi-user safety

---

## 3. MASTERY FORMULA (FIXED WEIGHTS)

```
Problem Mastery = (SE × 0.25) + (TC × 0.25) + (SUS × 0.20) + (TT × 0.15) + (HU × 0.15)

Where:
  SE  = Solution Efficiency (25%)
  TC  = Time Complexity (25%)
  SUS = Submissions Until Success (20%)
  TT  = Time Taken (15%)
  HU  = Hints Used (15%)

All components normalized to 0-100 scale.
Result: 0-100 mastery score.
```

**IMPORTANT:** These weights are fixed project requirements. Do NOT change.

### Normalization Strategy

- **Solution Efficiency:** Compare user's actual TC/SC vs optimal TC/SC
- **Time Complexity:** Score based on user's TC vs optimal TC (with bonus if better)
- **Submissions Until Success:** Scale inversely (1 submission = 100, N submissions = lower score)
- **Time Taken:** Normalize against difficulty-based expectations (Easy/Medium/Hard)
- **Hints Used:** Penalize hints proportionally (0 hints = 100, N hints = lower score)

---

## 4. FSRS MAPPING & REVIEW SCHEDULING

```
Mastery Range  →  FSRS Rating  →  Scheduling Impact
0-39           →  1            →  Learn (frequent review)
40-59          →  2            →  Moderate (needs practice)
60-79          →  3            →  Good (regular review)
80-100         →  4            →  Excellent (spaced review)
```

- FSRS scheduling determines `nextReviewDate` and `intervalDays`
- User-specific FSRS state is persisted per problem
- "Due today" = `nextReviewDate <= now`

---

## 5. DATABASE MODELS

### ✅ EXISTING

- **User** (server/src/models/User.js)
  - `name`, `email`, `passwordHash`, `createdAt`, `updatedAt`

### ❌ TO IMPLEMENT

#### Problem (GLOBAL - shared by all users)

```javascript
{
  _id: ObjectId,
  leetcodeId: Number (unique),
  title: String,
  titleSlug: String (unique),
  difficulty: "Easy" | "Medium" | "Hard",
  patterns: [String], // DSA pattern names
  createdAt: Date,
}
```

**Index:** `{ leetcodeId: 1 }`, `{ titleSlug: 1 }`

---

#### SolvingSession (USER-SPECIFIC)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),
  startTime: Date,
  endTime: Date,
  totalTimeSeconds: Number,
  createdAt: Date,
}
```

**Index:** `{ userId: 1, problemId: 1, startTime: -1 }`  
**Uniqueness:** One session per solve attempt

---

#### Submission (USER-SPECIFIC)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),
  sessionId: ObjectId (ref: SolvingSession),
  submissionId: String (from LeetCode),
  status: "Accepted" | "Wrong Answer" | "Time Limit Exceeded" | etc,
  runtime: Number (ms, nullable),
  memory: Number (KB, nullable),
  language: String,
  timestamp: Date,
  createdAt: Date,
}
```

**Index:** `{ userId: 1, problemId: 1 }`, `{ sessionId: 1 }`

---

#### AcceptedSolution (USER-SPECIFIC - only for Accepted submissions)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),
  submissionId: ObjectId (ref: Submission, the Accepted one),
  code: String (full source),
  language: String,
  runtime: Number (ms),
  memory: Number (KB),
  analysisResult: {
    actualTimeComplexity: String,     // e.g., "O(n)"
    actualSpaceComplexity: String,    // e.g., "O(1)"
    optimalTimeComplexity: String,
    optimalSpaceComplexity: String,
    explanation: String,
  },
  createdAt: Date,
}
```

**Index:** `{ userId: 1, problemId: 1 }` (one per user per problem)

---

#### ProblemMastery (USER-SPECIFIC - ONE per user per problem)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),

  // Raw observations (never change)
  solvingSessionId: ObjectId (ref: SolvingSession, first Accepted session),
  acceptedSubmissionId: ObjectId (ref: Submission),
  totalSubmissions: Number,
  solvedAt: Date,

  // Mastery components (0-100)
  components: {
    solutionEfficiency: Number,
    timeComplexity: Number,
    submissionsUntilSuccess: Number,
    timeTaken: Number,
    hintsUsed: Number,
  },

  // Final mastery (0-100, weighted average)
  mastery: Number,

  // Supporting metrics
  hintsUsedCount: Number,
  totalTimeSeconds: Number,

  updatedAt: Date,
  createdAt: Date,
}
```

**Index:** `{ userId: 1, problemId: 1 }` (unique compound)

---

#### PatternMastery (USER-SPECIFIC)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  pattern: String, // Pattern name (e.g., "Two Pointers")

  // Aggregate from ProblemMastery records for this user + pattern
  totalProblemsAttempted: Number,
  totalProblemsSolved: Number,

  // Weighted average of component masteries
  mastery: Number (0-100),

  // Derived from component averages
  components: {
    solutionEfficiency: Number,
    timeComplexity: Number,
    submissionsUntilSuccess: Number,
    timeTaken: Number,
    hintsUsed: Number,
  },

  updatedAt: Date,
  createdAt: Date,
}
```

**Index:** `{ userId: 1, pattern: 1 }` (unique compound)  
**Recalculated:** After each ProblemMastery update

---

#### FSRSState (USER-SPECIFIC)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),

  // FSRS scheduling
  rating: Number (1, 2, 3, or 4),
  nextReviewDate: Date,
  intervalDays: Number,
  easeFactor: Number (default 2.5),

  // Review history (raw data for later recalculation)
  reviewHistory: [
    {
      reviewedAt: Date,
      rating: Number,
      intervalBefore: Number,
    }
  ],

  createdAt: Date,
  updatedAt: Date,
}
```

**Index:** `{ userId: 1, problemId: 1 }` (unique compound), `{ userId: 1, nextReviewDate: 1 }`

---

#### ReviewHistory (USER-SPECIFIC - optional audit trail)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  problemId: ObjectId (ref: Problem),
  reviewedAt: Date,
  previousMastery: Number,
  newMastery: Number,
  fsrsRating: Number,
  status: String, // "completed", "skipped", etc
  createdAt: Date,
}
```

**Index:** `{ userId: 1, reviewedAt: -1 }`  
**Purpose:** Audit trail for analytics/recalculation

---

## 6. BACKEND FOLDER STRUCTURE

```
server/src/
├── config/
│   ├── db.js (✅ existing)
│   ├── env.js (NEW)
│   └── cookieConfig.js (✅ existing)
│
├── models/ (Mongoose schemas)
│   ├── User.js (✅ existing)
│   ├── Problem.js (NEW)
│   ├── SolvingSession.js (NEW)
│   ├── Submission.js (NEW)
│   ├── AcceptedSolution.js (NEW)
│   ├── ProblemMastery.js (NEW)
│   ├── PatternMastery.js (NEW)
│   ├── FSRSState.js (NEW)
│   └── ReviewHistory.js (NEW)
│
├── controllers/
│   ├── authController.js (✅ existing)
│   ├── problemController.js (NEW)
│   ├── patternController.js (NEW)
│   ├── dashboardController.js (NEW)
│   ├── reviewController.js (NEW)
│   └── ingestionController.js (NEW - extension endpoint)
│
├── routes/
│   ├── authRoutes.js (✅ existing)
│   ├── problemRoutes.js (NEW)
│   ├── patternRoutes.js (NEW)
│   ├── dashboardRoutes.js (NEW)
│   ├── reviewRoutes.js (NEW)
│   └── ingestionRoutes.js (NEW - extension endpoint)
│
├── middleware/
│   ├── auth.js (✅ existing)
│   ├── errorHandler.js (✅ existing in app.js)
│   └── validation.js (NEW - input validation)
│
├── services/
│   ├── mastery/
│   │   ├── problemMastery.js (NEW - calculates problem mastery)
│   │   ├── patternMastery.js (NEW - aggregates pattern mastery)
│   │   └── scoring.js (NEW - normalization formulas)
│   │
│   ├── fsrs/
│   │   ├── scheduler.js (NEW - FSRS scheduling)
│   │   └── ratingMapper.js (NEW - mastery → rating)
│   │
│   ├── ingestion/
│   │   └── processSubmission.js (NEW - end-to-end submission flow)
│   │
│   └── dashboard/
│       └── dashboardService.js (NEW - calculate dashboard stats)
│
├── utils/
│   └── normalization.js (NEW - helper functions)
│
├── validators/
│   └── submission.js (NEW - validate ingestion payload)
│
├── app.js (✅ existing - add new routes)
└── server.js (✅ existing)

scripts/
├── seedProblems.js (NEW - populate global problems)
└── seedTestUser.js (NEW - optional: create test users with data)
```

---

## 7. API ENDPOINT DESIGN

### EXISTING (KEEP WORKING)

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me (requires auth)
POST   /api/auth/logout
```

### NEW - PROBLEMS & LIBRARY

#### GET /api/problems

**Authenticated, scoped to current user**

Query params:

- `difficulty`: "Easy" | "Medium" | "Hard"
- `pattern`: pattern name (e.g., "Two Pointers")
- `status`: "solved" | "unsolved" | "recall" (due)
- `search`: search term (title)
- `limit`, `offset`: pagination

Response:

```json
{
  "problems": [
    {
      "id": "...",
      "leetcodeId": 1,
      "title": "Two Sum",
      "titleSlug": "two-sum",
      "difficulty": "Easy",
      "patterns": ["Hash Map", "Two Pointers"],
      "userState": {
        "solved": true,
        "mastery": 92,
        "nextReviewDate": "2026-08-20",
        "reviewDue": false
      }
    }
  ],
  "total": 150
}
```

**Implementation:**

1. Query `Problem` collection (all)
2. For each problem, LEFT JOIN with `ProblemMastery` WHERE userId = req.user.userId
3. Include `userState` (or null if unsolved)
4. Apply filters
5. Return combined result

---

#### GET /api/problems/:id

**Authenticated, returns user-specific data**

Response:

```json
{
  "problem": {
    "id": "...",
    "leetcodeId": 1,
    "title": "Two Sum",
    "titleSlug": "two-sum",
    "difficulty": "Easy",
    "patterns": ["Hash Map", "Two Pointers"]
  },
  "userState": {
    "mastery": 92,
    "masteryBreakdown": {
      "solutionEfficiency": 95,
      "timeComplexity": 100,
      "submissionsUntilSuccess": 90,
      "timeTaken": 85,
      "hintsUsed": 90
    },
    "solvingData": {
      "timeTakenSeconds": 503,
      "submissions": 1,
      "hintsUsed": 0,
      "solvedAt": "2026-08-15T10:30:00Z"
    },
    "acceptedSolution": {
      "language": "Python3",
      "runtime": 76,
      "memory": 42.4,
      "code": "...",
      "analysis": {
        "actualTimeComplexity": "O(n)",
        "optimalTimeComplexity": "O(n)",
        "actualSpaceComplexity": "O(n)",
        "optimalSpaceComplexity": "O(n)",
        "explanation": "..."
      }
    },
    "fsrs": {
      "rating": 4,
      "nextReviewDate": "2026-08-20",
      "intervalDays": 5,
      "reviewDue": false
    },
    "patternsWithMastery": [
      {
        "name": "Hash Map",
        "cumulativeMastery": 91,
        "totalProblems": 18,
        "solvedProblems": 7
      }
    ]
  }
}
```

**Implementation:**

1. Fetch `Problem` by ID
2. Fetch `ProblemMastery` WHERE userId = req.user.userId AND problemId
3. Fetch `AcceptedSolution` WHERE userId = req.user.userId AND problemId
4. Fetch `FSRSState` WHERE userId = req.user.userId AND problemId
5. For each pattern on problem, fetch `PatternMastery`
6. Combine into response

---

### NEW - PATTERNS

#### GET /api/patterns

**Authenticated, returns user's pattern mastery**

Response:

```json
{
  "patterns": [
    {
      "id": "two-pointers",
      "name": "Two Pointers",
      "mastery": 82,
      "masteryBreakdown": { ... },
      "totalProblemsAttempted": 25,
      "totalProblemsSolved": 8,
      "nextRecall": "2026-08-17",
      "recallDue": true,
      "intervalDays": 4
    }
  ],
  "weakPatterns": [ ... ], // Bottom 3
  "strongPatterns": [ ... ] // Top 3
}
```

**Implementation:**

1. Query all `PatternMastery` WHERE userId = req.user.userId
2. Sort by mastery descending
3. Extract weakPatterns (lowest 3)
4. Extract strongPatterns (highest 3)

---

#### GET /api/patterns/:patternName

**Authenticated**

Response:

```json
{
  "pattern": {
    "name": "Two Pointers",
    "mastery": 82,
    "masteryBreakdown": { ... },
    "totalProblemsAttempted": 25,
    "totalProblemsSolved": 8
  },
  "problems": [
    {
      "id": "...",
      "title": "Two Sum",
      "difficulty": "Easy",
      "userMastery": 92,
      "solved": true
    }
  ]
}
```

**Implementation:**

1. Fetch `PatternMastery` WHERE userId AND pattern
2. Query `Problem` WHERE patterns includes pattern
3. For each problem, LEFT JOIN `ProblemMastery` for this user
4. Return combined

---

### NEW - DASHBOARD

#### GET /api/dashboard

**Authenticated**

Response:

```json
{
  "stats": {
    "totalSolved": 12,
    "totalAttempted": 30,
    "patternsCovered": 8,
    "streak": 5
  },
  "todaysRevision": [
    {
      "id": "...",
      "title": "Two Sum",
      "patterns": ["Hash Map", "Two Pointers"],
      "difficulty": "Easy",
      "masteryScore": 92,
      "patternMastery": {
        "Two Pointers": 82,
        "Hash Map": 91
      },
      "reviewStatus": "due"
    }
  ],
  "weakPatterns": [ ... ],
  "strongPatterns": [ ... ]
}
```

**Implementation:**

1. Query `ProblemMastery` WHERE userId COUNT (for totalSolved)
2. Query `SolvingSession` WHERE userId COUNT (for totalAttempted)
3. Query `PatternMastery` WHERE userId AND mastery > 0 COUNT (for patternsCovered)
4. Query `FSRSState` WHERE userId AND nextReviewDate <= now (for today's revision)
5. Build response with pattern mastery for each problem

---

### NEW - REVIEWS & FSRS

#### POST /api/reviews

**Authenticated - user marks a problem as reviewed**

Request:

```json
{
  "problemId": "...",
  "status": "completed" // or "skipped"
}
```

Response:

```json
{
  "success": true,
  "updated": {
    "mastery": 92,
    "fsrs": {
      "rating": 4,
      "nextReviewDate": "2026-08-20",
      "intervalDays": 5
    }
  }
}
```

**Implementation:**

1. Verify user has solved problem (check ProblemMastery)
2. Update `FSRSState` based on review status
3. Create `ReviewHistory` entry
4. Return updated state

---

### NEW - INGESTION (Extension → Backend)

#### POST /api/ingestion/submission

**Authenticated - extension submits solving data**

Request:

```json
{
  "problemId": 1,
  "title": "Two Sum",
  "titleSlug": "two-sum",
  "difficulty": "Easy",
  "patterns": ["Hash Map", "Two Pointers"],
  "sessionStart": "2026-08-18T10:00:00Z",
  "sessionEnd": "2026-08-18T10:08:23Z",
  "totalTimeSeconds": 503,
  "submissionHistory": [
    {
      "submissionId": "abc123",
      "status": "Wrong Answer",
      "runtime": null,
      "memory": null,
      "timestamp": "2026-08-18T10:01:00Z"
    },
    {
      "submissionId": "abc124",
      "status": "Accepted",
      "runtime": 76,
      "memory": 42.4,
      "timestamp": "2026-08-18T10:08:23Z"
    }
  ],
  "acceptedSubmissionId": "abc124",
  "acceptedCode": "class Solution: ...",
  "language": "Python3",
  "hintsUsed": 0,
  "analysisResult": {
    "actualTimeComplexity": "O(n)",
    "actualSpaceComplexity": "O(n)",
    "optimalTimeComplexity": "O(n)",
    "optimalSpaceComplexity": "O(n)",
    "explanation": "Uses a hash map..."
  }
}
```

Response:

```json
{
  "success": true,
  "problemMastery": {
    "mastery": 92,
    "components": {
      "solutionEfficiency": 95,
      "timeComplexity": 100,
      "submissionsUntilSuccess": 90,
      "timeTaken": 85,
      "hintsUsed": 90
    }
  },
  "fsrs": {
    "rating": 4,
    "nextReviewDate": "2026-08-20",
    "intervalDays": 5
  },
  "patternMastery": {
    "Two Pointers": 82,
    "Hash Map": 91
  }
}
```

**Implementation (processSubmission.js):**

1. Extract userId from req.user
2. Validate payload
3. Find or create global Problem record
4. Create SolvingSession record
5. Create Submission records (one per submission in history)
6. Create AcceptedSolution record
7. Calculate ProblemMastery (call masteryService)
8. Update PatternMastery for each pattern (call patternService)
9. Map mastery → FSRS rating (call ratingMapper)
10. Create/update FSRSState
11. Create ReviewHistory (optional)
12. Return result

---

## 8. SERVICE LAYER DETAILS

### problemMastery.js

```javascript
calculateProblemMastery(submissionData) {
  // Input: raw solving data
  // Output: { components, mastery }

  const components = {
    solutionEfficiency: calculateEfficiency(
      userTC, userSC, optimalTC, optimalSC
    ),
    timeComplexity: normalizeComplexity(userTC, optimalTC),
    submissionsUntilSuccess: normalizeSubmissions(count),
    timeTaken: normalizeTimeTaken(totalSeconds, difficulty),
    hintsUsed: normalizeHints(hintsCount),
  };

  const mastery = (
    components.solutionEfficiency * 0.25 +
    components.timeComplexity * 0.25 +
    components.submissionsUntilSuccess * 0.20 +
    components.timeTaken * 0.15 +
    components.hintsUsed * 0.15
  );

  return { components, mastery: Math.round(mastery) };
}
```

---

### patternMastery.js

```javascript
async updatePatternMastery(userId, pattern, problemIds) {
  // Called after ProblemMastery is calculated
  // Aggregates all problem mastery for this user + pattern

  const problemMasteries = await ProblemMastery.find({
    userId,
    problemId: { $in: problemIds }
  });

  const totalSolved = problemMasteries.filter(p => p.mastery > 0).length;
  const avgMastery = avg(problemMasteries.map(p => p.mastery));
  const avgComponents = averageComponents(problemMasteries);

  await PatternMastery.updateOne(
    { userId, pattern },
    {
      totalProblemsAttempted: problemIds.length,
      totalProblemsSolved: totalSolved,
      mastery: avgMastery,
      components: avgComponents,
    },
    { upsert: true }
  );
}
```

---

### ratingMapper.js

```javascript
masteryToFsrsRating(mastery) {
  if (mastery < 40) return 1;
  if (mastery < 60) return 2;
  if (mastery < 80) return 3;
  return 4;
}
```

---

### scheduler.js

```javascript
calculateNextReview(rating, reviewHistory) {
  // FSRS algorithm
  // Takes current rating + history
  // Returns: { nextReviewDate, intervalDays, easeFactor }

  // Use standard FSRS algorithm or simplified version
  // For MVP, simplified: intervalDays = rating * daysSinceReview

  return {
    nextReviewDate: tomorrow + (interval days),
    intervalDays: interval,
    easeFactor: newEaseFactor,
  };
}
```

---

### dashboardService.js

```javascript
async getDashboardData(userId) {
  const solved = await ProblemMastery.countDocuments({ userId, mastery: { $gt: 0 } });
  const attempted = await SolvingSession.countDocuments({ userId });
  const patterns = await PatternMastery.countDocuments({ userId, mastery: { $gt: 0 } });

  const todaysDue = await FSRSState.find({
    userId,
    nextReviewDate: { $lte: today },
  }).populate('problemId');

  const weak = await PatternMastery.find({ userId }).sort({ mastery: 1 }).limit(3);
  const strong = await PatternMastery.find({ userId }).sort({ mastery: -1 }).limit(3);

  return { stats, todaysRevision: todaysDue, weak, strong };
}
```

---

## 9. IMPLEMENTATION SEQUENCE

### PHASE 1: Models & Database (Days 1-2)

1. Create all Mongoose models (Problem, SolvingSession, Submission, etc)
2. Add indexes (userId, problemId, patterns)
3. Set up database initialization script

### PHASE 2: Global Problem Data (Day 2-3)

1. Create `scripts/seedProblems.js`
2. Seed ~50-100 LeetCode problems into `Problem` collection
3. Test seed works, problems are queryable

### PHASE 3: Service Layer (Days 3-4)

1. Implement `mastery/scoring.js` (normalization formulas)
2. Implement `mastery/problemMastery.js` (calculation)
3. Implement `mastery/patternMastery.js` (aggregation)
4. Implement `fsrs/ratingMapper.js` (rating conversion)
5. Implement `fsrs/scheduler.js` (FSRS scheduling)
6. Test each service in isolation

### PHASE 4: Controllers & Routes (Days 4-5)

1. Implement `problemController.js` (GET /problems, /problems/:id)
2. Implement `patternController.js` (GET /patterns, /patterns/:id)
3. Implement `dashboardController.js` (GET /dashboard)
4. Implement `reviewController.js` (POST /reviews)
5. Implement `ingestionController.js` (POST /ingestion/submission)
6. Add routes to `app.js`

### PHASE 5: Frontend Integration (Days 5-6)

1. Update `client/src/services/api.js` to call real endpoints (set USE_MOCK = false)
2. Test each page with real data
3. Handle empty states
4. Add error handling

### PHASE 6: Extension Integration (Days 6-7)

1. Update Tampermonkey extension to call `/api/ingestion/submission`
2. Test end-to-end: solve problem → extension captures → backend stores → dashboard shows

### PHASE 7: Multi-User Testing (Days 7-8)

1. Create 2+ test accounts
2. Solve different problems on each account
3. Verify data isolation (User B never sees User A's data)
4. Test direct API access

### PHASE 8: Security & Polish (Days 8-9)

1. Test 401/403 scenarios
2. Test invalid inputs
3. Add input validation
4. Test database error handling

---

## 10. KEY IMPLEMENTATION RULES

### Rule 1: User Data Isolation (CRITICAL)

```javascript
// ❌ WRONG
await ProblemMastery.findById(req.body.masteryId);

// ✅ CORRECT
await ProblemMastery.findOne({
  _id: req.body.masteryId,
  userId: req.user.userId, // <-- ALWAYS scoped
});
```

### Rule 2: Separate Global vs User-Specific

```javascript
// Problem collection: SHARED (no userId)
const problem = await Problem.findOne({ titleSlug });

// ProblemMastery collection: USER-SPECIFIC (has userId)
const mastery = await ProblemMastery.findOne({
  userId: req.user.userId,
  problemId: problem._id,
});
```

### Rule 3: Return Only User's Data

```javascript
// ❌ WRONG
const problems = await Problem.find({});
res.json(problems); // exposes everyone's mastery

// ✅ CORRECT
const problems = await Problem.find();
const masteries = await ProblemMastery.find({
  userId: req.user.userId,
});
const combined = problems.map((p) => ({
  ...p,
  userState: masteries.find((m) => m.problemId === p._id),
}));
res.json(combined);
```

### Rule 4: Never Trust Frontend User Selection

```javascript
// ❌ WRONG
const userId = req.body.userId; // Frontend sent this!

// ✅ CORRECT
const userId = req.user.userId; // From JWT cookie, verified by auth middleware
```

### Rule 5: Raw Data Stays Raw

```javascript
// Keep submissionCount raw
const mastery = {
  submissionsUntilSuccess: 100 - count * 10, // normalized
  _raw_submissions: count, // KEEP RAW
};
```

---

## 11. FRONTEND API CHANGES

### Current (Mock)

```javascript
import { getDashboard, getProblems, ... } from './mockData';
```

### Target (Real Backend)

```javascript
// In api.js, update request() function
const USE_MOCK = false; // TOGGLE OFF

// All these now call real endpoints:
api.getDashboard();
api.getProblems();
api.getProblem(id);
api.getPatterns();
api.getPattern(name);
api.submitReview(problemId, status);
```

**No frontend component changes needed** (if API contract is preserved).

---

## 12. EXPECTED CHALLENGES & SOLUTIONS

| Challenge                          | Solution                                                           |
| ---------------------------------- | ------------------------------------------------------------------ |
| Complex normalization formulas     | Isolate in `scoring.js`, document assumptions, make configurable   |
| Pattern mastery calculation        | Aggregate from ProblemMastery, recalculate on each update          |
| FSRS scheduling accuracy           | Use standard FSRS algorithm or simplified version, document choice |
| Empty states (new user, no solved) | Handle nulls/undefined in API responses                            |
| Performance (large problem set)    | Add pagination, indexes, query optimization                        |
| Multi-user data leaks              | Strict userId scoping in every query (RULE #1)                     |
| Extension not updated              | Provide fallback; document API breaking changes                    |
| Mastery recalculation logic        | Store raw data separately, allow rebuild from raw                  |

---

## 13. TESTING CHECKLIST

### Unit Tests

- [ ] Mastery scoring formulas
- [ ] Rating mapping (0-100 → 1-4)
- [ ] FSRS scheduler

### Integration Tests

- [ ] User A solves problem → mastery calculated → stored
- [ ] User A logs out, User B logs in → sees different data
- [ ] Pattern mastery aggregation works
- [ ] Dashboard calculations correct

### API Tests

- [ ] GET /api/problems (no auth) → 401
- [ ] GET /api/problems/:id (no auth) → 401
- [ ] GET /api/problems (auth) → returns only this user's state
- [ ] POST /api/reviews (invalid problem) → error
- [ ] POST /api/ingestion/submission (valid) → creates all records

### E2E Tests

- [ ] Register → Login → Dashboard → Problems → Problem Details → Pattern Dashboard → Logout
- [ ] User A creates data → User B verifies isolation
- [ ] Frontend shows real data (not mock)

### Security Tests

- [ ] Invalid JWT → 401
- [ ] Expired token → 401
- [ ] Direct API request with invalid userId → isolation maintained
- [ ] XSS in code/analysis → properly escaped

---

## 14. DELIVERABLES CHECKLIST

### Backend

- [ ] All Mongoose models implemented
- [ ] All controllers implemented
- [ ] All routes implemented
- [ ] All services implemented
- [ ] Global problems seeded
- [ ] Error handling middleware
- [ ] Input validation
- [ ] README with setup instructions

### Frontend

- [ ] `api.js` switched to real endpoints
- [ ] All pages working with real data
- [ ] Empty states handled
- [ ] Error handling
- [ ] Loading states
- [ ] No mock data in production flow

### Testing

- [ ] Unit tests for services
- [ ] API tests (via Postman/Jest)
- [ ] Multi-user isolation verified
- [ ] Security tests passed
- [ ] E2E flow works

### Documentation

- [ ] README updated
- [ ] API documentation (route definitions)
- [ ] Database schema documentation
- [ ] Deployment instructions

---

## 15. FILE COUNTS & ESTIMATED EFFORT

| Component             | Files  | Est. Lines | Priority |
| --------------------- | ------ | ---------- | -------- |
| Models (9 files)      | 9      | ~500       | P0       |
| Services (6 files)    | 6      | ~400       | P0       |
| Controllers (5 files) | 5      | ~500       | P0       |
| Routes (5 files)      | 5      | ~250       | P0       |
| API Integration       | 1      | ~100       | P1       |
| Seeds/Scripts         | 2      | ~150       | P1       |
| **Total Backend**     | **33** | **~1900**  |          |
| Frontend Changes      | 1      | ~50        | P1       |
| Extension Updates     | 1      | ~100       | P2       |

---

## 16. ASSUMPTIONS & DECISIONS

### 1. Simplified FSRS

For MVP, using simplified interval calculation. Full FSRS algorithm can be added later.

### 2. Pattern Mastery Calculation

Averaging problem mastery scores per pattern. Alternative: weighted aggregation (future).

### 3. Time Normalization

Normalizing time taken against difficulty-based baselines (Easy: 5m, Medium: 15m, Hard: 30m).
**DECISION NEEDED:** Confirm baselines or adjust.

### 4. Solution Efficiency Calculation

Comparing user's actual TC/SC vs optimal TC/SC. If match = high score. If worse = lower score.
**DECISION NEEDED:** Confirm scoring formula.

### 5. Submissions Until Success Normalization

Inverse scaling: 1 submission = 100, 2+ submissions = lower. Formula: `100 - (count - 1) * 20`.
**DECISION NEEDED:** Confirm formula.

### 6. Hints Penalty

Each hint reduces score by ~15%. Formula: `100 - (hintsCount * 15)`.
**DECISION NEEDED:** Confirm penalty amount.

### 7. Problem Seed Data

Initial seed will contain ~50-100 LeetCode problems.
**DECISION NEEDED:** Exact problem list? LeetCode ranking?

### 8. Extension Ingestion Endpoint

Endpoint ready but extension script not updated (Phase 6).
**DECISION NEEDED:** When to deploy extension update?

---

## 17. SUCCESS CRITERIA (Acceptance)

- [ ] Backend compiles and runs without errors
- [ ] All endpoints return correct data shapes
- [ ] User A and User B have completely isolated private data
- [ ] Frontend displays real data (no mock)
- [ ] Dashboard shows real mastery calculations
- [ ] Pattern Dashboard shows real aggregated mastery
- [ ] Problem Details show real user state
- [ ] Extension can submit data (if integrated)
- [ ] All 8 models created and indexed
- [ ] All 5 services working correctly
- [ ] All 5 controllers implemented
- [ ] Multi-user tests pass
- [ ] Security tests pass

---

## CURRENT STATUS: IMPLEMENTATION COMPLETED SO FAR

The project has already moved beyond the planning stage and a functioning MVP foundation is in place. The following work has been completed and validated up to this point:

### What has been built

- Backend API built with Express and Node.js, with modular route/controller structure.
- MongoDB Atlas integration configured and connected successfully.
- User authentication implemented with registration, login, JWT generation, and HTTP-only cookie handling.
- Protected route middleware and secure auth flow added for frontend access.
- Problem seed data created and populated in the database, including a working catalog of 51 LeetCode-style problems.
- Pattern model and endpoint data created for problem categorization and dashboard aggregation.
- Dashboard endpoint implemented to return user stats and aggregated learning data.
- Problem listing and pattern listing endpoints are active and returning real data.
- Frontend React application built and served locally using Vite.
- Auth pages, route protection, app shell, sidebar, header, dashboard, problem library, and pattern dashboard are implemented.
- Frontend is connected to the backend API and configured for local development on port 5174.
- CORS configuration completed for the local frontend-to-backend flow.
- Ingestion submission route prepared for extension-based solving-session data inputs.

### What is working end-to-end

- User registration works from the client app.
- User login works and returns a valid authenticated session.
- JWT cookie is set automatically and protected routes can be accessed after login.
- Backend health checks are passing.
- Database connectivity is confirmed.
- API calls to /api/problems, /api/patterns, and /api/dashboard all return successful responses.
- Frontend successfully serves the app and loads the integrated API flow.
- Real data is displayed instead of mock-only placeholders.

### Completed validation

- Database seeding validation passed with 51 problems in the system.
- Auth flow validation passed for registration and login.
- Protected route validation passed.
- Multi-endpoint backend validation passed.
- Frontend serving validation passed.
- CORS configuration validation passed.

### Current project state

This is now a functional MVP with authentication, problem data, pattern data, dashboard services, and frontend integration in place. The core architecture is working, and the remaining work focuses on deeper mastery logic, extension ingestion workflows, FSRS scheduling behavior, and final polish around user experience and optimization.

---

## NEXT STEPS

1. **Review this plan** - Feedback? Questions? Assumptions to confirm?
2. **Confirm decisions** - Normalization formulas, time baselines, problem seed list
3. **Approve implementation** - Ready to start Phase 1 (Models)?
4. **Ask questions** - About any section before I begin coding

---

**Document Version:** 1.0  
**Last Updated:** 2026-08-18  
**Prepared by:** GitHub Copilot  
**Status:** AWAITING APPROVAL
