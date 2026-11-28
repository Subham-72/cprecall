# ADR-0003: Concurrency-Safe Progress Reset with Lock Tokens & History Preservation

**Status:** Accepted & Implemented  
**Date:** 2026-11-24

## Context
When users complete the question library and choose to reset their progress, deleting hundreds or thousands of items in DynamoDB takes multiple 25-item `BatchWriteItem` calls. Concurrent submissions, double-clicks, or mid-reset worker crashes could corrupt `STATS` or leave partial progress behind. Additionally, DynamoDB `TransactWriteItems` rejects transactions that target the same item (`STATS`) with multiple actions.

## Decision
Implemented `progressResetService.js` and `progressResetRepo.js` with:
1. **Atomic Lock Token on `STATS`**: `acquireResetLock()` sets `resetStatus = "IN_PROGRESS"` and a unique `resetToken`, automatically recovering stale locks older than 60 seconds.
2. **Distinct-Item Transactions**: Each transaction targets distinct items cleanly without conflicting actions on `STATS`.
3. **Submission Guard**: `processSubmission.js` rejects concurrent submissions with `409 RESET_IN_PROGRESS`.
4. **Strongly Consistent Verification**: `verifyAllDeleted()` confirms zero active `MASTERY#`, `FSRS#`, and `CPRecal_UserPatternMastery` records remain before `finalizeResetSuccess()` wipes `STATS` and increments `resetVersion`.
5. **Immutable History Preservation**: `SolvingSession`, `Submission`, `ReviewHistory`, and `AcceptedSolution` records remain intact for auditability.

## Consequences
- **Positive:** Crash-safe, race-free resets verified under >60s simulated worker pauses and live AWS DynamoDB scale tests.
- **Trade-offs:** Reset duration scales linearly with active solved items (25 items per batch).
