# CPRecal — Antigravity Agent Instructions

## Read Before Every CPRecal Task

Before modifying code, architecture, database schemas, APIs, extension behavior,
mastery logic, FSRS, or frontend screens, read these documents in this order:

1. `AI_MASTER_CONTEXT.md` — primary/non-negotiable project rules.
2. `PROJECT_CONTEXT.md` — complete product flow and responsibilities.
3. `ARCHITECTURE.md` — recommended repository structure and file responsibilities.

## Authority Rules

- Preserve the project name **CPRecal**. Do not introduce CodeRecall in new work.
- Treat the three documents above as the project's source of truth.
- Do not silently invent product requirements.
- If a requirement is not specified, state the assumption before implementing it.
- Do not silently change finalized weights, ownership boundaries, or data-isolation rules.
- Keep problem mastery and pattern mastery strictly separate.
- Keep final mastery authority in the backend.
- Keep user-specific data scoped to the authenticated user.
- Preserve the LeetCode → Extension → LLM → Extension UI → Backend → MongoDB →
  Mastery/Pattern/FSRS → React flow unless the user explicitly changes it.

## Implementation Check

Before completing a CPRecal change, consider its effect on:

- Tampermonkey extension
- LLM analysis
- Backend/API
- MongoDB/data ownership
- Problem mastery
- Pattern mastery
- FSRS/review scheduling
- React Dashboard
- Problem Library
- Pattern Dashboard
- Problem Details

If the source documents leave a detail undecided, do not convert an assumption
into a permanent product rule without telling the user.
