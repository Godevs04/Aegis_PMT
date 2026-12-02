# Aegis Home-Lab Deploy

Same-origin stack behind nginx:

- `web` — Next.js (`:3000` internal)
- `api` — Express + Socket.IO (`:5002` internal)
- `nginx` — public HTTP on host port `8080` (override with `AEGIS_HTTP_PORT`)

## Prerequisites

1. Docker + Docker Compose
2. Copy API env:

```bash
cp project-management-api/.env.production.example project-management-api/.env.production
# fill MongoDB, JWT, Cloudinary, SMTP
```

For first cut, reuse the existing Atlas **Dev** database URI.

## Start

```bash
docker compose up -d --build
```

App: `http://localhost:8080`  
Health: `http://localhost:8080/health`

## CI / CD

- **PRs:** GitHub Actions `CI` — web lint + build, API TypeScript build.
- **Merge to `main`:** after CI passes, `Deploy Homelab` runs on the Kevin self-hosted runner and executes [`homelab-update.sh`](./homelab-update.sh).

See [Notes/Final_Readiness/DEPLOY_HOMELAB.md](../Notes/Final_Readiness/DEPLOY_HOMELAB.md).

## Notes

- Frontend is built with `NEXT_PUBLIC_API_URL=/api` so browser calls stay same-origin.
- Set `COOKIE_SAME_SITE=lax` and `COOKIE_SECURE=false` for HTTP home-lab.
- When you terminate TLS in front of nginx, set `COOKIE_SECURE=true` and update `FRONTEND_URL`.
