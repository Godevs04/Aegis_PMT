#!/usr/bin/env python3
"""API smoke matrix for Aegis readiness testing."""
from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request

BASE = "http://localhost:5002"
EMAIL = "kkavinkumar24@gmail.com"
PASSWORD = "1421@Kavin"


def request(method: str, path: str, token: str | None = None, body: dict | None = None):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            raw = res.read().decode()
            payload = json.loads(raw) if raw else {}
            return res.status, payload
    except urllib.error.HTTPError as err:
        raw = err.read().decode()
        try:
            payload = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            payload = {"raw": raw}
        return err.code, payload


def main() -> None:
    results = []

    code, health = request("GET", "/health")
    results.append(("GET /health", code, health.get("success")))

    code, login = request("POST", "/api/auth/login", body={"email": EMAIL, "password": PASSWORD})
    results.append(("POST /api/auth/login", code, login.get("success")))
    token = (login.get("data") or {}).get("accessToken")
    if not token:
        print(json.dumps({"ok": False, "results": results, "login": login}, indent=2))
        raise SystemExit(1)

    for path in [
        "/api/users/me",
        "/api/users/onboarding-status",
        "/api/workspaces",
        "/api/notifications/unread-count",
    ]:
        code, payload = request("GET", path, token=token)
        results.append((f"GET {path}", code, payload.get("success", code < 400)))

    code, workspaces = request("GET", "/api/workspaces", token=token)
    payload = workspaces.get("data", workspaces)
    if isinstance(payload, dict):
        ws_list = payload.get("workspaces") or payload.get("items") or []
    else:
        ws_list = payload if isinstance(payload, list) else []
    ws_id = ws_list[0]["_id"] if ws_list else None
    results.append(("resolve workspace", 200 if ws_id else 500, bool(ws_id)))

    if ws_id:
        paths = [
            f"/api/projects?workspaceId={ws_id}",
            f"/api/tasks?workspaceId={ws_id}&limit=20",
            f"/api/teams?workspaceId={ws_id}",
            f"/api/activities?workspaceId={ws_id}&limit=20",
            f"/api/dashboard/personal?workspaceId={ws_id}",
            f"/api/workspaces/{ws_id}/statuses",
            f"/api/workspaces/{ws_id}/priorities",
            f"/api/labels?workspaceId={ws_id}",
            f"/api/search?q=ae&workspaceId={ws_id}",
        ]
        # Optional project-scoped
        code, projects = request("GET", f"/api/projects?workspaceId={ws_id}", token=token)
        proj_payload = projects.get("data", projects)
        if isinstance(proj_payload, dict):
            proj_list = proj_payload.get("projects") or proj_payload.get("items") or []
        else:
            proj_list = proj_payload if isinstance(proj_payload, list) else []
        if proj_list:
            pid = proj_list[0]["_id"]
            paths.append(f"/api/sprints?projectId={pid}&workspaceId={ws_id}")
            paths.append(f"/api/tasks?projectId={pid}&workspaceId={ws_id}&limit=20")

        for path in paths:
            code, payload = request("GET", path, token=token)
            results.append((f"GET {path}", code, payload.get("success", code < 400)))

    failed = [r for r in results if not (200 <= r[1] < 300)]
    print(json.dumps({"ok": len(failed) == 0, "failed": failed, "results": results}, indent=2))
    raise SystemExit(0 if not failed else 2)


if __name__ == "__main__":
    main()
