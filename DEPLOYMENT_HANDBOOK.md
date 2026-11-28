# CPRecall — Production Deployment & Operations Handbook

> **System:** CPRecall (Competitive Programming Spaced Repetition & Mastery Engine)  
> **Deployed Domain:** [http://cprecall.duckdns.org](http://cprecall.duckdns.org) (EC2 Public IP: `3.106.181.110`)  
> **Environment:** Production (AWS EC2 `t3.micro` Ubuntu 24.04 + AWS DynamoDB Cloud `ap-southeast-2` + DuckDNS)  
> **Project Layout:** All deployable code lives under `code/` (`code/server/`, `code/client/`, `code/extension/`)  
> **Last Updated:** 2026-11-28

---

## 1. High-Level Architecture (The 30-Second Pitch)

> *"We have deployed CPRecall as a cloud-native, production-grade system on **Amazon Web Services (AWS)**. The frontend is built using **React 19 / Vite 8** and served as optimized static assets via **Nginx** reverse proxy on an **Ubuntu 24.04 EC2 instance**. The backend REST API runs on **Node.js 20 / Express** managed by **PM2**, and all persistence is powered by **AWS DynamoDB Cloud** (`ap-southeast-2`) using a 5-table key-value and document architecture designed for sub-10ms query latency at scale."*

### System Diagram

```text
┌────────────────────────────────────────────────────────┐
│                   User's Browser                       │
│  ┌─────────────────────────────┐  ┌─────────────────┐  │
│  │      React 19 SPA           │  │   Tampermonkey  │  │
│  │ (http://cprecall.duckdns.org│  │ (leetcode.com)  │  │
│  └──────────────┬──────────────┘  └────────┬────────┘  │
└─────────────────┼──────────────────────────┼───────────┘
                  │ HTTP :80                 │ Authorization: Bearer <JWT>
                  │                          │ (GM_xmlhttpRequest)
                  ▼                          ▼
┌────────────────────────────────────────────────────────┐
│   AWS EC2 Instance (cprecall.duckdns.org / 3.106...)   │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │               Nginx (Port 80)                    │  │
│  │  - /      ──► Serves code/client/dist (SPA)      │  │
│  │  - /api/* ──► Reverse Proxy to 127.0.0.1:5000    │  │
│  └──────────────────────────┬───────────────────────┘  │
│                             │                          │
│                             ▼                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          Node.js / Express API (Port 5000)       │  │
│  │          Managed by PM2 (cprecall-backend)       │  │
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
| **Web Dashboard** | `http://cprecall.duckdns.org` | Main React SPA (`code/client/dist`) |
| **API Health Check** | `http://cprecall.duckdns.org/api/health` | Returns `{ status: "ok", timestamp, service: "CPRecal API" }` |
| **Auth API** | `http://cprecall.duckdns.org/api/auth/*` | Register, login, `/me`, logout |
| **Problem Library API** | `http://cprecall.duckdns.org/api/problems` | Paginated problem catalog & mastery state |
| **Dashboard Stats API** | `http://cprecall.duckdns.org/api/dashboard` | Active solves, KPIs, FSRS due reviews, completion state |
| **Ingestion API** | `http://cprecall.duckdns.org/api/ingestion/submission` | LeetCode submission receiver |
| **LLM Analysis API** | `http://cprecall.duckdns.org/api/analyze` | Gemini code complexity & pedagogical analysis |
| **Progress Reset API** | `http://cprecall.duckdns.org/api/progress/*` | Two-step reset & completion dismissal |

---

## 3. Authentication & Extension Key Security Model

### Dual-Mode Authentication (`code/server/src/middleware/auth.js`)
CPRecall supports two authentication channels seamlessly:
1. **Web Dashboard (HTTP-Only Cookies + Local Storage Token)**:
   - Configured in `code/server/src/config/cookieConfig.js` via `USE_HTTPS`:
     - **HTTP Mode (`USE_HTTPS=false`, current EC2 setup):** `sameSite: 'lax'`, `secure: false`, `httpOnly: true`.
     - **HTTPS Mode (`USE_HTTPS=true`, after Certbot/SSL):** `sameSite: 'none'`, `secure: true`, `httpOnly: true`.
2. **Tampermonkey Extension (`Authorization: Bearer <token>`)**:
   - Modern browsers enforce **Third-Party Cookie Deprecation**, blocking cookies sent from `https://leetcode.com` to `http://cprecall.duckdns.org`.
   - **Workflow**:
     1. User signs in on `http://cprecall.duckdns.org`.
     2. User clicks **"🔑 Extension Key"** in the top navigation bar to copy their signed JWT.
     3. User pastes the key once into the LeetCode widget (`GM_setValue`).
     4. `code/extension/cp-recal.user.js` sends requests via `GM_xmlhttpRequest` with `Authorization: Bearer <token>` (bypassing page CSP and cross-origin cookie blocks).
     5. Tokens are cryptographically signed with `JWT_SECRET` and expire after 7 days (`JWT_EXPIRES_IN=7d`).

---

## 4. Database Architecture (AWS DynamoDB Cloud)

The EC2 instance runs **no local database**. All data resides in AWS DynamoDB in **Sydney (`ap-southeast-2`)**:

| Table Name | Primary Key | Sort Key | Data Stored |
|---|---|---|---|
| `CPRecal_Users` | `PK` (`USER#<id>` / `EMAIL#<email>`) | `SK` (`PROFILE` / `RESERVATION`) | User credentials (`bcrypt` hashes), atomic email reservation locks |
| `CPRecal_Problems` | `PK` (`PROBLEM#<id>` / `PATTERN#<pat>`) | `SK` (`META` / `PROBLEM#<id>`) | Global 4,027+ LeetCode problem catalog & pattern adjacency |
| `CPRecal_UserProblemData` | `PK` (`USER#<userId>`) | `SK` (`MASTERY#`, `SOLUTION#`, `FSRS#`, `STATS`) | Mastery scores, solutions, FSRS schedules, `STATS` + reset locks |
| `CPRecal_UserPatternMastery` | `PK` (`USER#<userId>`) | `SK` (`PATTERN#<pattern>`) | Aggregated per-pattern mastery & ranking GSI |
| `CPRecal_UserActivity` | `PK` (`USER#<userId>`) | `SK` (`SESSION#`, `SUBMISSION#`, `REVIEW#`, `COMPLETION_DISMISSAL`) | Immutable activity history & completion dismissals |

### Technical Highlights
- **Billing Mode:** `PAY_PER_REQUEST` (On-Demand) — zero idle cost, scales automatically.
- **Claim-Check Overflow Pattern:** Accepted solutions ≥ 300 KB offload to `~/CPrecall/code/server/dynamo-data/s3-overflow/` to stay safely below DynamoDB's 400 KB item limit.
- **Concurrency-Safe Reset Engine:** Uses atomic lock tokens on `STATS` (`resetStatus = "IN_PROGRESS"`), 60-second stale-lock recovery, distinct-item transactions, and strongly consistent deletion checks while preserving historical logs.

---

## 5. Production Environment Setup (EC2 Reference)

### Server Environment File (`~/CPrecall/code/server/.env`)
```env
PORT=5000
NODE_ENV=production
CLIENT_URL=http://cprecall.duckdns.org
DB_BACKEND=dynamodb
DYNAMODB_MODE=cloud
DUAL_WRITE=false
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=<YOUR_AWS_ACCESS_KEY_ID>
AWS_SECRET_ACCESS_KEY=<YOUR_AWS_SECRET_ACCESS_KEY>
JWT_SECRET=<STRONG_PRODUCTION_SECRET>
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
USE_HTTPS=false
```
> **Important:** `DUAL_WRITE=false` is required in production unless a MongoDB Atlas URI is configured, preventing standby MongoDB connection errors on startup.

### Nginx Configuration (`/etc/nginx/sites-available/cprecall`)
```nginx
server {
    listen 80;
    server_name 3.106.181.110 cprecall.duckdns.org;

    root /home/ubuntu/CPrecall/code/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 6. Operations & Server Management (Cheat Sheet)

All commands are run inside the EC2 SSH/Instance Connect terminal (`ubuntu@ip-172-31-12-5:~$`):

### Checking Server Health
```bash
# View backend status (CPU, memory, uptime)
pm2 status

# View live backend log stream (Ctrl+C to exit)
pm2 logs cprecall-backend

# View last 30 log lines
pm2 logs cprecall-backend --lines 30 --nostream

# Check Nginx status & test config
sudo nginx -t && sudo systemctl status nginx

# Quick API health check
curl -s http://localhost/api/health
```

### Restarting Services
```bash
# Restart backend (use --update-env if .env changed)
pm2 restart cprecall-backend --update-env

# Reload or restart Nginx
sudo systemctl reload nginx
```

### Deploying Future Code Updates
```bash
# 1. Pull latest code from GitHub
cd ~/CPrecall && git pull origin main

# 2. If backend changed:
cd ~/CPrecall/code/server && npm install --production && pm2 restart cprecall-backend --update-env

# 3. If frontend changed:
cd ~/CPrecall/code/client && npm install && npm run build
```

---

## 7. Upgrading to HTTPS (Optional Certbot Setup)

When ready to enforce HTTPS (`https://cprecall.duckdns.org`):
1. Install Certbot on EC2:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d cprecall.duckdns.org
   ```
2. Update `~/CPrecall/code/server/.env`:
   - Change `CLIENT_URL=https://cprecall.duckdns.org`
   - Change `USE_HTTPS=true`
3. Restart PM2 with updated env:
   ```bash
   pm2 restart cprecall-backend --update-env
   ```
4. Update `BACKEND_URL` and `FRONTEND_URL` in `code/extension/cp-recal.user.js` to `https://cprecall.duckdns.org`.

---

## 8. Important Operational Notes

1. **EC2 Public IP & DuckDNS:**
   - Current IP `3.106.181.110` is mapped to **`http://cprecall.duckdns.org`**.
   - A **Reboot** preserves the IP; a full **Stop → Start** assigns a new IP.
   - If the IP changes, update it in the [DuckDNS Dashboard](https://www.duckdns.org) — `cprecall.duckdns.org` will immediately route to the new IP without changing client/extension URLs. (Or attach a free AWS **Elastic IP**.)
2. **AWS Free Tier Coverage (`\$0/month`):**
   - `t3.micro` EC2: 750 free hours/month (24/7 single instance for 12 months).
   - DynamoDB On-Demand: 25 GB free storage + free tier read/write capacity units.
   - EBS Storage: 8 GB `gp3` (free up to 30 GB).
