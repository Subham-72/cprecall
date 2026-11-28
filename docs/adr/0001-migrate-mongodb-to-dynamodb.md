# ADR-0001: Migrate Primary Persistence from MongoDB to AWS DynamoDB

**Status:** Accepted & Implemented  
**Date:** 2026-10-26

## Context
CPRecall initially stored all data in MongoDB via Mongoose. While flexible for prototyping, we needed predictable single-digit millisecond latency for dashboard KPIs and due-review queries, serverless pay-per-request scaling (`\$0` idle cost), atomic conditional transactions for registration and reset locks, and native AWS Cloud integration.

## Decision
We migrated primary persistence to a **5-table, 8-GSI AWS DynamoDB architecture** (`ap-southeast-2`, `PAY_PER_REQUEST`):
1. `CPRecal_Users` — Profiles + transactional `EMAIL#<email>` reservation locks.
2. `CPRecal_Problems` — 4,027+ problem catalog + deduplicated pattern adjacency items.
3. `CPRecal_UserProblemData` — `MASTERY#`, `SOLUTION#`, `FSRS#`, and pre-aggregated `STATS`.
4. `CPRecal_UserPatternMastery` — Pattern mastery + `UserPatternMasteryRankIndex` GSI.
5. `CPRecal_UserActivity` — Immutable `SESSION#`, `SUBMISSION#`, `REVIEW#`, and `COMPLETION_DISMISSAL` items.

To respect DynamoDB's 400 KB item size limit, `acceptedSolutionRepo.js` implements a **Claim-Check Overflow Pattern** offloading payloads ≥ 300 KB to `dynamo-data/s3-overflow/`. A `dbBackend.js` abstraction (`DB_BACKEND`, `DUAL_WRITE`) enabled zero-downtime migration and dry-run-verified reverse-sync rollback (`reverseSyncDynamoToMongo.js`).

## Consequences
- **Positive:** Sub-10ms point lookups and GSI queries; zero idle database cost; 100% parity verified across 4,027 problems (`reconcileDatabases.js`).
- **Trade-offs:** Access patterns must be modeled explicitly via keys/GSIs; multi-item invariants require careful `TransactWriteItems` composition.
