CPRecal — AI Master Context (Read Before Every Prompt)
This is the most important context file for an AI working on CPRecal. Read it before modifying architecture, code, database schemas, APIs, extension behavior, mastery logic, FSRS, or frontend screens.
NON-NEGOTIABLE PROJECT IDENTITY
Project name: CPRecal. Old name: CodeRecall. Use CPRecal in all new code/UI/docs unless compatibility with an existing old name is required.
CPRecal is a personalized LeetCode learning, mastery, and recall platform.
Stack: React frontend + Node.js/Express backend + MongoDB + Tampermonkey LeetCode collector.
The system is multi-user. User-specific data must be isolated by authenticated user.
CORE MENTAL MODEL
Think of CPRecal as three layers: (1) LeetCode/Tampermonkey collects facts, (2) LLM analyzes accepted code and returns complexity information, and (3) CPRecal backend stores facts, calculates mastery, aggregates pattern mastery, and runs FSRS. React displays the result.
DATA PIPELINE
LeetCode → Tampermonkey → LLM analysis → Extension display → Backend → MongoDB → Mastery/Pattern/FSRS → React.
Question name + accepted code are sent to the LLM.
LLM returns actual time complexity, actual space complexity, optimal time complexity, optimal space complexity, and explanation.
Extension uses complexity comparison to show Solution Efficiency.
Backend receives the extension's data and calculates final mastery.
MASTERY FORMULA
Solution Efficiency: 25%.
Time Complexity: 25%.
Submissions Until Success: 20%.
Time Taken: 15%, normalized according to Easy/Medium/Hard expectations.
Hints Used: 15%.
These weights are current requirements. Do not silently change them.
PATTERN MASTERY
Problem mastery = score for one user on one problem.
Pattern mastery = cumulative/aggregate score for one user across problems belonging to that pattern.
Never display a problem mastery score as if it were a pattern mastery score.
On Problem Details, each pattern hover should show the user's cumulative mastery for that pattern.
FSRS
Mastery 0–39 → FSRS rating 1.
Mastery 40–59 → FSRS rating 2.
Mastery 60–79 → FSRS rating 3.
Mastery 80–100 → FSRS rating 4.
FSRS determines the next review date using its scheduling state/history.
Due review problems are shown in the dashboard/revision experience.
FRONTEND SCREENS
Home Dashboard: total solved, due today, patterns attempted, Today's Revision, and revision status.
Problem Library: all LeetCode problems, search, filters such as pattern/status, and user-specific solved/mastery/review state.
Pattern Dashboard: cumulative mastery by DSA pattern.
Problem Details: individual problem mastery plus solving metrics, code/analysis, and pattern hover values.
EXTENSION UI REFERENCE
Current UI visually contains: Solved state, Problem, Difficulty, tags, Time Taken, Submissions Until Success, Runtime, Memory, Efficiency Score, Your Complexity, Optimal Complexity, Space, Hints Used, Submit to CPRecal, Open CPRecal Dashboard.
The current session starts automatically when the userscript initializes, but an explicit Start Solving action may be introduced later.
DATA OWNERSHIP
Shared: problem metadata.
Private: sessions, submissions, accepted code, hints, analysis results, problem mastery, pattern mastery, FSRS state, review history.
Every private record must be associated with userId.
Never query or return another user's private data merely because a problemId is known.
CURRENT POC
Tampermonkey POC includes LeetCode GraphQL queries, problem fetching, submission polling, session tracking, accepted submission detection, code fetching, runtime/memory fetching, local storage/session handling, mock code analysis, and a floating widget.
The code analysis is currently a mock/local implementation and is intended to become a real LLM/backend integration.
DO NOT ASSUME
Do not assume exact MongoDB schemas are finalized.
Do not assume exact API routes are finalized.
Do not assume exact pattern aggregation formula is finalized.
Do not assume exact component normalization formulas are finalized beyond the weights.
Do not move final mastery authority into the Tampermonkey script.
Do not replace CPRecal with CodeRecall in new product naming.
WHEN IMPLEMENTING ANY FEATURE
First identify whether the data is global or user-specific.
If user-specific, make authentication/user scoping explicit.
Prefer backend services for business rules.
Keep raw data and derived data conceptually separate.
Do not break the distinction between problem mastery and pattern mastery.
Check how the change affects Dashboard, Library, Pattern Dashboard, Problem Details, Extension, MongoDB, and FSRS.
If a requirement is not specified in this file, do not invent a product rule silently; state the assumption.
ONE-SENTENCE GOAL
CPRecal should observe how a user solves LeetCode problems, analyze the accepted code, measure how well the user solved each problem, aggregate strength by DSA pattern, and schedule personalized future recall using FSRS.
