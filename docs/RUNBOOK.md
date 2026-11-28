# Production Operations & Incident Response Runbook — CPRecall

**Environment:** AWS EC2 `t3.micro` (Ubuntu 24.04) · Nginx (:80) · PM2 (`cprecall-backend` :5000) · AWS DynamoDB (`ap-southeast-2`) · DuckDNS (`cprecall.duckdns.org`)

---

## 1. Quick Health Diagnostics

Run these commands inside the EC2 terminal (`ubuntu@ip-172-31-12-5:~$`):

```bash
pm2 status                                          # Check Express process status
pm2 logs cprecall-backend --lines 30 --nostream     # Inspect recent stdout/stderr logs
sudo nginx -t && sudo systemctl status nginx        # Verify Nginx syntax and service state
curl -s http://localhost:5000/api/health            # Direct Express health check
curl -s http://localhost/api/health                 # End-to-end Nginx -> Express check
```

---

## 2. Incident Playbooks

### Incident A: `502 Bad Gateway` on `http://cprecall.duckdns.org`
- **Symptom:** Browser or `curl http://localhost/api/health` returns HTTP `502`.
- **Root Cause:** Nginx is running, but Express (`cprecall-backend`) on port `5000` is stopped or crashed.
- **Resolution:**
  ```bash
  pm2 logs cprecall-backend --lines 40 --nostream
  cd ~/CPrecall/code/server && pm2 restart cprecall-backend --update-env
  ```

### Incident B: Login Succeeds, But Refresh Logs User Out
- **Symptom:** `POST /api/auth/login` returns `200`, but `GET /api/auth/me` returns `401` on refresh.
- **Root Cause:** `USE_HTTPS=true` is set in `code/server/.env` while serving over plain `http://` (browsers drop `secure: true` cookies on HTTP).
- **Resolution:** Ensure `USE_HTTPS=false` in `~/CPrecall/code/server/.env` for HTTP, or enable Certbot SSL and switch `USE_HTTPS=true`:
  ```bash
  grep USE_HTTPS ~/CPrecall/code/server/.env
  pm2 restart cprecall-backend --update-env
  ```

### Incident C: Site Unreachable After EC2 Stop → Start
- **Symptom:** `http://cprecall.duckdns.org` times out after stopping and restarting the EC2 instance.
- **Root Cause:** Stopping and starting EC2 (without an Elastic IP) assigns a new Public IPv4 address.
- **Resolution:**
  1. Copy the new Public IPv4 from the AWS EC2 Console.
  2. Log in to [duckdns.org](https://www.duckdns.org), paste the new IP for `cprecall.duckdns.org`, and click **update ip**.
  3. Update `server_name` in `/etc/nginx/sites-available/cprecall` if needed and run `sudo systemctl reload nginx`.

### Incident D: Startup Fails with MongoDB Connection Error
- **Symptom:** PM2 logs show `[MongoDB] Connection error` or startup crash.
- **Root Cause:** `DUAL_WRITE=true` is set in `~/CPrecall/code/server/.env` without a valid `MONGODB_URI`.
- **Resolution:** Set `DUAL_WRITE=false` in `.env` and run `pm2 restart cprecall-backend --update-env`.

### Incident E: `409 RESET_IN_PROGRESS` Stuck for > 60 Seconds
- **Symptom:** User submissions are blocked with `409 RESET_IN_PROGRESS` after an interrupted reset.
- **Resolution:** `progressResetRepo.acquireResetLock()` automatically recovers stale locks older than 60 seconds when a new reset is triggered, or verify `resetStatus` in `CPRecal_UserProblemData` (`SK: STATS`).
