# CPRecall — Complete Project Overview

**Date:** 2026-08-19  
**Status:** IMPLEMENTATION COMPLETE & VERIFIED  
**Tech Stack:** React + Vite | Node.js + Express | MongoDB | Gemini 2.0 Flash (LLM) | Tampermonkey Extension

> [!IMPORTANT]
> **BASELINE DOCUMENTATION**  
> This document (along with IMPLEMENTATION_PLAN) represents the current baseline architecture and implementation of CPRecall. **Future agents must build on this state** rather than redesigning these systems again. Do not alter the core established systems (FSRS, Mastery, Recommendations, UI components) without explicit user instruction.

---

## 🎯 Product Purpose

**CPRecall** is a personalized competitive-programming learning platform. It observes how users solve LeetCode problems and builds a highly personalized, dynamic learning path utilizing:
- **Context-Aware Code Analysis:** LLM evaluates submitted code against the specific problem's requirements.
- **Mastery Tracking:** 5-component weighted problem mastery calculation.
- **Pattern Mastery:** User-specific aggregation of strength across DSA patterns.
- **Targeted Practice:** Recommends fresh, unsolved problems specifically targeting the user's weakest patterns.
- **FSRS Spaced Repetition:** Schedules personalized recall reviews for previously solved problems.
- **Rich Pedagogical Feedback:** Delivers a 7-part instructional breakdown comparing user approach to optimal constraints.

---

## 🏗️ Current Architecture

### Major Flow
```
LeetCode Problem Database (4,000+ problems, lazy-loaded descriptions)
           ↓
User Solves Problem (Extension monitors)
           ↓
Submission Ingested
           ↓
Problem-Aware LLM Analysis (Gemini contextually evaluates code vs requirements)
           ↓
Complexity, Correctness, and Approach Evaluation
           ↓
Mastery Calculation (Weighted: 25% + 25% + 20% + 15% + 15%)
           ↓
PatternMastery Aggregation
           ↓
FSRS (Spaced Repetition) State Updated
           ↓
Frontend (Dashboard / Recall / Targeted Practice)
```

### Problem Data
The backend maintains a large global dataset of over 4,000 LeetCode problems. The system enriches these problem records with descriptions and constraints dynamically, lazy-loading them from LeetCode when required for LLM analysis.

### Context-Aware LLM Analysis System
When a user submits code, CPRecall fetches the *actual* problem context from the database (description, constraints, examples) and passes it to the Gemini LLM. 
The LLM dynamically evaluates TC/SC, approach correctness, and efficiency against constraints. It generates 7 rich analysis sections:
1. Problem Requirements & Constraints
2. Your Approach
3. Correctness & Edge Cases
4. Expected / Optimal Approach
5. Approach Comparison
6. Efficiency & Constraint Suitability
7. Actionable Improvement Suggestions

*The standard complexity outputs are preserved for mathematical scoring.*

### Mastery & Pattern Mastery System
- **Problem Mastery**: A fixed, 5-component weighted average calculation (TC, Solution Efficiency, Submissions, Time Taken, Hints).
- **Repeated Solving**: Re-solving an existing problem updates the *same* `ProblemMastery` record rather than duplicating it.
- **Pattern Mastery**: Aggregates mastery dynamically from a user's problem-solving history, establishing a personalized DSA strength profile.

---

## 🔄 Recommendation & Recall Systems (Crucial Distinction)

CPRecall relies on two distinct mechanisms to improve learning:

### 1. Targeted Practice (Fresh Problems)
- Powered by `/api/recommendations`.
- Specifically fetches **fresh, unsolved problems**.
- Tailored directly to the user's weakest patterns to expand breadth of knowledge.

### 2. FSRS Recall (Spaced Repetition)
- Powered by `/api/dashboard` and `/api/problems?status=recall`.
- Manages **previously solved problems**.
- Intervals scheduled by the FSRS algorithm.
- **Key Invariants**: 
  - High mastery does **NOT** permanently remove problems; they will eventually return to the recall pool when the interval matures.
  - Repeated solves update the existing FSRS state cumulatively, preserving ease factor and extending the interval appropriately.

---

## 🎨 Frontend Redesign

The frontend has been completely redesigned into a modern, responsive, SaaS-style interface:
- Powered by **UI/UX Pro Max** design intelligence and **21st.dev** component aesthetics.
- Features unified Dark/Light theme switching, Bento grid layouts, collapsible sidebars, and precision mastery gauges.
- Strictly **preserves** all backend and API contracts—rendering authentic, real-time data dynamically without mock placeholders.

---

## 🔐 Data Integrity & Verification

A robust architectural standard ensures:
- **User Isolation**: Strict separation across all models; User A and User B share absolutely no state.
- **Dynamic API-Driven UI**: Zero fake business data, zero hardcoded mastery scores, and zero fallback percentages.
- **Refresh Persistence**: All state properly hydrates from MongoDB upon browser reload.
- **Problem Switching**: Users can navigate between problems seamlessly without data bleeding or cross-contamination.

**Verification Status:**
- 18/18 dynamic end-to-end tests passing.
- 13/13 frontend integration tests passing.
- 10/10 backend master tests passing.

---

## ✅ Current Status

### COMPLETED
- Full MongoDB architecture, models, and indexes.
- Authentication, User Isolation, and API scaffolding.
- 4,000+ Problem Ingestion & Topic mapping.
- 5-Component Mastery & Pattern Aggregation logic.
- FSRS Scheduling and Repeated Solve logic.
- Problem-Aware Gemini LLM integration with 7-part pedagogical output.
- Targeted Practice Recommender Engine.
- Complete Frontend Redesign (SaaS aesthetic, 21st.dev components).
- End-to-end Verification across Backend, LLM, and Frontend UI.
- Post-Launch Hotfixes (Pagination mapping, FSRS queries, DB Pattern alignment).

### REMAINING / FUTURE WORK
- Advanced data visualizations (historical mastery trends).
- FSRS parameter tuning based on long-term user cohorts.

---

**Last Updated:** 2026-08-19  
**Version:** 2.0 (Redesign & Intelligence Upgrade)
