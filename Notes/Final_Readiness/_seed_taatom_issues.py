#!/usr/bin/env python3
"""Seed 20 prioritized product issues into Taatom/TAT project for Kavinkumar."""
from __future__ import annotations

import json
import urllib.error
import urllib.request

BASE = "http://localhost:5002"
EMAIL = "kkavinkumar24@gmail.com"
PASSWORD = "1421@Kavin"

WS_ID = "6a547111a28241faefe41379"  # Taatom workspace
PROJECT_ID = "6b105ff92e05e194b0f37c2f"  # Taatom (TAT)
USER_ID = "6a515159172a8e591c2773a2"  # Kavinkumar K
STATUS_TODO = "6a547111a28241faefe41380"
PRIORITY = {
    "critical": "6a547111a28241faefe41389",
    "high": "6a547111a28241faefe4138a",
    "medium": "6a547111a28241faefe4138b",
    "low": "6a547111a28241faefe4138c",
}


def req(method: str, path: str, token: str | None = None, body: dict | None = None):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=60) as res:
            return res.status, json.load(res)
    except urllib.error.HTTPError as err:
        raw = err.read().decode()
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            payload = {"raw": raw}
        return err.code, payload


def md(issue_no: int, summary: str, problem: str, acceptance: list[str], tests: list[str], notes: str = "") -> str:
    acc = "\n".join(f"- {a}" for a in acceptance)
    tcs = "\n".join(f"- {t}" for t in tests)
    extra = f"\n\n### Notes\n{notes}" if notes else ""
    return f"""## Issue #{issue_no}: {summary}

### Problem
{problem}

### Owner
- **Assignee:** Kavinkumar K (Developer)
- **Reporter / action owner:** Kavinkumar K

### Acceptance Criteria
{acc}

### Test Cases
{tcs}{extra}
"""


ISSUES = [
    {
        "priority": "high",
        "title": "[P1] Event creation page cannot scroll when options are open",
        "description": md(
            1,
            "Event creation scroll blocked by open option overlays",
            "On the event creation screen, choosing options around the form (dropdowns/pickers) prevents scrolling, so lower fields become unreachable.",
            [
                "User can scroll the full event creation form while dropdowns/sheets are open or after selecting an option",
                "No content is clipped under sticky headers/footers/keyboards",
                "Selecting an option does not lock page scroll permanently",
            ],
            [
                "TC-01 Open create event → open a nearby option control → attempt scroll → verify form body scrolls",
                "TC-02 Select an option → dismiss control → verify scroll still works to footer actions",
                "TC-03 Reproduce on iOS/Android keyboard open and closed states",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Event time format + timezone defaults (host TZ) with elegant full TZ editor",
        "description": md(
            2,
            "Standard time format and timezone handling for events",
            "Events do not clearly show a standard time format. Default timezone should follow host/creator timezone; host/admin must be able to edit timezone after creation. All timezones must be available in an elegant picker UI.",
            [
                "Event create/edit shows localized standard time format (e.g. 12h/24h per locale) with timezone label",
                "Default timezone = host/creator timezone at creation",
                "Host/admin can change timezone after event is created",
                "Timezone picker lists all IANA timezones with search/filter and elegant UI",
            ],
            [
                "TC-01 Create event as host in Asia/Kolkata → verify default TZ is Asia/Kolkata",
                "TC-02 Display start/end with format + TZ abbreviation/offset",
                "TC-03 Host edits TZ post-creation → times re-render correctly",
                "TC-04 Search timezone picker for 'New York' / 'UTC' / 'Tokyo' → can select",
                "TC-05 Non-host non-admin cannot edit TZ",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Screenshot allowed-entries default none; selected options show green tick",
        "description": md(
            3,
            "Allowed entries selection UX for screenshot flow",
            "In screenshot/allowed entries, nothing should be selected by default. Only 'Other' (or equivalent) may start selectable. Selected options must show a tiny elegant green tick.",
            [
                "Default state: no allowed-entry chips selected",
                "User can select options; selected state shows a small green check mark",
                "Selection affordance is elegant and accessible (contrast + not color-only)",
            ],
            [
                "TC-01 Open screen → assert zero selected options",
                "TC-02 Select one option → green tick visible",
                "TC-03 Deselect → tick removed",
                "TC-04 Multi-select if supported → each selected has tick",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Remove Entry Limit; show per-type limits only for selected allowed entries",
        "description": md(
            4,
            "Replace global entry limit with per-type limits",
            "Remove the standalone Entry Limit control. Instead, show per-type limit inputs only for currently selected allowed entry types.",
            [
                "Global Entry Limit UI removed",
                "Per-type limit fields appear only for selected allowed entries",
                "Unselecting a type hides/clears its limit field appropriately",
            ],
            [
                "TC-01 Verify Entry Limit control absent",
                "TC-02 Select type A → per-type limit for A appears",
                "TC-03 Unselect A → A limit disappears",
                "TC-04 Save with per-type values → persisted and reloaded correctly",
            ],
        ),
    },
    {
        "priority": "critical",
        "title": "[P0] Typing text box sits under keyboard and is not visible",
        "description": md(
            5,
            "Keyboard covers text input while typing",
            "When focusing a text field, the soft keyboard covers the input so typed text is not visible.",
            [
                "Focused input remains visible above the keyboard",
                "Caret and typed characters are always visible",
                "Works for create-event, chat compose, comments, and similar inputs",
            ],
            [
                "TC-01 Focus bottom text field → keyboard opens → input scrolls into view",
                "TC-02 Type multi-line text → last line stays visible",
                "TC-03 Rotate device / reopen keyboard → still visible",
            ],
            "Affects form completion; treat as P0 mobile UX blocker.",
        ),
    },
    {
        "priority": "low",
        "title": "[P3] Rename Classic→Ranking; Enable Competition→Enable scoring system",
        "description": md(
            6,
            "Competition labeling rename",
            "In competition settings, rename 'Classic' to 'Ranking' and rename 'Enable competition' to 'Enable scoring system'.",
            [
                "UI copy shows Ranking instead of Classic",
                "Toggle/label shows 'Enable scoring system'",
                "No leftover Classic/Enable competition strings in that flow",
            ],
            [
                "TC-01 Open competition settings → verify labels",
                "TC-02 Toggle scoring system on/off → behavior unchanged except copy",
                "TC-03 Grep/UI check for old strings in that screen",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Max participants/capacity: allow direct numeric entry (not only +/-)",
        "description": md(
            7,
            "Capacity input should accept typed numbers",
            "Max participants/capacity currently forces plus/minus taps. Users should type values directly.",
            [
                "Capacity field is an editable numeric input",
                "+/- steppers optional but not required",
                "Validation for min/max/integers with clear error states",
            ],
            [
                "TC-01 Type 25 → value becomes 25",
                "TC-02 Type invalid (letters/negative) → rejected/validated",
                "TC-03 Save and reopen → value persists",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Event creation sheet must not dismiss on outside tap",
        "description": md(
            8,
            "Accidental outside tap aborts event creation",
            "Touching outside the creation box currently quits event creation without confirmation, causing data loss.",
            [
                "Outside tap / backdrop press does NOT close create-event UI",
                "Close only via explicit close icon, cancel (if any with confirm), successful submit, or successful post-create",
                "Unsaved data is preserved until intentional dismiss",
            ],
            [
                "TC-01 Tap outside modal → stays open",
                "TC-02 Tap close icon → closes (confirm if dirty)",
                "TC-03 Submit success → closes and navigates/refreshes as designed",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Clarify/remove Competition entries open vs start/end; explain Registration open",
        "description": md(
            9,
            "Redundant competition/registration open timing fields",
            "Competition entries appear to open on the last page even though start/end times exist. Clarify why Registration Open is needed; remove redundant fields if not required.",
            [
                "Documented product rule for Registration Open vs Event Start/End",
                "Remove Competition Entries Open if redundant with start/end",
                "UI only shows necessary timing controls; helper text explains remaining ones",
            ],
            [
                "TC-01 Review create flow last page → no redundant competition-open control if removed",
                "TC-02 If Registration Open kept → helper text explains purpose",
                "TC-03 Create event with start/end only → entry windows behave per documented rule",
            ],
            "Write short product note in task comment after decision: keep vs remove Registration Open.",
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Events list: elegant date display + host/creator profile",
        "description": md(
            10,
            "Events cards should show polished date and profile",
            "Event listings currently show raw dates (e.g. Dec 2) without an elegant presentation and should also surface a profile (host/creator) elegantly.",
            [
                "Date shown in polished format (relative or styled absolute)",
                "Host/creator avatar + name shown elegantly on event card/list row",
                "Layout works in light/dark and dense lists",
            ],
            [
                "TC-01 Open events list → date formatting looks polished",
                "TC-02 Profile avatar/name visible for each event",
                "TC-03 Tap profile → navigates to user profile (if in scope with #19/#20)",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Community created by host should show default members headcount = 1",
        "description": md(
            11,
            "Community member count wrong until another user joins",
            "When host creates a community, member headcount should default to 1 (the host). Currently it only shows 1 after another user joins (expected 1 at create; example expected 3 when 3 members).",
            [
                "On create by host, members count = 1 immediately",
                "Count increments correctly as users join",
                "UI and API agree on headcount",
            ],
            [
                "TC-01 Host creates community → count shows 1 without waiting for join",
                "TC-02 Second user joins → count 2",
                "TC-03 Refresh/reopen community → count stable",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Community Follow click broken when community is private",
        "description": md(
            12,
            "Follow action does nothing for private communities",
            "Tapping Follow on a private community does not work / has no feedback.",
            [
                "Follow/request-to-join behavior defined for private communities",
                "Tap Follow produces correct request/follow state or clear CTA",
                "Error/empty states do not silently fail",
            ],
            [
                "TC-01 Private community as non-member → tap Follow → request sent or follow succeeds per rules",
                "TC-02 Host sees join/follow request if approval required",
                "TC-03 Public community Follow still works (regression)",
            ],
        ),
    },
    {
        "priority": "critical",
        "title": "[P0] Community group info keeps loading forever",
        "description": md(
            13,
            "Group info spinner never resolves",
            "After creating a new chat/community, opening group info stays in perpetual loading.",
            [
                "Group info loads within acceptable time or shows actionable error",
                "Members, name, and settings render for host-created chat",
                "No infinite spinner",
            ],
            [
                "TC-01 Create chat → open group info → content loads",
                "TC-02 Airplane mode → error state (not infinite load)",
                "TC-03 Reopen info twice → still loads",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Returning from chat reloads slowly; should feel instant/cached",
        "description": md(
            14,
            "Chat re-entry loading delay",
            "Entering a chat then going back and returning takes too long to load. Should reuse cache/optimistic UI.",
            [
                "Re-entering a recently opened chat shows last messages immediately (cached)",
                "Background sync updates without full-screen blocking loader when cache exists",
                "Cold open still allowed to show loader",
            ],
            [
                "TC-01 Open chat → back → reopen → no long blank/loading screen",
                "TC-02 New messages still appear after sync",
                "TC-03 Force-kill app → cold open may load once",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Tapping event from post/public events opens community instead of event page",
        "description": md(
            15,
            "Wrong navigation target for event deep links",
            "When an event is showcased in a post or public events list, tapping it opens the community page instead of the event page.",
            [
                "Tap event card/link navigates to Event details page",
                "Community page is only opened from community entry points",
                "Deep links from posts and public events behave identically",
            ],
            [
                "TC-01 Tap event in public events → Event page",
                "TC-02 Tap event in post showcase → Event page",
                "TC-03 From event page, navigate to community via explicit community control only",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Block posts/shorts/videos uploads before event start",
        "description": md(
            16,
            "Content upload allowed before event has started",
            "Users can upload posts/shorts/videos even when the event has not started. This should be blocked.",
            [
                "Before event start: upload actions disabled/hidden with clear message",
                "At/after start (per product rule): uploads allowed",
                "Server-side enforcement (not UI-only)",
            ],
            [
                "TC-01 Event not started → upload CTA disabled + message",
                "TC-02 API upload attempt before start → rejected",
                "TC-03 After start → upload succeeds",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Co-admin change request properly reaches host and full flow works",
        "description": md(
            17,
            "Co-admin change request flow incomplete",
            "Co-admin change requests must reliably reach the host and complete approve/reject flow.",
            [
                "Request creates notification/inbox item for host",
                "Host can approve/reject",
                "Requester sees resulting status; roles update correctly",
            ],
            [
                "TC-01 User requests co-admin change → host notified",
                "TC-02 Host approves → role updated",
                "TC-03 Host rejects → requester informed; role unchanged",
                "TC-04 Duplicate request handling",
            ],
        ),
    },
    {
        "priority": "high",
        "title": "[P1] Like notifications not arriving in realtime",
        "description": md(
            18,
            "Like action does not produce realtime notification",
            "When a user likes content, the liked user does not receive a realtime notification.",
            [
                "Like triggers notification to content owner",
                "Realtime delivery via socket/push within expected latency",
                "Notification list updates without manual refresh",
            ],
            [
                "TC-01 User A likes User B content → B gets notification live",
                "TC-02 Offline B → notification available on reconnect",
                "TC-03 Self-like does not notify (if product rule)",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Notification page: avatar/name taps open user profile",
        "description": md(
            19,
            "Notification actor taps do not open profile",
            "Tapping profile picture or username on notification items should open that user's profile for all notification types (likes, comments, follows, etc.), not the related event/community.",
            [
                "Avatar tap → user profile",
                "Display name tap → user profile",
                "Separate tap target remains for the entity (event/post) if needed",
            ],
            [
                "TC-01 Like notification → tap avatar → profile",
                "TC-02 Comment notification → tap name → profile",
                "TC-03 Follow notification → tap actor → profile",
                "TC-04 Tap non-actor area still opens entity if designed",
            ],
        ),
    },
    {
        "priority": "medium",
        "title": "[P2] Comment username/avatar should redirect to user profile",
        "description": md(
            20,
            "Comment author taps do not navigate to profile",
            "Tapping username/profile on a comment should open that user's profile; currently it does not.",
            [
                "Comment avatar tap → profile",
                "Comment username tap → profile",
                "Does not navigate to unrelated event/community",
            ],
            [
                "TC-01 Open comments → tap username → profile page",
                "TC-02 Tap avatar → profile page",
                "TC-03 Tap comment body → does not incorrectly route to profile (unless designed)",
            ],
        ),
    },
]


def main() -> None:
    code, login = req("POST", "/api/auth/login", body={"email": EMAIL, "password": PASSWORD})
    if code >= 300:
        raise SystemExit(f"login failed: {login}")
    token = login["data"]["accessToken"]

    created = []
    failed = []
    for issue in ISSUES:
        body = {
            "title": issue["title"],
            "description": issue["description"],
            "projectId": PROJECT_ID,
            "workspaceId": WS_ID,
            "statusId": STATUS_TODO,
            "priorityId": PRIORITY[issue["priority"]],
            "assignees": [USER_ID],
            "reporter": USER_ID,
            "tags": ["taatom-product", "priority-" + issue["priority"], "assignee-kavinkumar"],
        }
        status, payload = req("POST", "/api/tasks", token=token, body=body)
        if 200 <= status < 300:
            data = payload.get("data") or {}
            created.append(
                {
                    "id": data.get("_id"),
                    "key": f"TAT-{data.get('taskNumber')}" if data.get("taskNumber") is not None else data.get("_id"),
                    "title": data.get("title") or issue["title"],
                    "priority": issue["priority"],
                }
            )
            print("OK", created[-1]["key"], issue["priority"], issue["title"][:70])
        else:
            failed.append({"title": issue["title"], "status": status, "payload": payload})
            print("FAIL", status, issue["title"], payload)

    print(json.dumps({"created": len(created), "failed": len(failed), "tasks": created, "errors": failed}, indent=2))


if __name__ == "__main__":
    main()
