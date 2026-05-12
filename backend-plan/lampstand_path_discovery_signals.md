# Path Discovery Signals
**Lampstand Backend Development Plan — Document 2 of 5**
**System:** Path Discovery Signals (PDS)
**Version:** 1.0 — Prototype
**Status:** Ready for implementation

---

## 1. Strategic Intent

This system turns the Paths Discovery screen (S-06) into a passive demand research tool.

Lampstand launches with one live path — *Trust in Uncertainty*. The other 30 paths are shown as Coming Soon cards. When a user taps a Coming Soon card, that tap is a genuine signal about which human struggle they are carrying right now. They are not filling in a survey. They are simply responding to content that speaks to them.

The data this system collects will directly answer the question: **Which paths should we write next?**

It will also tell us which struggle themes (categories) matter most to our users and whether a user's behaviour on the Paths screen matches or contradicts the spiritual season they identified during onboarding.

This system is discovery infrastructure. It must be invisible to the user — zero friction, zero interruption to their experience — while being accurate and complete on the backend.

---

## 2. User Outcome

**What the user sees:**
- All 31 paths on one screen. One is clearly live. Thirty say "Coming Soon."
- Tapping a Coming Soon card shows a brief inline confirmation: *"We've noted your interest. You'll be notified when this path is ready."*
- An optional email field appears: *"Notify me when this launches."* It is pre-filled if the user is logged in. There is a clearly visible Skip option.
- The interest counter on the card increments immediately so the tap feels real and acknowledged.
- The user never leaves the screen. No navigation, no modal, no interruption.

**What the backend does:**
- Records the tap permanently
- Captures the optional email opt-in
- Increments a counter that the frontend can read back

---

## 3. Scope

### Included in Scope

- Storing a tap event every time a user taps a Coming Soon path card
- Storing an email notification request if the user opts in
- Returning an interest count for each path so the frontend can display it
- Associating each tap with the user's onboarding spiritual season (from S-04) for cross-reference analysis
- Handling multiple taps from one user on different Coming Soon cards in the same session
- Preventing a user from creating duplicate tap records for the same path (one tap per user per path is enough for signal purposes)

### Explicitly Out of Scope

- Sending the notification email when a path goes live — that is a future operational task
- Managing the content of the 30 Coming Soon paths — that is a content team concern
- Any search, filter, or sort functionality on the Paths screen
- Personalised path recommendations beyond the single "Recommended for You" card based on onboarding season
- Any ranking or sorting of paths based on tap data (read-only analytics concern for now)

---

## 4. Core Entities

### Entity: pathInterestTap

**Purpose:**
Records that a specific user tapped a specific Coming Soon path card. One record per user per path. A second tap from the same user on the same path is ignored — the record already exists.

**Fields:**
- `tapId` — unique ID
- `userId` — the user who tapped
- `pathId` — the Coming Soon path that was tapped
- `spiritualSeason` — the season the user selected during onboarding (copied from their user record at tap time, for analytics convenience)
- `emailOptIn` — boolean. `true` if the user submitted an email notification request for this path
- `notificationEmail` — the email address provided, if `emailOptIn` is true. May differ from login email.
- `tappedAt` — timestamp

**Relationships:**
- belongs to one `user`
- belongs to one `path`

---

### Entity: pathInterestCount

**Purpose:**
A simple counter per path. Stores the total number of unique users who have tapped this path. Kept as a separate record so the frontend can read one number per card without scanning all tap records.

**Fields:**
- `pathId` — unique, one record per path
- `totalTaps` — integer. Incremented by 1 each time a new `pathInterestTap` record is created.

**Note:**
This is a derived value maintained in sync with `pathInterestTap`. It is not the source of truth — it is a pre-computed read convenience. If it ever diverges from the actual count of `pathInterestTap` records, the tap records win.

---

## 5. Business Rules

1. A tap is only recorded once per user per path. If a user taps the same Coming Soon card more than once, the backend accepts the first tap and silently ignores subsequent ones. No error is returned to the user.
2. The `pathInterestCount` for a path increments by 1 only when a new `pathInterestTap` record is created — not on duplicate taps.
3. An email notification opt-in can only be submitted for a path the user has already tapped. The opt-in is stored on the existing `pathInterestTap` record by updating `emailOptIn` to `true` and writing the `notificationEmail` field.
4. A user may update their notification email by submitting again. The `notificationEmail` field is overwritten with the new value. `emailOptIn` stays `true`.
5. The `spiritualSeason` field is copied from the user's onboarding record at the time the tap is created. It is stored directly on the `pathInterestTap` record so that analytics queries do not need to join to the user table.
6. A tap can only be recorded for a path with `isLive: false`. You cannot record a tap for a live path — that is a path start, handled by the Formation Progression Engine.
7. Interest counts are public data — any user (logged in or not) may read them. Writing taps requires authentication.

### Validation Rules

1. `recordTap` must check for an existing `pathInterestTap` record for that `userId + pathId` before writing. If one exists, return the existing record silently — do not create a duplicate.
2. `recordTap` must reject if the path has `isLive: true`.
3. `submitNotificationEmail` must reject if no `pathInterestTap` record exists for that `userId + pathId` — a user cannot opt into notifications for a path they have not tapped.
4. `notificationEmail` must pass basic email format validation before being stored.

---

## 6. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Creating and deduplicating `pathInterestTap` records
- Incrementing `pathInterestCount` atomically when a new tap record is created
- Storing email opt-in data on the tap record
- Returning interest counts for all paths so the Paths Discovery screen can render them
- Copying `spiritualSeason` from the user's profile onto the tap record at write time
- Enforcing that taps only apply to Coming Soon paths

### Frontend is responsible for:
- Incrementing the counter display immediately on tap (optimistic UI — do not wait for the backend to confirm before showing the count change)
- Showing the inline confirmation message after a tap
- Showing the optional email capture field after the confirmation
- Pre-filling the email field with the user's login email if they are logged in
- Making the Skip option clearly visible — not buried
- Not navigating away from S-06 at any point during the tap interaction

**Note on optimistic UI:**
The interest counter is the one place in the prototype where optimistic UI is appropriate. The user needs immediate visual feedback that their tap was registered. If the backend write fails, the counter will correct itself on the next page load. This is acceptable — the tap failing silently has no harm to the user experience.

---

## 7. Convex Architecture

### Tables

| Table | Purpose |
|---|---|
| `pathInterestTaps` | One record per user per path they have tapped. The event log. |
| `pathInterestCounts` | One record per path. Pre-computed tap totals for fast reads. |

Both new tables. Existing `paths` table from the FPE is read here but not modified.

### Queries

| Query | What it returns |
|---|---|
| `getPathsDiscoveryScreen(userId)` | Returns all 31 paths with their titles, categories, `isLive` status, interest count, and — for each Coming Soon path — whether this specific user has already tapped it. Used to render S-06. |
| `getPathInterestCount(pathId)` | Returns the `totalTaps` count for a single path. Used to update a single card counter without reloading the whole screen. |
| `getUserTappedPaths(userId)` | Returns all `pathInterestTap` records for a user. Used to know which cards to show as already-tapped. |

### Mutations

| Mutation | What it does |
|---|---|
| `recordTap(userId, pathId)` | Creates a new `pathInterestTap` record if one does not already exist. Increments `pathInterestCount.totalTaps` for that path by 1. Returns the tap record. |
| `submitNotificationEmail(userId, pathId, email)` | Updates the existing `pathInterestTap` record to set `emailOptIn: true` and write the `notificationEmail` value. Returns the updated record. |

### Indexes Needed

- `pathInterestTaps` by `userId` — to retrieve all paths a user has tapped
- `pathInterestTaps` by `userId + pathId` — to check for duplicates before writing
- `pathInterestTaps` by `pathId` — to count taps per path (for analytics queries only — the `pathInterestCounts` table handles real-time reads)
- `pathInterestTaps` by `spiritualSeason` — for analytics cross-reference queries
- `pathInterestCounts` by `pathId` — to retrieve the count for a specific path quickly

---

## 8. Function Contracts

### Mutation: `recordTap`

**Purpose:**
Records that a user tapped a Coming Soon path card. Increments the path's interest counter. Deduplicates silently.

**Inputs:**
- `userId` — string
- `pathId` — string

**Returns:**
- `tapId` — ID of the tap record (existing or newly created)
- `isNew` — boolean. `true` if this was a new tap, `false` if the record already existed
- `totalTaps` — updated count for this path

**Errors:**
- `PATH_IS_LIVE` — the path has `isLive: true`. Cannot record a tap for a live path.
- `USER_NOT_AUTHENTICATED` — no authenticated user session

---

### Mutation: `submitNotificationEmail`

**Purpose:**
Stores the user's email address against a path they have already tapped, so they can be notified when the path launches.

**Inputs:**
- `userId` — string
- `pathId` — string
- `email` — string

**Returns:**
- `tapId` — ID of the updated tap record
- `emailOptIn` — always `true` on success

**Errors:**
- `TAP_NOT_FOUND` — no `pathInterestTap` record exists for this `userId + pathId` combination
- `INVALID_EMAIL` — the email string does not pass basic format validation
- `USER_NOT_AUTHENTICATED`

---

### Query: `getPathsDiscoveryScreen`

**Purpose:**
Returns everything the Paths Discovery screen needs to render in a single call. Avoids multiple round-trips for a screen that must load quickly.

**Inputs:**
- `userId` — string (optional — if not provided, `userHasTapped` will be `false` for all paths)

**Returns:**
An array of path objects, ordered by: live path first, then Coming Soon by category in the defined order. Each object contains:

```
{
  pathId: string,
  title: string,
  description: string,
  category: string,
  isLive: boolean,
  totalTaps: number,
  userHasTapped: boolean   // true if this userId has a tap record for this path
}
```

**Note on ordering:**
The live path (Trust in Uncertainty) is always returned first. Coming Soon paths follow in the category order defined in the product spec: Fear & Anxiety → Loss & Grief → Identity & Worth → Faith & Doubt → Pressure & Endurance → Relationships & Community.

---

## 9. Analytics Events

### Event: `path_tapped`

**Triggered when:** `recordTap` mutation creates a new `pathInterestTap` record (i.e. `isNew: true`).
Duplicate taps do not fire this event.

**Payload:**
- `userId`
- `pathId`
- `pathTitle`
- `category`
- `spiritualSeason` — the onboarding season this user selected
- `tappedAt`

---

### Event: `notification_email_submitted`

**Triggered when:** `submitNotificationEmail` mutation completes successfully.

**Payload:**
- `userId`
- `pathId`
- `pathTitle`
- `category`
- `submittedAt`

Note: the actual email address is NOT included in the analytics event payload. It lives only in the `pathInterestTap` record. Analytics should track conversion counts, not personal data.

---

### Analytics Queries This System Must Support

The following questions must be answerable directly from the data this system stores. These are the prototype's research outcomes for path demand.

| Question | How to Answer It |
|---|---|
| Which paths have the most total taps? | Count `pathInterestTap` records grouped by `pathId`, ordered descending |
| Which categories resonate most? | Count `pathInterestTap` records grouped by `category` |
| Which paths have the highest email opt-in rate? | Count records where `emailOptIn: true` divided by total taps per path |
| Does onboarding season predict tap behaviour? | Group `pathInterestTap` records by `spiritualSeason` and count taps per `pathId` |
| How many users tapped 3 or more paths? (intent depth) | Count `pathInterestTap` records grouped by `userId`, filter where count >= 3 |
| Which paths did high-formation users (Path Debrief Q1 positive) tap? | Join `pathInterestTap` with Path Debrief responses by `userId` |

The last question requires data from the Session Feedback system, but the PDS must store `userId` on every tap record so that join is possible.

---

## 10. Edge Cases and Failure Handling

### Edge Cases

- **User taps multiple Coming Soon cards in one visit:** Each tap is a separate `recordTap` call. All are recorded independently. This is expected and desired.
- **User taps a card, skips the email prompt, then returns later and taps again:** The second tap is deduplicated. The backend returns the existing record with `isNew: false`. The frontend should detect this and re-show the email prompt if the user has not yet opted in.
- **User is not logged in:** In the prototype, all interactions require authentication. The frontend should route an unauthenticated user to sign-in before any tap is recorded. Interest counts are still readable without authentication.
- **User provides a different email from their login email:** This is valid. The `notificationEmail` field stores whatever they provide, regardless of their account email.
- **Path goes from `isLive: false` to `isLive: true`:** This transition is an admin action. The `pathInterestTap` records for that path remain and are used to send notifications (future feature). The path card on S-06 switches from Coming Soon to the live card style.

### Failure Handling

- If `recordTap` fails on the backend, the optimistic counter increment on the frontend should revert on the next data refresh. The tap is not lost — the user can tap again and the mutation will succeed.
- If `submitNotificationEmail` fails, the frontend should show a simple retry prompt. The email field should retain its value so the user does not have to retype.
- If `getPathsDiscoveryScreen` fails, the screen should show a "Couldn't load paths. Pull down to try again." message. The screen should not render with missing or stale data.

---

## 11. Security Rules

- `recordTap` and `submitNotificationEmail` require an authenticated user session. No anonymous writes.
- A user may only write `pathInterestTap` records under their own `userId`. The backend must verify the requesting user matches the `userId` in the mutation input.
- `notificationEmail` values are personal data. They must not be returned in any public query or analytics event payload.
- Interest counts (`pathInterestCounts`) are public and readable by any user, authenticated or not.
- The `pathInterestTap` table (full records) is readable only by admin roles — not by users.

---

## 12. Performance Notes

- `getPathsDiscoveryScreen` loads 31 path cards in one call. It must return in under 400ms. Use the pre-computed `pathInterestCounts` table for counts — do not aggregate `pathInterestTap` records on every page load.
- The `pathInterestCount` increment inside `recordTap` must be atomic. Use Convex's built-in mutation atomicity — read the current count and write the incremented value in the same mutation transaction.
- The `userHasTapped` field on each path object can be resolved by loading the user's `pathInterestTap` records once at query time and matching against path IDs in memory — avoid 31 separate database lookups.

---

## 13. AI Agent Guidance

Prioritize:
- Atomic writes — `recordTap` must increment the counter and create the tap record in the same mutation. If either step fails, both must roll back.
- Clean deduplication — check for an existing tap record at the top of `recordTap` before any write. Return the existing record if found.
- Separation of read and write concerns — `pathInterestCounts` is a write-optimised convenience table. Analytics queries should always read from the raw `pathInterestTaps` table for accuracy.
- Storing `spiritualSeason` at write time on the tap record — do not try to join to the user table at query time. Onboarding season is a snapshot, not a live value.

Avoid:
- Counting tap records in real time for the interest counter — this will not scale and will slow the page load
- Exposing `notificationEmail` in any query accessible to non-admin users
- Triggering any notification send from this system — that is a future operational concern, not a prototype concern
- Over-engineering the deduplication — a simple existence check before writing is enough

---

## 14. Acceptance Criteria

- [ ] Tapping a Coming Soon path card creates a `pathInterestTap` record with `userId`, `pathId`, `spiritualSeason`, and `tappedAt`
- [ ] The `pathInterestCount.totalTaps` for the tapped path increments by 1 on a new tap
- [ ] Tapping the same Coming Soon card a second time does not create a duplicate `pathInterestTap` record
- [ ] The counter does not increment on a duplicate tap
- [ ] Submitting a notification email updates `emailOptIn: true` and stores `notificationEmail` on the existing tap record
- [ ] Submitting a notification email for a path that has not been tapped returns `TAP_NOT_FOUND`
- [ ] `getPathsDiscoveryScreen` returns all 31 paths, ordered correctly (live first, then by category)
- [ ] `getPathsDiscoveryScreen` correctly returns `userHasTapped: true` for paths the user has already tapped
- [ ] Interest counts are visible without authentication
- [ ] `recordTap` rejects with `PATH_IS_LIVE` when called for the live path
- [ ] Analytics events `path_tapped` and `notification_email_submitted` fire correctly and do not include `notificationEmail` in the payload
- [ ] Cross-reference between `spiritualSeason` and tap behaviour is queryable from the `pathInterestTaps` table

---

## 15. Future Expansion (Not MVP)

- Sending notification emails when a Coming Soon path goes live
- A/B testing path titles or one-line descriptions to measure tap rate differences
- Personalised path recommendations beyond the single onboarding-based card
- Sorting or filtering paths by category on S-06
- Admin dashboard showing real-time tap counts and category rankings
- Allowing users to "save" paths they are interested in — separate from the interest tap
