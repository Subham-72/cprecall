# ADR-0004: Production Hosting on AWS EC2 (`t3.micro`), Nginx, PM2 & DuckDNS

**Status:** Accepted & Implemented  
**Date:** 2026-11-25

## Context
CPRecall needed a reliable, always-on production deployment without cold-start delays (such as free-tier PaaS sleep timers) and within AWS Free Tier (`\$0/month`).

## Decision
Consolidated all deployable code under `code/` (`code/client`, `code/server`, `code/extension`) and deployed to a single **AWS EC2 `t3.micro` (Ubuntu 24.04 LTS)** instance in `ap-southeast-2` (co-located with DynamoDB Cloud):
- **Nginx (:80)** serves `code/client/dist` static files with SPA fallback (`try_files $uri $uri/ /index.html`) and reverse-proxies `/api/*` to `127.0.0.1:5000`.
- **PM2** keeps `code/server/src/server.js` online with `DUAL_WRITE=false` and `DYNAMODB_MODE=cloud`.
- **DuckDNS** maps `http://cprecall.duckdns.org` to EC2 IP `3.106.181.110` for a clean human-readable URL.

## Consequences
- **Positive:** Zero cold starts, co-located sub-10ms EC2 ↔ DynamoDB networking, and `\$0/month` within AWS Free Tier.
- **Trade-offs:** If EC2 is stopped and started without an Elastic IP, the DuckDNS IP record must be updated; HTTPS requires running Certbot on the EC2 host.
