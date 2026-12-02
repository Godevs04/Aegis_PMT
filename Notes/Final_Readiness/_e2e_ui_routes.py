#!/usr/bin/env python3
"""Hit authenticated UI routes via HTTP to ensure they compile (200)."""
from __future__ import annotations

import urllib.error
import urllib.request

ROUTES = [
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/dashboard",
    "/projects",
    "/tasks",
    "/teams",
    "/sprints",
    "/calendar",
    "/activity",
    "/analytics",
    "/admin",
    "/settings",
    "/settings/profile",
    "/settings/security",
    "/settings/notifications",
    "/settings/workspace",
    "/projects/6a5471cca28241faefe4140e",
]

BASE = "http://localhost:3000"


def main() -> None:
    results = []
    for route in ROUTES:
        url = f"{BASE}{route}"
        try:
            with urllib.request.urlopen(url, timeout=120) as res:
                results.append((route, res.status, True))
        except urllib.error.HTTPError as err:
            results.append((route, err.code, False))
        except Exception as exc:  # noqa: BLE001
            results.append((route, str(exc), False))

    failed = [r for r in results if not r[2]]
    print({"ok": not failed, "failed": failed, "results": results})


if __name__ == "__main__":
    main()
