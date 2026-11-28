# ADR-0002: Dual-Mode Auth (Bearer JWT for Extension + `USE_HTTPS` Cookie Toggle)

**Status:** Accepted & Implemented  
**Date:** 2026-11-25

## Context
1. Modern browsers enforce Third-Party Cookie Deprecation, blocking cookies sent from `https://leetcode.com` (where the Tampermonkey extension runs) to the CPRecall backend.
2. On initial AWS EC2 HTTP deployment (`http://cprecall.duckdns.org`), `secure: true` cookies are silently dropped by browsers over plain HTTP.

## Decision
1. **Tampermonkey Extension (`code/extension/cp-recal.user.js`)**: Users copy a signed JWT ("Extension Key") from the dashboard and store it in `GM_setValue`. All extension calls use `GM_xmlhttpRequest` with `Authorization: Bearer <token>`, bypassing page CSP and cross-origin cookie blocks.
2. **Backend Middleware (`code/server/src/middleware/auth.js`)**: `requireAuth` accepts either `req.cookies.token` or `Authorization: Bearer <token>`.
3. **Environment-Aware Cookies (`code/server/src/config/cookieConfig.js`)**: `USE_HTTPS` toggles between `sameSite: 'lax', secure: false` (HTTP EC2) and `sameSite: 'none', secure: true` (HTTPS/Certbot).

## Consequences
- **Positive:** Reliable auth across both `leetcode.com` and HTTP/HTTPS EC2 deployments without exposing Gemini API keys in client scripts.
- **Trade-offs:** Users paste the Extension Key once every 7 days (`JWT_EXPIRES_IN=7d`).
