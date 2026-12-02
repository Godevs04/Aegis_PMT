# Aegis — Final Readiness Test Cases

**Environment:** local web (`:3000`) + API (`:5002`), Atlas Dev DB  
**Sample account:** `kkavinkumar24@gmail.com` (password provided by tester; do not commit secrets)  
**Date:** 2026-12-02

## Auth & session

| ID | Case | Steps | Expected |
|----|------|-------|----------|
| A1 | Health | `GET /health` | 200, healthy payload |
| A2 | Login success | POST `/api/auth/login` with sample user | 200, accessToken + user |
| A3 | Login UI | Open `/login`, submit credentials | Redirect to `/dashboard` |
| A4 | Session bootstrap | Hard-refresh authenticated page | Session loading then shell; no crash |
| A5 | Logout | Sidebar Sign out | Cookie cleared, back to `/login` |
| A6 | Refresh cookie | After login, `POST /api/auth/refresh` with cookie | New access token |
| A7 | Forgot password page | Open `/forgot-password` | Theme tokens, form submits without layout break |

## Core product

| ID | Case | Steps | Expected |
|----|------|-------|----------|
| P1 | Dashboard | After login open `/dashboard` | Stats + My Tasks + Recent Activity |
| P2 | Workspaces list | `GET /api/workspaces` | 200, at least one workspace |
| P3 | Projects list | `/projects` | Project cards; status filters scroll on narrow width |
| P4 | Project board | Open project board | Kanban columns; task cards visible |
| P5 | Task detail | Click a task card | Sheet opens; Close dismisses |
| P6 | Tasks page | `/tasks` | Loads without 404 |
| P7 | Teams page | `/teams` | Loads without 404 |
| P8 | Sprints page | `/sprints` | Loads without 404 |
| P9 | Calendar | `/calendar` | Loads without 404 |
| P10 | Activity | `/activity` | Timeline loads |
| P11 | Labels API | `GET /api/labels?workspaceId=` | 200 |
| P12 | Statuses / priorities | Workspace status & priority endpoints | 200 |
| P13 | Search | `GET /api/search?q=ae&workspaceId=` | 200 (≥2 char query) |
| P14 | Personal dashboard API | `GET /api/dashboard/personal?workspaceId=` | 200 |

## Shell / SaaS UX

| ID | Case | Steps | Expected |
|----|------|-------|----------|
| U1 | Theme toggle | Header theme control | Cycles Dark → System → Light without broken contrast on auth/dashboard |
| U2 | Notifications bell | Open header notifications | Dropdown opens; empty or list state |
| U3 | Command palette | ⌘K / header search / sidebar search | Palette opens |
| U4 | Breadcrumbs | On project board | Shows `Projects / Board` (not raw ObjectId) |
| U5 | Landing / auth theme | `/`, `/login`, `/register` | Uses `bg-background` / theme tokens (not hard-coded zinc-only) |

## Home-lab deploy packaging

| ID | Case | Steps | Expected |
|----|------|-------|----------|
| D1 | Compose files present | Inspect repo root | `docker-compose.yml`, `deploy/nginx.conf`, API/Web Dockerfiles |
| D2 | Prod env template | Copy `.env.production.example` | Keys documented; secrets not in git |
| D3 | Same-origin API URL | Web build arg `NEXT_PUBLIC_API_URL=/api` | Browser calls relative `/api` via nginx |
| D4 | Cookie policy | `COOKIE_SAME_SITE=lax`, `COOKIE_SECURE=false` for HTTP lab | Login refresh works behind nginx |
| D5 | Compose up | On lab host with Docker: `docker compose up -d --build` | `:8080` serves app; `/health` OK |

## Negative / validation

| ID | Case | Steps | Expected |
|----|------|-------|----------|
| N1 | Search too short | `q=a` | 400 (min 2 chars) — by design |
| N2 | Tasks without workspaceId | `?projectId=` only | 400 — by design |
| N3 | Bad login | Wrong password | Error message on form; stay on `/login` |
