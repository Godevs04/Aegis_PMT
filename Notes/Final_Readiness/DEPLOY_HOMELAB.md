# Home-Lab Deploy Runbook

Same-origin production packaging for a local server (no Vercel).

## Architecture

```text
Browser → nginx :8080
            ├─ /           → web :3000
            ├─ /api/       → api :5002
            ├─ /health     → api :5002
            └─ /socket.io/ → api :5002 (WebSocket upgrade)
```

Database: existing MongoDB Atlas **Dev** URI (first prod cut).

## Files

| Path | Purpose |
|------|---------|
| [docker-compose.yml](../../docker-compose.yml) | web + api + nginx |
| [deploy/nginx.conf](../../deploy/nginx.conf) | reverse proxy |
| [deploy/README.md](../../deploy/README.md) | short ops notes |
| [project-management-api/Dockerfile](../../project-management-api/Dockerfile) | API image |
| [project-management-web/Dockerfile](../../project-management-web/Dockerfile) | Web image |
| [project-management-api/.env.production.example](../../project-management-api/.env.production.example) | env template |

## Steps on the lab host

1. Install Docker Engine + Compose plugin.
2. Clone repo and create env:

```bash
cp project-management-api/.env.production.example project-management-api/.env.production
# Fill MONGODB_URI (Dev DB), JWT secrets, Cloudinary, SMTP
# Keep COOKIE_SAME_SITE=lax and COOKIE_SECURE=false for HTTP
# FRONTEND_URL=http://<lab-host>:8080,http://localhost:8080
```

3. Build & start:

```bash
docker compose up -d --build
```

4. Verify:

```bash
curl -s http://localhost:8080/health
open http://localhost:8080/login
```

5. Optional port override: `AEGIS_HTTP_PORT=80 docker compose up -d`

## Local (non-Docker) prod-like

```bash
# API
cd project-management-api && npm run build && NODE_ENV=production npm start

# Web (point at API)
cd project-management-web
# .env.local: NEXT_PUBLIC_API_URL=http://localhost:5002/api
npm run build && npm start
```

## Smoke helpers

```bash
python3 Notes/Final_Readiness/_e2e_smoke.py
python3 Notes/Final_Readiness/_e2e_ui_routes.py
```

## Security notes

- Never commit `.env.production` (gitignored).
- Rotate JWT secrets for any internet-exposed lab.
- When terminating TLS, set `COOKIE_SECURE=true` and prefer `COOKIE_SAME_SITE=lax` for same-origin HTTPS.
