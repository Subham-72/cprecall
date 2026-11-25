# CPRecall — Production Deployment & Architecture Handbook

> **System:** CPRecall (Competitive Programming Spaced Repetition & Mastery Engine)  
> **Deployed Domain:** http://cprecall.duckdns.org (IP: 3.106.181.110)  
> **Environment:** Production (AWS EC2 + AWS DynamoDB Cloud + DuckDNS)  
> **Project Layout:** All deployable code lives under `code/` (`code/server/`, `code/client/`, `code/extension/`)  
> **Date:** November 2026

---

## 1. High-Level Architecture (The 30-Second Elevator Pitch)

> *"We have deployed CPRecall as a cloud-native, production-grade system on **Amazon Web Services (AWS)**. The frontend is built using **React 19 / Vite** and served as optimized static assets via **Nginx** reverse proxy on an **Ubuntu 24.04 EC2 instance**. The backend REST API runs on **Node.js/Express** managed by **PM2**, and all persistence is powered by **AWS DynamoDB Cloud** (`ap-southeast-2`) using a document and key-value architecture designed for sub-10ms query latency at scale."*

### System Diagram

```
┌────────────────────────────────────────────────────────┐
│                   User's Browser                       │
│  ┌─────────────────────────────┐  ┌─────────────────┐  │
│  │      React 19 SPA           │  │   Tampermonkey  │  │
│  │ (http://cprecall.duckdns.org│  │ (leetcode.com)  │  │
│  └──────────────┬──────────────┘  └────────┬────────┘  │
└─────────────────┼──────────────────────────┼───────────┘
                  │ HTTP                     │ Authorization: Bearer <JWT>
                  │                          │ (GM_xmlhttpRequest)
                  ▼                          ▼
┌────────────────────────────────────────────────────────┐
│   AWS EC2 Instance (cprecall.duckdns.org / 3.106...)   │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │               Nginx (Port 80)                    │  │
│  │  - /      ──► Serves React static (client/dist)  │  │
│  │  - /api/* ──► Reverse Proxy to 127.0.0.1:5000    │  │
│  └──────────────────────────┬───────────────────────┘  │
│                             │                          │
│                             ▼                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          Node.js / Express API (Port 5000)       │  │
│  │          Managed by PM2 Process Manager          │  │
│  └───────────┬──────────────────────────┬───────────┘  │
└──────────────┼──────────────────────────┼──────────────┘
               │ AWS SDK v3               │ HTTPS REST
               ▼                          ▼
┌──────────────────────────────┐   ┌─────────────────────┐
│  AWS DynamoDB (Cloud)        │   │ Google Gemini AI    │
│  Region: ap-southeast-2      │   │ Code Complexity &   │
│  5 Authoritative Tables      │   │ Pedagogical Feedback│
└──────────────────────────────┘   └─────────────────────┘
```

---

## 2. Production URLs & Endpoints

| Resource | URL | Description |
|---|---|---|
| **Web Dashboard** | `http://cprecall.duckdns.org` | Main user interface (or `http://3.106.181.110`) |
| **API Health Check** | `http://cprecall.duckdns.org/api/health` | Returns server status & timestamp |
| **Problem Library API** | `http://cprecall.duckdns.org/api/problems` | Problem catalog from DynamoDB |
| **Dashboard Stats API** | `http://cprecall.duckdns.org/api/dashboard` | Active solves, KPIs, FSRS items |
| **Ingestion API** | `http://cprecall.duckdns.org/api/ingestion/submission` | LeetCode submission receiver |

---

## 3. How Authentication & The Extension Key Work

### Why we use Bearer Tokens for the Extension
- Modern browsers enforce strict **Third-Party Cookie Deprecation** and Cross-Origin policies. Cookies cannot be sent from `leetcode.com` to `cprecall.duckdns.org`.
- Instead, CPRecall implements **dual-mode authentication**:
  1. **Web Dashboard**: Uses standard HTTP credentials and session headers (`sameSite: 'lax'`, `secure: false`).
  2. **Tampermonkey Extension**: Uses **Bearer Token** authorization.
- **Workflow**:
  1. User signs in on `http://cprecall.duckdns.org`.
  2. User clicks the **"🔑 Extension Key"** button in the top navigation bar.
  3. The web app copies the signed **JSON Web Token (JWT)**.
  4. The user pastes this key **once** into the LeetCode widget (`GM_setValue`).
  5. The extension makes background requests via `GM_xmlhttpRequest` with the header:  
     `Authorization: Bearer <token>`.
  6. The server verifies the token signature using `JWT_SECRET` and extracts the `userId`.
  7. The token has a 7-day expiration (`JWT_EXPIRES_IN=7d`), balancing user convenience with security.

---

## 4. Database Architecture (AWS DynamoDB Cloud)

The system does not run any local database on EC2. All data resides in AWS's managed DynamoDB infrastructure in **Sydney (`ap-southeast-2`)**:

| Table Name | Primary Key | Sort Key | Data Stored |
|---|---|---|---|
| `CPRecal_Users` | `userId` | — | User credentials (passwords hashed with `bcrypt`), profile info |
| `CPRecal_Problems` | `problemId` | — | Global catalog of LeetCode problems, difficulty, topic tags |
| `CPRecal_UserProblemData` | `userId` | `SK` (composite) | Mastery records, solving sessions, accepted code, FSRS schedules |
| `CPRecal_UserPatternMastery` | `userId` | `pattern` | Pattern mastery scores (Sliding Window, DP, Graphs, etc.) |
| `CPRecal_UserActivity` | `userId` | `timestamp` | Daily solving counts, reset locks, completion state |

### Technical Highlights
- **Billing Mode:** `PAY_PER_REQUEST` (On-Demand) — zero idle cost, scales to millions of requests automatically.
- **Claim-Check Pattern:** If an accepted code solution exceeds 300 KB, it is offloaded to disk storage (`dynamo-data/s3-overflow/`) to prevent DynamoDB 400 KB item-size limits and maintain high query throughput.
- **Two-Step Completion & Reset Engine:** Implements atomic conditional transactions (`AttributeExists`, lock tokens) preventing double-resets or concurrency race conditions.

---

## 5. Operations & Server Management (Cheat Sheet)

All commands are run inside the EC2 terminal (`ubuntu@ip-172-31-12-5:~$`):

### Checking Server Health
```bash
# View backend status (CPU, memory, uptime)
pm2 status

# View live backend log stream (Ctrl+C to exit)
pm2 logs cprecall-backend

# View last 30 log lines
pm2 logs cprecall-backend --lines 30 --nostream

# Check Nginx status
sudo systemctl status nginx
```

### Restarting Services
```bash
# Restart backend
pm2 restart cprecall-backend

# Restart Nginx
sudo systemctl restart nginx
```

### Deploying Future Code Updates
```bash
# 1. Pull latest code from GitHub
cd ~/CPrecall && git pull origin main

# 2. If backend changed:
cd ~/CPrecall/code/server && npm install --production && pm2 restart cprecall-backend

# 3. If frontend changed:
cd ~/CPrecall/code/client && npm install && npm run build
```

---

## 6. Important Operational Notes

1. **EC2 Public IP & DuckDNS:**
   - The current IP is `3.106.181.110`, mapped to **`http://cprecall.duckdns.org`**.
   - If you ever **Stop** the EC2 instance in the AWS console and **Start** it again, AWS assigns a new IP (a simple **Reboot** preserves the IP).
   - If the IP changes, just update the IP in your [DuckDNS Dashboard](https://www.duckdns.org) to point to the new IP — your domain `cprecall.duckdns.org` will immediately update without having to change your extension or web bookmarks!
   - *Permanent fix:* You can also allocate a free **Elastic IP** in AWS EC2 Console to pin the IP permanently.

2. **AWS Free Tier Coverage:**
   - `t3.micro` instance: 750 free hours per month (covers 24/7 continuous operation).
   - DynamoDB: 25 GB free storage + 25 write / 25 read capacity units.
   - EBS storage: 8 GB gp3 (free up to 30 GB).

