# CPRecall Documentation Portal

Welcome to the official engineering documentation for **CPRecall** (*Competitive Programming Spaced Repetition & Mastery Engine*).  
This documentation follows the **Docs-as-Code** standard and is organized by audience and engineering concern.

---

## Live Production Environment

- **Web Application:** [http://cprecall.duckdns.org](http://cprecall.duckdns.org)
- **API Health Check:** [http://cprecall.duckdns.org/api/health](http://cprecall.duckdns.org/api/health)
- **Cloud Region:** AWS `ap-southeast-2` (Sydney) — EC2 (`t3.micro`) + DynamoDB Cloud (On-Demand)

---

## Documentation Directory

| Document | Audience | Purpose |
|---|---|---|
| **[Software Requirements Specification (SRS)](SRS.md)** | Evaluators, Product Owners, Engineers | Formal functional (`FR-01`–`FR-10`) and non-functional requirements, user personas, and system boundaries |
| **[System Architecture & Design (ADD)](ARCHITECTURE.md)** | Engineers, Architects, Reviewers | C4 diagrams, DynamoDB 5-table + 8-GSI data model, Mastery/FSRS math, and Reset state machine |
| **[REST API Reference](API_REFERENCE.md)** | Frontend, Extension & Backend Devs | Complete endpoint specifications, auth headers, request/response schemas, and error codes |
| **[OpenAPI 3.0 JSON Spec](api/openapi.json)** | Evaluators, Swagger/Postman, QA | Machine-readable OpenAPI 3.0.3 schema configured for `http://cprecall.duckdns.org/api` |
| **[Testing & QA Verification Matrix](TESTING_AND_QA.md)** | QA, Evaluators, Engineers | Test pyramid, automated suites (Vitest, DynamoDB Local, AWS Cloud), and verification results |
| **[Production Operations Runbook](RUNBOOK.md)** | DevOps, Maintainers | Step-by-step incident response, health checks, log inspection, and recovery procedures |
| **[Architecture Decision Records (ADRs)](adr/)** | Architects, Future Maintainers | Immutable records explaining *why* key database, auth, concurrency, and cloud decisions were made |

### Architecture Decision Records (ADRs)
- **[ADR-0001](adr/0001-migrate-mongodb-to-dynamodb.md)** — Migrate Primary Persistence from MongoDB to AWS DynamoDB (5-Table Design + Claim-Check Overflow)
- **[ADR-0002](adr/0002-extension-bearer-jwt-over-cookies.md)** — Dual-Mode Authentication: Bearer JWT via `GM_xmlhttpRequest` for Tampermonkey + `USE_HTTPS` Cookie Toggle
- **[ADR-0003](adr/0003-concurrency-safe-progress-reset.md)** — Concurrency-Safe Progress Reset Engine with Lock Tokens, Stale-Lock Recovery, and History Preservation
- **[ADR-0004](adr/0004-ec2-nginx-pm2-duckdns-deployment.md)** — Production Hosting on AWS EC2 (`t3.micro`), Nginx, PM2, and DuckDNS

---

## Companion Root Documents

- **[Root README](../README.md)** — Quick start and repository layout (`code/client`, `code/server`, `code/extension`)
- **[Project Summary](../PROJECT_SUMMARY.md)** — Chronological development journey from prototype to AWS Cloud
- **[Implementation Plan](../IMPLEMENTATION_PLAN.md)** — Milestone checklist and baseline invariants
- **[Deployment Handbook](../DEPLOYMENT_HANDBOOK.md)** — EC2 provisioning, `.env`, Nginx, and DuckDNS setup guide
