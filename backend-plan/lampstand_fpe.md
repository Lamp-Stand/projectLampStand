# Formation Progression Engine
**Lampstand Backend Development Plan — Document 1 of 5**
**System:** Formation Progression Engine (FPE)
**Version:** 1.0 — Prototype
**Status:** Ready for implementation

---

## 1. Strategic Intent

This system exists to help users move through a 7-day formation path one session at a time, in order.

The desired user outcome is that a user always knows exactly where they are in their journey, what today's session is, and that yesterday's completed work is never lost.

This system supports Lampstand's formation-first philosophy by enforcing a guided, step-by-step experience where no session can be skipped and no future day can be accessed before it is earned.

This feature should feel:
- Calm and simple
- Like walking a clear path, not browsing a library
- Like progress that is grounded, not rushed

This system MUST NOT:
- Reward speed or completing multiple sessions in one day
- Show streaks, scores, points, or any gamification signal
- Allow a user to jump ahead to a locked session
- Feel like a content feed or reading list

---

## 2. User Outcome

**Before:**
The user has no active path. The Home screen shows an empty state with a prompt to choose their first path.

**After:**
The user has an active path. Every time they return to Home, they see exactly which day they are on, whether today's session is done, and a clear button to continue if it is not.

**Primary success signal:**
The user completes one session per day across all 7 days of the path.

---

## 3. Scope

### Included in Scope

- Starting a path (creating an active user-path record)
- Tracking which day the user is currently on (current day)
- Tracking which days have been completed (completed days list)
- Marking a session as complete and unlocking the next day
- Letting users re-open and re-read any session they have already completed
- Blocking access to any session whose day has not been unlocked yet
- Marking a path as fully complete when Day 7 is done
- Returning the correct home screen state (no path, active path, session done today, path complete)

### Explicitly Out of Scope

- Session content itself (text, scripture, prayer) — that is a content delivery concern
- The Session Pulse feedback screen — that is handled by the Session Feedback system
- The Path Debrief screen — that is handled by the Session Feedback system
- The Donation screen — that is handled by the Donations system
- Streak tracking of any kind
- Notifications or reminders
- Multiple concurrent active paths

---

## 4. Core Entities

### Entity: path

**Purpose:**
Stores the master record for a formation path. This is the content catalog entry, not the user's personal progress.

**Fields:**
- `pathId` — unique ID for the path
- `title` — e.g. "Trust in Uncertainty"
- `description` — one or two sentence summary
- `isLive` — boolean. `true` = available to start. `false` = Coming Soon
- `totalDays` — always 7 for the prototype
- `category` — e.g. "Fear & Anxiety"
- `createdAt`

**Relationships:**
- has many `sessions`

---

### Entity: session

**Purpose:**
Stores the master record for a single day's session content within a path. One record per day per path.

**Fields:**
- `sessionId` — unique ID
- `pathId` — the path this session belongs to
- `dayNumber` — 1 through 7
- `title` — short title for this day's theme
- `createdAt`

**Relationships:**
- belongs to one `path`
- referenced by many `userSessionCompletions`

---

### Entity: userPath

**Purpose:**
Records that a specific user has started a specific path. This is the user's personal journey record. There should only ever be one active userPath per user at a time.

**Fields:**
- `userPathId` — unique ID
- `userId` — the user who started this path
- `pathId` — which path they started
- `currentDay` — the day number the user is currently on (starts at 1)
- `completedDays` — list of day numbers the user has finished, e.g. `[1, 2, 3]`
- `status` — one of: `active`, `complete`
- `startedAt` — timestamp when the user tapped Start Path
- `completedAt` — timestamp when Day 7 was marked done. Null until then.

**Relationships:**
- belongs to one `user`
- belongs to one `path`

---

### Entity: userSessionCompletion

**Purpose:**
An immutable record that a specific user completed a specific session on a specific day. Written once and never changed. This is the event record — do not delete or update it.

**Fields:**
- `completionId` — unique ID
- `userId`
- `pathId`
- `sessionId`
- `dayNumber`
- `completedAt` — timestamp

**Relationships:**
- belongs to one `userPath`

---

## 5. State Machine

### States

A `userPath` record can be in one of these states:

| State | Meaning |
|---|---|
| `not_started` | No userPath record exists for this user. The user has not started any path. |
| `active` | A userPath record exists. The user is currently working through the path. At least one session is not yet complete. |
| `complete` | All 7 days are marked done. The path is finished. |

A `session` (from the user's perspective) can be in one of these states:

| State | Meaning |
|---|---|
| `locked` | Day number is higher than the user's `currentDay`. Cannot be opened. |
| `available` | Day number matches the user's `currentDay` and has not been completed yet. This is today's session. |
| `completed` | A `userSessionCompletion` record exists for this user and this session. Can be re-opened and re-read. |

---

### Allowed Transitions

**not_started → active**
- Trigger: User taps "Start Path" on the Path Overview screen (S-07)
- What happens: A new `userPath` record is created with `status: active`, `currentDay: 1`, `completedDays: []`
- Validation:
  - User must be logged in
  - The path must have `isLive: true`
  - If the user already has an active `userPath`, show a confirmation before creating a new one (edge case — prototype should warn, not silently replace)

**available → completed** (session level)
- Trigger: User taps "Complete Session" / "Amen" on the Guided Prayer screen (S-13)
- What happens:
  1. A new `userSessionCompletion` record is written
  2. The completed day number is added to `userPath.completedDays`
  3. `userPath.currentDay` is incremented by 1 (e.g. from 3 to 4)
  4. If the completed day was Day 7, `userPath.status` is set to `complete` and `userPath.completedAt` is recorded
- Validation:
  - User must have an active `userPath`
  - The session's `dayNumber` must equal the current `userPath.currentDay`
  - A `userSessionCompletion` record must not already exist for this user + session combo (no duplicate completions)

**active → complete** (path level)
- Trigger: Happens automatically inside the same mutation that completes Day 7
- What happens: `userPath.status` set to `complete`, `userPath.completedAt` recorded
- Validation: `completedDays` must contain all 7 day numbers before status is set to `complete`

---

### Invalid States

- A `userPath` with `status: complete` where `completedDays` has fewer than 7 entries — this must never happen
- A `userSessionCompletion` record existing for a day that is still locked for that user — this must never happen
- Two `userPath` records for the same user with `status: active` at the same time — this must never happen
- `userPath.currentDay` being higher than `totalDays + 1` — this must never happen

---

## 6. Business Rules

1. A user may only have one path with `status: active` at a time.
2. Sessions unlock one at a time. Completing Day N unlocks Day N+1. No day can be skipped.
3. A user can re-open and re-read any session in their `completedDays` list at any time.
4. A user cannot open any session whose `dayNumber` is greater than their current `userPath.currentDay`.
5. Completing a session can only happen once. A second tap of "Complete Session" for an already-completed day must be ignored by the backend.
6. When Day 7 is completed, the `userPath` status changes to `complete` in the same operation — not as a separate step.
7. A path must have `isLive: true` before any user can start it. Coming Soon paths cannot be started.

### Validation Rules

1. `completeSession` must reject if a `userSessionCompletion` already exists for that `userId` + `sessionId` combo.
2. `completeSession` must reject if the session's `dayNumber` does not match the user's current `userPath.currentDay`.
3. `startPath` must reject if the path's `isLive` field is `false`.
4. Any request to load session content for a locked day must return a `SESSION_LOCKED` error — the backend does not trust the frontend to enforce this.

---

## 7. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Storing and updating the `userPath` record
- Writing `userSessionCompletion` records
- Enforcing all unlock and completion rules
- Returning the correct session status (locked, available, completed) for every day in a path
- Calculating and returning overall path progress (e.g. "3 of 7 days complete")
- Preventing duplicate completions
- Marking the path as complete when Day 7 is done

### Frontend is responsible for:
- Showing the correct Home screen state based on what the backend returns
- Rendering locked sessions as visually distinct and non-tappable
- Playing any completion animation or transition
- Routing the user to the Session Pulse screen (S-14) after a successful `completeSession` call
- Showing a confirmation prompt if the user tries to start a new path while one is already active

---

## 8. Convex Architecture

### Tables

| Table | Purpose |
|---|---|
| `paths` | Master list of all paths (live and coming soon) |
| `sessions` | All sessions for all paths (7 per live path) |
| `userPaths` | One record per user per path they have started |
| `userSessionCompletions` | Immutable event record every time a session is completed |

### Queries

| Query | What it returns |
|---|---|
| `getHomeState(userId)` | Returns either `{ state: "no_path" }` or `{ state: "active", pathTitle, currentDay, completedDays, todayDone }` or `{ state: "complete", pathTitle }` |
| `getPathOverview(pathId)` | Returns path title, description, session titles for all 7 days, and `isLive` status |
| `getSessionContent(userId, sessionId)` | Returns full session content if the session is `available` or `completed` for this user. Returns a `SESSION_LOCKED` error if the day is locked. |
| `getUserPathProgress(userId, pathId)` | Returns `completedDays`, `currentDay`, `status` for the user's journey in a specific path |

### Mutations

| Mutation | What it does |
|---|---|
| `startPath(userId, pathId)` | Creates a new `userPath` record with `currentDay: 1`, `completedDays: []`, `status: active` |
| `completeSession(userId, sessionId)` | Writes a `userSessionCompletion`, updates `userPath.completedDays` and `currentDay`, and sets `status: complete` if Day 7 |

### Scheduled Jobs

None required for the prototype.

### Indexes Needed

- `userPaths` by `userId` — to quickly find a user's active path
- `userPaths` by `userId + pathId` — to check if a user has already started a specific path
- `userSessionCompletions` by `userId + sessionId` — to check for duplicate completions
- `sessions` by `pathId` — to retrieve all sessions for a given path in order

---

## 9. Function Contracts

### Mutation: `startPath`

**Purpose:**
Creates a new active journey for the user on a given path.

**Inputs:**
- `userId` — string
- `pathId` — string

**Returns:**
- `userPathId` — the ID of the newly created userPath record
- `currentDay` — always `1` on creation

**Errors:**
- `PATH_NOT_LIVE` — the path has `isLive: false`
- `PATH_ALREADY_ACTIVE` — the user already has an active userPath (frontend should warn the user before calling this mutation again)

---

### Mutation: `completeSession`

**Purpose:**
Marks the current session as done, unlocks the next day, and marks the path complete if this was Day 7.

**Inputs:**
- `userId` — string
- `sessionId` — string

**Returns:**
- `nextDay` — the new `currentDay` value after completion (e.g. `4`)
- `pathComplete` — boolean. `true` if Day 7 was just completed.
- `completedDays` — updated list of completed day numbers

**Errors:**
- `SESSION_ALREADY_COMPLETED` — a `userSessionCompletion` already exists for this user + session
- `SESSION_LOCKED` — the session's `dayNumber` does not match the user's current `userPath.currentDay`
- `NO_ACTIVE_PATH` — the user has no active `userPath` record

---

### Query: `getHomeState`

**Purpose:**
Returns everything the Home screen needs to render correctly. One call, no extra queries needed from the frontend.

**Inputs:**
- `userId` — string

**Returns (no active path):**
```
{
  state: "no_path"
}
```

**Returns (active path, today's session not yet done):**
```
{
  state: "active",
  pathTitle: "Trust in Uncertainty",
  currentDay: 3,
  totalDays: 7,
  todayDone: false,
  sessionId: "<id of today's session>"
}
```

**Returns (active path, today's session already done):**
```
{
  state: "active",
  pathTitle: "Trust in Uncertainty",
  currentDay: 3,
  totalDays: 7,
  todayDone: true
}
```

**Returns (path fully complete):**
```
{
  state: "complete",
  pathTitle: "Trust in Uncertainty"
}
```

---

### Query: `getSessionContent`

**Purpose:**
Returns session content if the user is allowed to see it.

**Inputs:**
- `userId` — string
- `sessionId` — string

**Returns:**
- Full session content (title, dayNumber, scripture, context, characterOfGod, application, formationQuestions, guidedPrayer)
- `sessionStatus` — either `"available"` or `"completed"`

**Errors:**
- `SESSION_LOCKED` — the user has not reached this day yet

---

## 10. Analytics Events

### Event: `path_started`

**Triggered when:** `startPath` mutation completes successfully.

**Payload:**
- `userId`
- `pathId`
- `startedAt`

---

### Event: `session_completed`

**Triggered when:** `completeSession` mutation completes successfully.

**Payload:**
- `userId`
- `pathId`
- `sessionId`
- `dayNumber`
- `pathComplete` — boolean
- `completedAt`

---

## 11. Edge Cases and Failure Handling

### Edge Cases

- **User taps "Complete Session" twice quickly:** The second call must hit the duplicate check and return `SESSION_ALREADY_COMPLETED`. The frontend should disable the button immediately after the first tap to reduce this risk, but the backend must still enforce it.
- **User leaves mid-session and comes back:** The session is still `available`. No partial progress is saved. The user starts the session from the top again. This is acceptable for the prototype.
- **User has no internet when tapping "Complete Session":** The mutation fails. The frontend should show a simple retry message. The session is not marked complete until the mutation succeeds.
- **User starts a path, then tries to start the same path again:** `startPath` should check for an existing `userPath` record for that `userId + pathId` and return the existing record rather than creating a duplicate.

### Failure Handling

- All mutations return typed errors so the frontend can show a clear, calm message instead of a raw error.
- No optimistic UI updates for session completion — wait for the mutation to confirm success before routing to the Session Pulse screen.
- If `getHomeState` fails to load, the Home screen should show a simple "Couldn't load your journey. Pull down to try again." message.

---

## 12. Security Rules

- A user may only read or write their own `userPath` and `userSessionCompletion` records.
- No user can read another user's progress.
- `completeSession` must verify that the `userId` in the request matches the owner of the `userPath` before writing anything.
- Path and session content (`paths` and `sessions` tables) are read-only for all users. Only admin roles can write to them.
- No anonymous access is allowed for any mutation in this system. All calls must have a valid authenticated `userId`.

---

## 13. Performance Notes

- `getHomeState` must return in under 300ms. It is called every time the user opens the app or returns to Home.
- Avoid loading full session content in `getHomeState`. Return only the fields the Home screen actually needs.
- `completedDays` is a list stored directly on the `userPath` record for fast reads — do not recalculate it by counting `userSessionCompletion` records on every Home load.
- Progress calculations (e.g. "3 of 7") must be derived server-side, not calculated in the frontend.

---

## 14. AI Agent Guidance

Prioritize:
- Simple, flat data structures
- Explicit validation inside every mutation before any write happens
- Typed error returns on all mutations and queries
- Deterministic logic — same input must always produce the same output

Avoid:
- Storing derived values that can be recalculated (exception: `completedDays` on `userPath` is intentionally stored for read speed)
- Any logic in the frontend that enforces unlock rules — all rules live in the backend
- Generic helper functions that obscure business logic
- Any session content being bundled into the `userPath` or `userSessionCompletion` records

Code should:
- Use explicit field names — no shorthand or abbreviations
- Keep all unlock and completion logic inside the `completeSession` mutation
- Validate inputs at the top of every mutation before touching the database

---

## 15. Acceptance Criteria

- [ ] A user can start a path and a `userPath` record is created with `currentDay: 1`
- [ ] The Home screen query returns the correct state for: no path, active path with session pending, active path with session done today, and path complete
- [ ] Day 1 is the only available session when a path is first started
- [ ] Completing Day 1 unlocks Day 2. Day 3 remains locked.
- [ ] A user cannot open a locked session — the backend returns `SESSION_LOCKED`
- [ ] A user can re-open and re-read any completed session
- [ ] Completing the same session twice returns `SESSION_ALREADY_COMPLETED` and does not write a second `userSessionCompletion` record
- [ ] Completing Day 7 sets `userPath.status` to `complete` and records `completedAt` in the same operation
- [ ] `getHomeState` returns `state: "complete"` after Day 7 is done
- [ ] All progress data persists correctly after the user closes and reopens the app

---

## 16. Future Expansion (Not MVP)

- Support for multiple concurrent active paths
- Daily reminder notifications tied to the user's progress
- Streak tracking (explicitly excluded from prototype but may be requested for V1)
- Path restart — letting a user begin a completed path again from Day 1
- Progress history across multiple completed paths
- Admin tooling to publish, unpublish, or edit live paths
