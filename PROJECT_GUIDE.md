# CPRecall — Complete Project Guide

> **Live Website:** [http://cprecall.duckdns.org](http://cprecall.duckdns.org)  
> **Who this guide is for:** Anyone — whether you have never written a line of code or you are a senior software engineer reviewing the codebase. Every section gives you **two layers**: a plain-English explanation first, followed by the exact technical details.

---

## 1. Project Title and One-Line Summary

### In simple words
**CPRecall** (*Competitive Programming Recall*) is a smart study coach for coding interview practice that watches how you solve problems on LeetCode, grades your solution with AI, and tells you exactly what to review and practice next so you do not forget what you learned.

### Technical details
CPRecall is a full-stack **React 19** + **Node.js/Express** + **AWS DynamoDB Cloud** web application paired with a **Tampermonkey** browser userscript (`code/extension/cp-recal.user.js`, v3.1.0) and **Google Gemini AI** (`@google/genai`) that captures LeetCode GraphQL submission telemetry, computes a 5-component mastery score, schedules spaced-repetition reviews using an FSRS-inspired scheduler, and runs live on **AWS EC2** (`http://cprecall.duckdns.org`).

---

## 2. The Problem and Why This Project Exists

### In simple words
Imagine studying for a huge exam by solving hundreds of math problems. In January you solve a tricky problem, feel proud, and move on. By March, you have forgotten how you solved it, and you do not know which topics are your weakest. Most people try to track their practice in a messy spreadsheet, typing in dates and notes by hand — and they quit doing it after a week. CPRecall solves this by acting like an automatic notebook + flashcard coach: the moment you solve a problem on LeetCode, it records your time, mistakes, and code for you, explains how you could make your code faster, and reminds you to practice weak topics right before you forget them.

### Technical details
Competitive programmers practicing on **LeetCode** (an online coding practice platform) lack automated longitudinal mastery tracking and spaced repetition:
1. LeetCode shows a binary *Solved / Unsolved* status, hiding *how well* a user solved a problem (time taken, failed attempts, hints used, and asymptotic **Time Complexity (TC)** / **Space Complexity (SC)** — how fast and memory-efficient an algorithm is as input grows).
2. Manual trackers drift out of date immediately.
3. Re-solving the exact same memorized problem creates an illusion of competence; CPRecall therefore pairs spaced repetition timers (**FSRS** — *Free Spaced Repetition Scheduler*, an algorithm that schedules reviews right before memory fades) with fresh-problem targeting (`A -> B` recall) and weak-pattern recommendations.

---

## 3. Who Is It For and What They Can Do With It

### In simple words
CPRecall is built for three kinds of people:
- **Students and Job Seekers** preparing for coding interviews: they can connect their browser to CPRecall, solve problems normally on LeetCode, see an AI grade card right on the page, browse all 4,000+ problems in one dashboard, see which problem types they are weak at, and follow a daily revision list.
- **Mentors, Professors, and Reviewers** checking the project: they can open the live website, inspect real-time charts, test user isolation (two accounts never see each other's data), and verify how the database handles thousands of records.
- **Developers / Operators** maintaining the app: they can run automated test suites, switch between local and cloud databases, or update the live cloud server.

### Technical details
- **End Users (Authenticated via `POST /api/auth/register` or `/api/auth/login`)**:
  - Copy their **Extension Key** (a signed **JWT** — *JSON Web Token*, a tamper-proof digital pass) from `TopHeader.jsx` into the Tampermonkey widget.
  - Capture live LeetCode sessions and view 7-part Gemini feedback on `ProblemDetails.jsx`.
  - Filter 4,027+ problems on `ProblemLibrary.jsx`, inspect pattern tiers on `PatternDashboard.jsx`, complete daily reviews on `Home.jsx`, and reset active progress via `LibraryCompletionModal.jsx`.
- **Operators / Engineers**: Manage `code/server/` via **PM2** (*Process Manager 2*, a tool that keeps Node.js apps running 24/7) and **Nginx** (*a high-speed web server and traffic router*) on AWS EC2.

---

## 4. Key Features

### 4.1 Automatic LeetCode Session Tracker (Browser Extension)
- **In simple words:** When you open a LeetCode problem, a small green floating box appears in the corner of your screen. It quietly runs a stopwatch, counts how many wrong answers you submit before getting it right, and grabs your final working code automatically.
- **Technical details:** `code/extension/cp-recal.user.js` (v3.1.0) runs on `https://leetcode.com/problems/*`, polls `https://leetcode.com/graphql/` every 4 seconds (`pollSubmissions()`), detects `Accepted` status, fetches code via `SUBMISSION_DETAILS_QUERY`, and calls `/api/analyze` and `/api/ingestion/submission` using `GM_xmlhttpRequest` with `Authorization: Bearer <token>`.

### 4.2 AI Code Reviewer (7-Part Pedagogical Feedback)
- **In simple words:** Instead of just saying "Good job", an AI tutor reads the exact problem statement and your code, tells you how fast and memory-light your solution is compared to the best possible solution, and gives you 7 clear notes on what you did well and how to improve.
- **Technical details:** `POST /api/analyze` (`analyzeController.js` -> `code/server/src/services/llm/codeAnalysis.js`) loads problem description/constraints from `problemRepo`, calls Google Gemini via `@google/genai`, and returns `actualTimeComplexity`, `actualSpaceComplexity`, `optimalTimeComplexity`, `optimalSpaceComplexity`, `explanation`, and `richAnalysis` (7 fields: `problemUnderstanding`, `yourApproach`, `correctness`, `optimalApproach`, `comparison`, `efficiencyAssessment`, `improvementSuggestions`).

### 4.3 5-Component Mastery Score (0–100)
- **In simple words:** Your score on a problem is like a school report card made of 5 grades added together: whether your approach is optimal, how fast your code runs, how few tries it took, how fast you solved it, and whether you needed hints.
- **Technical details:** Calculated in `code/server/src/services/mastery/scoring.js`:
  - **Solution Efficiency (`SE`, 25%)**: `calculateSolutionEfficiency()` compares actual vs. optimal TC/SC (`-30` if TC is non-optimal, `-10` if SC is non-optimal).
  - **Time Complexity (`TC`, 25%)**: `calculateTimeComplexityScore()` scores user TC against optimal TC.
  - **Submissions Until Success (`SUS`, 20%)**: `100 - (count - 1) * 20`.
  - **Time Taken (`TT`, 15%)**: Normalized against difficulty benchmarks (Easy: 5m, Medium: 15m, Hard: 30m).
  - **Hints Used (`HU`, 15%)**: `100 - (hintsCount * 15)`.

### 4.4 FSRS Spaced Repetition & `A -> B` Recall
- **In simple words:** Once you solve Problem A, CPRecall schedules a future check-in date based on your grade (1 day if you struggled, up to 14 days if you aced it). When that day arrives, instead of making you re-type the exact same Problem A from memory, CPRecall picks a **different, unsolved Problem B** that tests the same weak skill!
- **Technical details:** `ratingMapper.js` maps mastery `0–39 -> 1 (1d)`, `40–59 -> 2 (3d)`, `60–79 -> 3 (7d)`, `80–100 -> 4 (14d)`. `scheduler.js` updates `easeFactor` and `intervalDays` cumulatively. `recallSelector.js` (`selectRecallTargets()`) resolves each due trigger Problem A into an unsolved Problem B (`B != A`) exercising the weakest pattern of A.

### 4.5 Smart Targeted Practice
- **In simple words:** Separate from your daily review list, the dashboard has a "Targeted Practice" section that looks at your 3 lowest-scoring problem categories (for example, *Dynamic Programming* or *Graphs*) and picks fresh problems at the right difficulty for you.
- **Technical details:** `GET /api/recommendations` (`recommendationController.js`) queries `patternMasteryRepo.getUserPatternMasteries(userId)`, sorts the 3 weakest patterns, selects target difficulty (`<50 -> Easy`, `<80 -> Medium`, `>=80 -> Hard`), and filters out already-solved problem IDs.

### 4.6 Question Library Completion & Concurrency-Safe Reset
- **In simple words:** If you finish every single problem in the library, a congratulations popup appears. You can either keep your progress or click a two-step "Reset Everything" button to clear your active scores and start a fresh cycle — without erasing your historical practice log, and without breaking if you click twice or lose internet mid-reset.
- **Technical details:** `dashboardService.js` checks `uniqueSolvedCount === totalProblems` and `completionCycle !== resetVersion`. `LibraryCompletionModal.jsx` calls `POST /api/progress/dismiss-completion` or `POST /api/progress/reset`. `progressResetService.js` + `progressResetRepo.js` acquire an atomic `resetToken` lock on `STATS` (with 60-second stale-lock recovery), block concurrent submissions with HTTP `409 RESET_IN_PROGRESS`, delete active `MASTERY#`, `FSRS#`, and `CPRecal_UserPatternMastery` items in 25-item batches, run a strongly consistent verification (`verifyAllDeleted`), and preserve `CPRecal_UserActivity` history.

---

## 5. How It Works: Big Picture

### In simple words
Think of CPRecall as a restaurant with three connected areas:
1. **The Order Pad at your table (Tampermonkey Extension):** You sit at LeetCode. The pad records what you ordered, how long it took, and hands your finished solution to the kitchen.
2. **The Kitchen (Backend Server + Gemini AI):** The kitchen checks your passkey, asks the AI head chef to grade your solution, computes your report card, and files everything neatly into labeled filing cabinets (**AWS DynamoDB**).
3. **The Dining Room Display (React Web App):** Whenever you open `http://cprecall.duckdns.org`, the front-of-house router (**Nginx**) hands you the website pages and fetches your personal stats from the kitchen.

### Technical details (Architecture Diagram)

```mermaid
flowchart TB
    subgraph "User's Browser"
        SPA["React 19 Web App<br/>(code/client/dist)<br/>http://cprecall.duckdns.org"]
        EXT["Tampermonkey Userscript v3.1.0<br/>(code/extension/cp-recal.user.js)<br/>Runs on leetcode.com/problems/*"]
    end

    subgraph "AWS EC2 Server (t3.micro, Ubuntu 24.04 — 3.106.181.110)"
        NGINX["Nginx Web Server (Port 80)<br/>- '/' serves static React files<br/>- '/api/*' proxies to port 5000"]
        API["Express REST API (Port 5000)<br/>Managed by PM2 (cprecall-backend)"]
        OVERFLOW["Disk Overflow Folder<br/>code/server/dynamo-data/s3-overflow/"]
    end

    subgraph "Cloud Services"
        DDB[("AWS DynamoDB Cloud<br/>Region: ap-southeast-2<br/>5 Tables + 8 GSIs")]
        GEMINI["Google Gemini AI API<br/>(Complexity & 7-Part Feedback)"]
        LC["LeetCode GraphQL API<br/>(Problem & Submission Data)"]
    end

    EXT -- "1. Poll submissions" --> LC
    EXT -- "2. POST /api/analyze & /api/ingestion/submission<br/>(Authorization: Bearer JWT)" --> NGINX
    SPA -- "HTTP requests (/api/*)<br/>(Cookie + Bearer JWT)" --> NGINX
    NGINX --> API
    API -- "AWS SDK v3" --> DDB
    API -- "Payloads >= 300 KB" --> OVERFLOW
    API -- "HTTPS" --> GEMINI
```

---

## 6. A Day in the Life (Step-by-Step User Walkthrough)

### In simple words
Let's follow **Aarav**, a student preparing for interviews:
1. **Morning Sign-In:** Aarav opens `http://cprecall.duckdns.org`, logs in, and sees he has 2 reviews due today. He clicks the green **Extension Key** button in the top bar to copy his personal passkey.
2. **Solving on LeetCode:** Aarav opens *Two Sum* on LeetCode. The green CPRecall widget pops up in the corner, shows "Connected", and starts a timer. He makes one wrong submission, fixes a bug, and gets **Accepted** in 8 minutes.
3. **Instant AI Feedback:** Within 2 seconds, the widget shows: *"Efficiency: 100/100 (Optimal), Your Complexity: O(n) | O(n)"* along with 7 helpful cards explaining his hash map approach.
4. **Saving to Dashboard:** Aarav leaves "Hints Used" at `0` and clicks **Submit to CPRecal**. The widget celebrates: *"Mastery Score: 92 — Next review in 14 days."*
5. **Checking Progress:** Aarav switches back to `http://cprecall.duckdns.org`, refreshes, and sees his *Total Solved* count went up by 1, his *Hash Map* pattern mastery updated, and *Two Sum* now shows `92%` in the Problem Library.

### Technical details (Behind the Scenes at Each Step)
1. **Login & Key Copy:** `Login.jsx` calls `POST /api/auth/login` -> `authController.login()` verifies password with `bcryptjs`, signs a 7-day JWT with `JWT_SECRET`, and sets an HTTP-only cookie (`cookieConfig.js`) + returns `token` in JSON (`localStorage` + Extension Key button in `TopHeader.jsx`).
2. **LeetCode Polling:** `cp-recal.user.js` runs `startSession()` -> fetches `QUESTION_DATA_QUERY`, records `lastSeenTopId`, and polls `SUBMISSION_LIST_QUERY` every 4,000 ms. On `Accepted`, `handleAccepted()` calls `getSubmissionDetails()` to download the accepted source code.
3. **AI Analysis:** `analyzeCodeWithBackend()` sends `POST /api/analyze` with `Authorization: Bearer <JWT>`. `requireAuth` (`auth.js`) verifies the JWT. `analyzeController.analyzeCode()` loads problem context via `problemRepo.getProblemByTitleOrSlug()`, invokes `codeAnalysis.js` (Gemini), and returns structured JSON.
4. **Ingestion Pipeline:** `submitToBackend()` sends `POST /api/ingestion/submission`. `processSubmission()` (`processSubmission.js`):
   - Checks `progressResetRepo.isResetInProgress(userId)` (rejects with `409` if resetting).
   - Creates `SolvingSession` (`solvingSessionRepo`) and batch-writes `Submission` items (`submissionRepo`).
   - Saves `AcceptedSolution` (`acceptedSolutionRepo`, offloading to disk if `>= 300 KB`).
   - Computes 5-component mastery (`problemMastery.js`), updates `STATS` (`problemMasteryRepo`), aggregates `PatternMastery` (`patternMasteryRepo`), schedules `FSRSState` (`scheduler.js`), and appends `ReviewHistory` (`reviewHistoryRepo`).
5. **Dashboard Refresh:** `Home.jsx` calls `GET /api/dashboard` -> `dashboardService.getDashboardData(userId)` runs 7 DynamoDB queries in parallel (`Promise.all`), resolves due FSRS triggers into unsolved `B` targets via `selectRecallTargets()`, and returns JSON to React.

---

## 7. Tech Stack

### In simple words
A **tech stack** is simply the toolbox of software ingredients used to build an application — just like a house needs concrete, wood, wiring, and plumbing.

### Technical details

| Technology | What It Is (In Simple Words) | Why It Was Chosen | Where It Is Used |
|---|---|---|---|
| **React 19** | A library for building interactive website screens out of reusable blocks | Fast, component-based UI with huge ecosystem | `code/client/src/` |
| **Vite 8** | A high-speed bundler that turns React code into tiny browser-ready files | Builds the entire frontend in ~1 second | `code/client/vite.config.js` |
| **Tailwind CSS v4** | A styling toolkit using short utility class names for colors, spacing, and dark mode | Rapid responsive UI styling without bloated CSS files | `code/client/src/index.css` |
| **Recharts v3** | A charting library for React | Renders clean visual mastery and pattern charts | `code/client/src/pages/` |
| **Node.js 20 + Express 4** | A JavaScript runtime and web server framework for handling requests | Lets frontend and backend share one language (JS) | `code/server/src/` |
| **AWS DynamoDB (SDK v3)** | Amazon's cloud NoSQL database that stores data in fast key-value tables | Sub-10ms lookups, automatic scaling, free tier friendly | `code/server/src/repositories/` |
| **MongoDB / Mongoose** | An older document database kept as an optional backup/standby mode | Original database before migration; supports `DUAL_WRITE` | `code/server/src/models/` |
| **Google Gemini AI (`@google/genai`)** | Google's AI model that reads and explains code | Dynamically grades Time/Space complexity & pedagogy | `code/server/src/services/llm/` |
| **JWT + bcryptjs** | Digital passkeys (`JWT`) and one-way password scramblers (`bcrypt`) | Secure stateless authentication & encrypted passwords | `authController.js`, `auth.js` |
| **Tampermonkey** | A browser plugin that runs custom helper scripts on websites you visit | Injects the CPRecall widget directly onto `leetcode.com` | `code/extension/cp-recal.user.js` |
| **Nginx + PM2 (AWS EC2)** | Traffic router (`Nginx`) + 24/7 app babysitter (`PM2`) on a cloud Linux VM (`EC2`) | Free-tier 24/7 hosting with zero sleep/cold-start delays | Live EC2 server (`3.106.181.110`) |
| **DuckDNS** | A free service that gives a readable name (`cprecall.duckdns.org`) to a number IP | Turns `3.106.181.110` into a clean web address | DNS routing |
| **Vitest + React Testing Library** | An automated robot that clicks buttons and checks screens for bugs | Verifies 19 frontend tests in ~7 seconds | `code/client/src/test/` |

---

## 8. Project Structure

### In simple words
All the actual runnable code (website, server, browser extension) lives neatly inside one `code/` folder, while all the guides, plans, and architectural notes live at the top level and in `docs/`.

### Technical details

```text
cprecall/
├── README.md                          # Main project entry point and quick-start links
├── PROJECT_GUIDE.md                   # This complete two-layer guide
├── PROJECT_SUMMARY.md                 # Chronological history from MongoDB prototype to AWS EC2
├── IMPLEMENTATION_PLAN.md             # Milestone checklist, invariants, and test verification audit
├── DEPLOYMENT_HANDBOOK.md             # Production EC2, Nginx, PM2, DuckDNS & DynamoDB handbook
├── render.yaml                        # Legacy Render deployment config (superseded by EC2)
├── docs/                              # Docs-as-Code engineering suite
│   ├── README.md                      # Documentation portal index
│   ├── SRS.md                         # Software Requirements Specification (FR-01 to FR-10, NFRs)
│   ├── ARCHITECTURE.md                # C4 diagrams, DynamoDB schema, math formulas & reset state machine
│   ├── API_REFERENCE.md               # Complete REST API endpoint documentation
│   ├── TESTING_AND_QA.md              # Automated test suites and verification results matrix
│   ├── RUNBOOK.md                     # Production troubleshooting & incident playbooks
│   └── adr/                           # Architecture Decision Records (0001 to 0004)
├── CPRecal_Antigravity_Docs/          # Early internal planning/context notes
└── code/                              # All deployable application code
    ├── extension/
    │   └── cp-recal.user.js           # Tampermonkey v3.1.0 userscript for leetcode.com
    ├── client/                        # React 19 + Vite 8 frontend
    │   ├── package.json               # Frontend dependencies & scripts (dev, build, test, lint)
    │   ├── vite.config.js             # Vite dev proxy (/api -> localhost:5000) & Vitest config
    │   ├── index.html                 # HTML entry shell
    │   └── src/
    │       ├── App.jsx                # Route definitions & Auth/Theme providers
    │       ├── context/               # AuthContext.jsx & ThemeContext.jsx
    │       ├── services/api.js        # Fetch wrapper with cookies, Bearer fallback & 15s GET cache
    │       ├── components/
    │       │   ├── auth/              # ProtectedRoute.jsx & PublicRoute.jsx
    │       │   ├── common/            # LibraryCompletionModal, MasteryBar, MasteryRing, ThemeSwitcher, etc.
    │       │   └── layout/            # AppShell, TopHeader (Extension Key button), Sidebar, MobileDrawer
    │       ├── pages/                 # Home, ProblemLibrary, ProblemDetails, PatternDashboard, Login, Register
    │       └── test/                  # 7 Vitest test suites (19 tests total)
    └── server/                        # Node.js 20 + Express 4 backend
        ├── package.json               # Backend dependencies & npm scripts (db:*, test:*)
        ├── .env                       # Server secrets & config (never committed to Git)
        ├── dynamo-data/s3-overflow/   # Local disk claim-check folder for payloads >= 300 KB
        ├── scripts/                   # DynamoDB Local installer, init, migration, parity & reset tests
        └── src/
            ├── server.js              # Starts HTTP server on PORT 5000 & initializes problem catalog
            ├── app.js                 # Express middleware (CORS, JSON, cookies), 9 routes & error handler
            ├── config/                # dynamodb.js, dbBackend.js, cookieConfig.js, db.js
            ├── middleware/auth.js     # requireAuth (validates Cookie or Bearer JWT)
            ├── models/                # 9 Mongoose schemas (legacy / optional dual-write standby)
            ├── repositories/          # 10 DynamoDB data-access modules (zero-scan key/GSI queries)
            ├── controllers/           # 9 HTTP request handlers
            ├── routes/                # 9 Express route definitions
            └── services/              # Business logic: mastery, fsrs, llm, dashboard, ingestion, progress
```

---

## 9. Detailed Component Breakdown

### 9.1 Frontend (`code/client/`)
- **In simple words:** The part of CPRecall you see and click in your web browser. It remembers whether you prefer Light or Dark mode, keeps you signed in, and only asks the server for fresh data when needed.
- **Technical details:** `src/App.jsx` wraps the app in `ThemeProvider` and `AuthProvider`, guarding private pages (`/`, `/problems`, `/problems/:id`, `/patterns`) with `ProtectedRoute`. `src/services/api.js` prepends `/api` to all requests, deduplicates identical in-flight `GET` requests, caches `GET` responses for `15,000 ms`, clears cache on mutations, and automatically retries `502/504` responses after `2.5 s`.

### 9.2 Browser Extension (`code/extension/cp-recal.user.js`)
- **In simple words:** A mini-dashboard injected right onto LeetCode problem pages so you never have to switch tabs while coding.
- **Technical details:** Uses `MutationObserver` to detect LeetCode single-page navigation, `Widget` IIFE for draggable UI + minimized `CR` bubble, `GM_setValue`/`GM_getValue` to persist widget position and `cprecall_sync_token`, and `GM_xmlhttpRequest` (with `@connect *`) to communicate with `BACKEND_URL` (`http://cprecall.duckdns.org`).

### 9.3 Backend API & Middleware (`code/server/src/`)
- **In simple words:** The brain and traffic controller. It checks your digital passkey, enforces rules (like making sure User A can never peek at User B's data), runs the math formulas, and talks to Gemini AI and DynamoDB.
- **Technical details:**
  - `server.js` binds `app.listen(PORT)` immediately and initializes `problemRepo.initCatalog()` asynchronously.
  - `app.js` configures `cors({ credentials: true })` against `allowedOrigins`, mounts 9 route modules (`/api/auth`, `/api/problems`, `/api/patterns`, `/api/dashboard`, `/api/reviews`, `/api/ingestion`, `/api/recommendations`, `/api/progress`, `/api/analyze`), and maps DynamoDB `TransactionCanceledException` / `ConditionalCheckFailedException` to HTTP `409`.
  - `middleware/auth.js` (`requireAuth`) extracts JWT from `req.cookies.token` or `Authorization: Bearer <token>`, verifies it, and sets `req.user = { userId }`.

### 9.4 Repositories & Services (`code/server/src/repositories/`, `services/`)
- **In simple words:** **Services** hold the recipes (how to grade a solution, how to pick a review problem, how to safely reset progress), while **Repositories** are the librarians that know exactly which shelf in DynamoDB holds each piece of data.
- **Technical details:** Key services include `processSubmission.js` (ingestion pipeline), `scoring.js` (5-component formulas), `scheduler.js` & `recallSelector.js` (FSRS & `A -> B` targeting), `codeAnalysis.js` (Gemini), `dashboardService.js`, and `progressResetService.js`. Key repositories include `userRepo.js`, `problemRepo.js`, `problemMasteryRepo.js`, `patternMasteryRepo.js`, `fsrsStateRepo.js`, `acceptedSolutionRepo.js`, `solvingSessionRepo.js`, `submissionRepo.js`, `reviewHistoryRepo.js`, and `progressResetRepo.js`.

---

## 10. Data: What Is Stored, Schema, and Flow

### In simple words
CPRecall stores two kinds of information:
1. **Shared Library (for everyone):** The catalog of 4,027+ LeetCode problems (titles, difficulty, topic tags).
2. **Private User Data (strictly separated per account):** Your login profile, every coding session you tracked, every attempt, your accepted code, your scores per problem and per pattern, your future review dates, and whether you reset your progress.

### Technical details (DynamoDB 5-Table Schema)

| Table Name | Partition Key (`PK`) | Sort Key (`SK`) | GSIs (Secondary Indexes) | Stored Entities |
|---|---|---|---|---|
| **`CPRecal_Users`** | `USER#<userId>` or `EMAIL#<email>` | `PROFILE` or `RESERVATION` | — | Account details, `bcrypt` password hash, atomic email lock |
| **`CPRecal_Problems`** | `PROBLEM#<id>` or `PATTERN#<pat>` | `META` or `PROBLEM#<id>` | `LeetcodeIdIndex`, `TitleSlugIndex`, `DifficultyIndex`, `PatternDifficultyIndex` | Problem catalog & deduplicated pattern adjacency |
| **`CPRecal_UserProblemData`** | `USER#<userId>` | `MASTERY#<pid>`, `SOLUTION#<pid>`, `FSRS#<pid>`, `STATS` | `FSRSReviewDateIndex`, `ProblemMasteryScoreIndex` | Problem mastery, solutions (or overflow pointers), FSRS timers, `STATS` & reset lock (`resetToken`, `resetVersion`, `resetStatus`) |
| **`CPRecal_UserPatternMastery`** | `USER#<userId>` | `PATTERN#<pattern>` | `UserPatternMasteryRankIndex` | Cumulative mastery per DSA pattern |
| **`CPRecal_UserActivity`** | `USER#<userId>` | `SESSION#...`, `SUBMISSION#...`, `REVIEW#...`, `COMPLETION_DISMISSAL` | `SessionIdIndex` | Immutable solving logs, review audit trail, completion dismissals |

**Legacy Models:** `code/server/src/models/` contains the 9 Mongoose schemas used when `DB_BACKEND=mongodb` or `DUAL_WRITE=true`.

---

## 11. Setup and Installation (Running Locally)

### In simple words
To run CPRecall on your own laptop for development or testing, you need Node.js installed, a few secret keys (like your AWS and Gemini keys) placed in a `.env` settings file, and two terminal windows: one for the backend kitchen (`server`) and one for the frontend screen (`client`).

### Technical details

#### Prerequisites
- **Node.js 20+** and **npm**
- **Java (JDK/JRE)** *(only if running DynamoDB Local via `npm run db:local` without connecting to AWS Cloud)*
- **AWS Credentials** *(if connecting to AWS DynamoDB Cloud)* and a **Google Gemini API Key**

#### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/Subham-72/cprecall.git
cd cprecall

# Install backend packages
cd code/server && npm install

# Install frontend packages
cd ../client && npm install
```

#### Step 2: Configure Backend Environment (`code/server/.env`)
Create `code/server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DB_BACKEND=dynamodb
DYNAMODB_MODE=local          # Use "local" for localhost:8000, or "cloud" for AWS
DUAL_WRITE=false
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=<your-aws-key-or-fakeLocalKey>
AWS_SECRET_ACCESS_KEY=<your-aws-secret-or-fakeLocalSecret>
JWT_SECRET=dev_secret_key_change_in_prod
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=<your-gemini-api-key>
USE_HTTPS=false
```

#### Step 3: Optional — Start & Provision DynamoDB Local
```bash
cd code/server
npm run db:install           # Downloads DynamoDB Local to code/server/bin/dynamodb/
npm run db:local             # Starts local DynamoDB on port 8000 (keep running)
npm run db:init              # Creates all 5 tables and 8 GSIs
npm run db:verify            # Confirms tables are active
```

#### Step 4: Run Backend & Frontend
```bash
# Terminal 1 (Backend on http://localhost:5000)
cd code/server && npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd code/client && npm run dev
```

#### Step 5: Run Automated Tests
```bash
# Frontend Vitest suite (19 tests across 7 files)
cd code/client && npm test

# Backend DynamoDB repository tests (29 assertions — requires DynamoDB Local running)
cd code/server && npm run db:test

# Backend Phase 3 & Phase 5 integration suites
cd code/server && npm run test:phase3
cd code/server && npm run test:phase5
```

---

## 12. Configuration and Deployment

### In simple words
Instead of paying for a database server that sits idle, CPRecall rents a tiny free-tier Linux computer in the AWS cloud (**EC2 `t3.micro`**) in Sydney, builds the React website into static HTML/JS files, puts **Nginx** in front to serve those files and forward `/api/` calls to **Express** (kept alive by **PM2**), and gives the server the friendly name **`http://cprecall.duckdns.org`** using **DuckDNS**.

### Technical details
- **Hosting:** AWS EC2 `t3.micro` (Ubuntu 24.04 LTS, Free Tier) in `ap-southeast-2`, Public IP `3.106.181.110`, Domain `cprecall.duckdns.org`.
- **Production Build & Process Management:**
  - Frontend built to `~/CPrecall/code/client/dist` via `npm run build`.
  - Backend started from `~/CPrecall/code/server` via `pm2 start src/server.js --name "cprecall-backend" && pm2 save`.
  - Production `.env` sets `NODE_ENV=production`, `DYNAMODB_MODE=cloud`, `DUAL_WRITE=false`, `CLIENT_URL=http://cprecall.duckdns.org`, and `USE_HTTPS=false`.
- **Nginx Site (`/etc/nginx/sites-available/cprecall`)**: Serves `code/client/dist` on port `80` with `try_files $uri $uri/ /index.html` and reverse-proxies `/api/` to `http://127.0.0.1:5000`.
- **Extension Config:** `code/extension/cp-recal.user.js` points `BACKEND_URL` and `FRONTEND_URL` to `http://cprecall.duckdns.org`.
- **Full Step-by-Step Guide & Playbooks:** See [DEPLOYMENT_HANDBOOK.md](DEPLOYMENT_HANDBOOK.md) and [docs/RUNBOOK.md](docs/RUNBOOK.md).

---

## 13. Security, Limitations, and Known Issues

### In simple words
- **Passwords & Keys:** Passwords are scrambled (`bcrypt`) so nobody can read them, and your AI key stays hidden on the server (never inside the browser extension).
- **HTTP vs. HTTPS:** Right now the live domain uses `http://` (unencrypted web traffic) rather than `https://` (the padlock icon). That works fine for demos, but adding a free SSL certificate later is recommended for real-world public users.
- **Stop vs. Reboot on EC2:** If you completely *Stop* and *Start* the EC2 virtual computer, AWS gives it a new IP number, so you have to paste that new IP into DuckDNS.

### Technical details
- **Security Controls:**
  - `bcryptjs` password hashing (`userRepo.js`).
  - Strict JWT ownership enforcement (`req.user.userId`) on all protected routes.
  - `dynamodb.js` local-mode guardrail throws a security error if `DYNAMODB_MODE !== "cloud"` points anywhere other than `localhost` or `127.0.0.1`.
  - Gemini API key resides strictly server-side (`codeAnalysis.js`).
- **Current Limitations & Known Constraints:**
  - **Plain HTTP (`USE_HTTPS=false`):** Cookies use `sameSite: 'lax', secure: false` until Certbot/HTTPS is configured.
  - **Local Overflow Storage:** `acceptedSolutionRepo.js` writes `>= 300 KB` payloads to local EC2 disk (`code/server/dynamo-data/s3-overflow/`), tying overflow files to a single EC2 instance until migrated to AWS S3.
  - **Tampermonkey `@connect *`:** Broadened in `cp-recal.user.js` to support dynamic EC2 IPs/domains; can be locked down to `cprecall.duckdns.org` in production releases.
  - **No Rate Limiting Middleware:** Express does not currently include `express-rate-limit` (`TODO: needs confirmation` on whether rate limiting is planned before public launch).

---

## 14. Future Improvements / Roadmap

### In simple words
1. **Add the Padlock (`HTTPS`):** Install a free SSL certificate with Certbot so all traffic is encrypted.
2. **Pin the Server IP:** Attach a free AWS Elastic IP so stopping/starting EC2 never changes the IP.
3. **Move Large Code Overflow to S3:** Store giant code submissions in Amazon S3 cloud storage instead of the EC2 disk.
4. **Richer Charts & Smarter Scheduling:** Add long-term progress graphs and fine-tune FSRS review intervals based on user history.

### Technical details
- Run `sudo certbot --nginx -d cprecall.duckdns.org`, set `USE_HTTPS=true` and `CLIENT_URL=https://cprecall.duckdns.org` in `.env`, and update `cp-recal.user.js` to `https://`.
- Replace local `fs` writes in `acceptedSolutionRepo.js` with `@aws-sdk/client-s3`.
- Add `express-rate-limit` on `/api/auth/*` and `/api/analyze`.
- Implement historical mastery trend charts and longitudinal FSRS parameter tuning (noted in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)).

---

## 15. Glossary

| Term | Plain-English Meaning |
|---|---|
| **API** (*Application Programming Interface*) | A set of agreed URLs that lets the frontend website and browser extension talk to the backend server. |
| **AWS EC2** | A virtual Linux computer rented from Amazon Web Services in the cloud. |
| **AWS DynamoDB** | Amazon's fast cloud database that stores records in tables without needing you to manage a database server. |
| **Bearer Token / JWT** | A signed digital passkey sent in an HTTP header (`Authorization: Bearer ...`) proving who you are. |
| **Claim-Check Pattern** | Storing a huge file somewhere cheap (disk/S3) and putting only a tiny receipt/pointer inside the database. |
| **CORS** (*Cross-Origin Resource Sharing*) | A browser security rule controlling which websites are allowed to call your backend API. |
| **DuckDNS** | A free service that maps a readable website name (`cprecall.duckdns.org`) to a numerical server IP address. |
| **Environment Variable (`.env`)** | A private settings file holding passwords, API keys, and switches outside the source code. |
| **FSRS** (*Free Spaced Repetition Scheduler*) | A memory science algorithm that schedules reviews right before you are likely to forget a concept. |
| **GSI** (*Global Secondary Index*) | An extra lookup index on a DynamoDB table that lets you search quickly by a different field (like review date or score). |
| **HTTP-Only Cookie** | A small passkey stored by your browser that JavaScript code on the page cannot read, protecting against theft. |
| **Nginx** | A fast web server that hands out static website files and forwards `/api/` requests to Express. |
| **PM2** | A process manager that keeps the Node.js server running in the background and restarts it if it crashes. |
| **Reverse Proxy** | A middleman (Nginx) that receives public web requests and passes internal API requests to Express on port 5000. |
| **Tampermonkey** | A browser extension manager that lets small JavaScript scripts add new features to websites like LeetCode. |
| **Time / Space Complexity** | Ways of measuring how an algorithm's speed (`Time`) and memory usage (`Space`) grow as inputs get larger (e.g., `O(n)`). |

---

## 16. FAQ (Frequently Asked Questions)

**Q1: Do I need to run a database on my EC2 server?**  
No. CPRecall connects over the internet to **AWS DynamoDB Cloud** in Sydney (`ap-southeast-2`). Nothing database-related needs to be installed on EC2.

**Q2: Why do I have to copy an "Extension Key" instead of the extension just knowing I'm logged in?**  
Modern browsers block cookies from being shared between `leetcode.com` and another website's server for privacy. Copying the **Extension Key** (a signed JWT) once lets the Tampermonkey script authenticate directly using a `Bearer` header.

**Q3: If I solve "Two Sum" today, why might CPRecall recommend a *different* problem when my review is due?**  
CPRecall separates *remembering a memorized answer* from *remembering the underlying technique*. When "Two Sum" comes due on the FSRS timer, the `A -> B` engine (`recallSelector.js`) picks an **unsolved** problem B that tests the same weak pattern.

**Q4: If I reset my progress after finishing the library, do I lose my submission history?**  
No. The reset engine (`progressResetService.js`) clears active mastery scores, FSRS timers, and pattern scores so every problem appears incomplete again, while preserving your historical `SolvingSession`, `Submission`, `ReviewHistory`, and `AcceptedSolution` records.

**Q5: Why is everything inside a `code/` folder?**  
Keeping `client/`, `server/`, and `extension/` inside `code/` separates runnable software from documentation (`docs/`, `PROJECT_SUMMARY.md`, `DEPLOYMENT_HANDBOOK.md`) cleanly.

**Q6: How much does running CPRecall on AWS cost?**  
Within the 12-month AWS Free Tier (`t3.micro` 750 hours/month, DynamoDB 25 GB free tier, free DuckDNS domain), it operates at **\$0/month**.
