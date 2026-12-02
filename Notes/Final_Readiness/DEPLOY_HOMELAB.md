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

## GitHub CI / CD (Kevin home-lab)

| Workflow | When | Runner | What |
|----------|------|--------|------|
| [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | Every PR + push to `main` | `ubuntu-latest` | Web lint + build, API `tsc` build |
| [`.github/workflows/deploy-homelab.yml`](../../.github/workflows/deploy-homelab.yml) | After CI succeeds on `main` push (merge) | `[self-hosted, kevin]` | `git reset --hard origin/main` + `docker compose up -d --build` + health |

Optional repo **Variables** (Settings → Variables):

- `AEGIS_HOMELAB_DIR` — default `/opt/homelab/Agies_PMT`
- `AEGIS_HEALTH_URL` — default `http://127.0.0.1:8080/health`

### One-time Kevin setup

1. Install Docker + a GitHub Actions **self-hosted** runner with labels `self-hosted` and `kevin` (same as SanaFathima).
2. Clone and env:

```bash
sudo mkdir -p /opt/homelab && sudo chown "$USER" /opt/homelab
git clone https://github.com/Godevs04/Agies_PMT.git /opt/homelab/Agies_PMT
cd /opt/homelab/Agies_PMT
cp project-management-api/.env.production.example project-management-api/.env.production
# Fill MONGODB_URI (Dev DB), JWT, Cloudinary, SMTP
# COOKIE_SAME_SITE=lax, COOKIE_SECURE=false for HTTP lab
# FRONTEND_URL=http://<lab-host>:8080,http://localhost:8080
docker compose up -d --build
```

3. After that, every merge to `main` that passes CI auto-deploys via `deploy/homelab-update.sh`.

Manual update on Kevin:

```bash
bash /opt/homelab/Agies_PMT/deploy/homelab-update.sh
```

## Steps on the lab host (manual)

1. Install Docker Engine + Compose plugin.
2. Clone repo and create env (see Kevin setup above).
3. Build & start: `docker compose up -d --build`
4. Verify: `curl -s http://localhost:8080/health`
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
