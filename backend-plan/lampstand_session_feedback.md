# Session Feedback
**Lampstand Backend Development Plan — Document 3 of 5**
**System:** Session Feedback (SF)
**Version:** 1.0 — Prototype
**Status:** Ready for implementation

---

## 1. Strategic Intent

This system captures two different types of formation feedback at two different moments in the user journey.

**Moment 1 — Session Pulse (S-14):** A lightweight signal collected after every single session. It asks one required question and one optional question. It takes under 30 seconds. Its purpose is to tell us which specific sessions land with users and which ones miss, so content quality can be improved with real data.

**Moment 2 — Path Debrief (S-15):** A deeper reflection collected only after Day 7 is complete. It asks four questions and takes under 2 minutes. Its purpose is to answer the most important question in the entire prototype: *Is Lampstand actually forming people?*

These two feedback moments work together. Session Pulse data reveals what works at the session level. Path Debrief reveals what worked at the journey level. Together they give the product team a complete picture of formation effectiveness.

The core design rule for this system is: **feedback must never feel like a survey.** The tone is the product caring about the user's formation — not collecting data. The backend must store responses faithfully and connect them to the right user, path, and session so they can be analysed with full context.

---

## 2. User Outcome

**Session Pulse:**
After completing any session, the user sees a calm, single-question screen. They tap one of three options to describe how the session landed. They can optionally write a short reflection. They tap Back to Home (or Continue to Path Debrief if it was Day 7). The whole interaction takes under 30 seconds. Nothing they see looks like an app review or a star rating.

**Path Debrief:**
After completing Day 7, the user moves from the Session Pulse to the Path Debrief screen. They answer three single-tap questions and optionally write a free-form reflection. They tap Submit (or Skip). Either action takes them to the Donation screen. The debrief feels like a conversation, not a form.

---

## 3. Scope

### Included in Scope

- Storing Session Pulse responses (Q1 required, Q2 optional) for every session completion
- Storing Path Debrief responses (Q1–Q3 required, Q4 optional) after Day 7 only
- Linking every feedback record to the correct user, path, session, and day number
- Routing logic: Session Pulse after every session; Path Debrief only after Day 7
- Storing the user's `spiritualSeason` (from onboarding) on every feedback record for cross-reference analysis
- Storing the `completedAt` timestamp on every feedback record for time-based analysis

### Explicitly Out of Scope

- The Donation screen — that is handled by the Donations system
- Formation question responses written by the user on S-12 — those are session content interactions, not feedback
- Any mechanism that shows the user their past responses
- Any automated response to feedback (e.g. push notification, follow-up message)
- Aggregated reporting dashboards — this system stores the data; reporting is a separate concern

---

## 4. Core Entities

### Entity: sessionPulse

**Purpose:**
Stores the user's formation signal for a specific session. Written once after each session is completed. Never updated.

**Fields:**
- `pulseId` — unique ID
- `userId`
- `pathId`
- `sessionId`
- `dayNumber` — 1 through 7. Stored directly for analytics convenience.
- `q1Response` — one of: `"didnt_connect"`, `"it_was_helpful"`, `"landed_deeply"`. Required. Never null.
- `q2Text` — open text. Optional. May be null or empty string.
- `spiritualSeason` — copied from the user's onboarding record at write time
- `submittedAt` — timestamp

**Relationships:**
- belongs to one `user`
- belongs to one `userSessionCompletion` (via `sessionId` + `userId`)

---

### Entity: pathDebrief

**Purpose:**
Stores the user's full formation reflection after completing all 7 days of a path. Written once per user per path. Never updated.

**Fields:**
- `debriefId` — unique ID
- `userId`
- `pathId`
- `q1Response` — formation outcome. One of: `"more_grounded"`, `"clearer_understanding"`, `"not_sure"`, `"didnt_feel_much"`. Required.
- `q2Response` — comparison. One of: `"much_deeper"`, `"similar_to_others"`, `"not_what_expected"`, `"first_time_engaging"`. Required.
- `q3Response` — next path intent. One of: `"start_another"`, `"need_a_break"`, `"not_sure"`. Required.
- `q4Text` — open reflection. Optional. May be null or empty string.
- `spiritualSeason` — copied from the user's onboarding record at write time
- `submittedAt` — timestamp
- `wasSkipped` — boolean. `true` if the user tapped "Skip for now" rather than "Share My Thoughts". When `true`, Q1–Q3 responses will still be present (they are required before the submit CTA activates), but Q4 will be null.

**Note on `wasSkipped`:**
The skip option on S-15 bypasses Q4 only — it does not bypass Q1–Q3. The submit CTA only activates after Q1–Q3 are answered. So every `pathDebrief` record will always have Q1–Q3 values, regardless of whether the user tapped Submit or Skip.

**Relationships:**
- belongs to one `user`
- belongs to one `userPath` (via `userId` + `pathId`)

---

## 5. State Machine

### Session Pulse Flow

```
Session completed (S-13)
        ↓
Session Pulse screen shown (S-14)
        ↓
User taps Q1 option [required]
        ↓
Back to Home CTA becomes active
        ↓ (optional)
User types Q2 open text
        ↓
User taps Back to Home (Days 1–6) → S-05
      OR
User taps Continue (Day 7 only) → S-15 Path Debrief
```

The backend records the Session Pulse at the moment the user taps Back to Home or Continue — not when they tap the Q1 option. This ensures the record is only written once the user confirms they are done with the screen.

### Path Debrief Flow

```
Day 7 Session Pulse completed
        ↓
Path Debrief screen shown (S-15)
        ↓
User taps Q1, Q2, Q3 options [all required in sequence]
        ↓
Submit CTA becomes active
        ↓
User taps "Share My Thoughts" → pathDebrief written with wasSkipped: false → S-16
      OR
User taps "Skip for now" → pathDebrief written with wasSkipped: true, Q4: null → S-16
```

---

## 6. Business Rules

1. A `sessionPulse` record is written once per session per user. If a record already exists for that `userId + sessionId`, the mutation is ignored silently.
2. A `pathDebrief` record is written once per path per user. If a record already exists for that `userId + pathId`, the mutation is ignored silently.
3. `sessionPulse.q1Response` is always required. A pulse record must never be written without a Q1 value.
4. `pathDebrief` Q1, Q2, and Q3 are always required. A debrief record must never be written without all three values.
5. Q2 on Session Pulse (open text) and Q4 on Path Debrief (open reflection) are always optional. They may be null.
6. The Path Debrief trigger is controlled by the FPE. The Session Feedback system only stores what is submitted — it does not decide when the screen appears. The frontend routes to S-15 when the FPE confirms `pathComplete: true` on the `completeSession` mutation response.
7. `spiritualSeason` is copied from the user record at write time, not looked up at query time.
8. Neither `sessionPulse` nor `pathDebrief` records are ever shown back to the user. They are internal product data only.
9. Open text fields (Q2 on Session Pulse, Q4 on Path Debrief) have no character minimum and no character maximum. Do not truncate them.

### Validation Rules

1. `submitSessionPulse` must reject if `q1Response` is not one of the three valid enum values.
2. `submitSessionPulse` must reject if no `userSessionCompletion` record exists for this `userId + sessionId` — a user cannot submit a pulse for a session they have not completed.
3. `submitPathDebrief` must reject if any of Q1, Q2, or Q3 are missing or not valid enum values.
4. `submitPathDebrief` must reject if the user's `userPath` for this `pathId` does not have `status: complete` — a user cannot submit a debrief for a path they have not finished.
5. Both mutations must check for existing records and return silently on duplicates — no error, no second write.

---

## 7. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Writing `sessionPulse` and `pathDebrief` records
- Validating all required fields before writing
- Deduplicating records (one per user per session / one per user per path)
- Copying `spiritualSeason` from the user profile at write time
- Enforcing that a debrief can only be written for a completed path
- Enforcing that a pulse can only be written for a completed session

### Frontend is responsible for:
- Showing S-14 immediately after S-13 for every session
- Routing the user to S-15 after Session Pulse only when the FPE returned `pathComplete: true`
- Routing the user to S-05 after Session Pulse for all other sessions (Days 1–6)
- Keeping the Back to Home CTA inactive on S-14 until Q1 is tapped
- Keeping the Submit CTA inactive on S-15 until Q1, Q2, and Q3 are all answered
- Making the Skip option on S-15 as visually accessible as the Submit CTA
- Not routing to S-16 until either Submit or Skip is tapped on S-15
- Calling `submitSessionPulse` on Back to Home or Continue tap — not on Q1 tap
- Calling `submitPathDebrief` on Submit or Skip tap

---

## 8. Convex Architecture

### Tables

| Table | Purpose |
|---|---|
| `sessionPulses` | One record per user per session. Formation signal after each session. |
| `pathDebriefs` | One record per user per completed path. Deep formation reflection after Day 7. |

### Mutations

| Mutation | What it does |
|---|---|
| `submitSessionPulse(userId, sessionId, q1Response, q2Text?)` | Writes a `sessionPulse` record. Deduplicates silently. Returns `pulseId`. |
| `submitPathDebrief(userId, pathId, q1Response, q2Response, q3Response, q4Text?, wasSkipped)` | Writes a `pathDebrief` record. Deduplicates silently. Returns `debriefId`. |

### Queries

No user-facing queries are needed. Users never see their own feedback data.

Admin-only queries (for reporting) are noted in the Analytics section below but are not part of the initial build scope.

### Indexes Needed

- `sessionPulses` by `userId` — to retrieve all pulses for a user
- `sessionPulses` by `userId + sessionId` — to check for duplicates
- `sessionPulses` by `pathId + dayNumber` — to analyse which sessions land best across users
- `sessionPulses` by `q1Response` — to count formation signal outcomes
- `sessionPulses` by `spiritualSeason` — for cross-reference analysis
- `pathDebriefs` by `userId + pathId` — to check for duplicates
- `pathDebriefs` by `q1Response` — the most important query: how many users felt formed?
- `pathDebriefs` by `q3Response` — retention intent signal

---

## 9. Function Contracts

### Mutation: `submitSessionPulse`

**Purpose:**
Stores the user's formation signal immediately after completing a session.

**Inputs:**
- `userId` — string
- `sessionId` — string
- `q1Response` — one of: `"didnt_connect"` | `"it_was_helpful"` | `"landed_deeply"`
- `q2Text` — string or null (optional)

**Returns:**
- `pulseId` — ID of the newly created (or existing) sessionPulse record
- `isNew` — boolean. `true` if a new record was written.

**Errors:**
- `INVALID_Q1_RESPONSE` — q1Response is not one of the three valid values
- `SESSION_NOT_COMPLETED` — no `userSessionCompletion` record exists for this `userId + sessionId`
- `USER_NOT_AUTHENTICATED`

---

### Mutation: `submitPathDebrief`

**Purpose:**
Stores the user's full formation reflection after completing all 7 days of a path.

**Inputs:**
- `userId` — string
- `pathId` — string
- `q1Response` — one of: `"more_grounded"` | `"clearer_understanding"` | `"not_sure"` | `"didnt_feel_much"`
- `q2Response` — one of: `"much_deeper"` | `"similar_to_others"` | `"not_what_expected"` | `"first_time_engaging"`
- `q3Response` — one of: `"start_another"` | `"need_a_break"` | `"not_sure"`
- `q4Text` — string or null (optional)
- `wasSkipped` — boolean

**Returns:**
- `debriefId` — ID of the newly created (or existing) pathDebrief record
- `isNew` — boolean

**Errors:**
- `INVALID_Q1_RESPONSE`, `INVALID_Q2_RESPONSE`, `INVALID_Q3_RESPONSE` — any required field has an invalid value
- `PATH_NOT_COMPLETE` — the user's `userPath` for this `pathId` does not have `status: complete`
- `USER_NOT_AUTHENTICATED`

---

## 10. Analytics Events

### Event: `session_pulse_submitted`

**Triggered when:** `submitSessionPulse` completes successfully and `isNew: true`.

**Payload:**
- `userId`
- `pathId`
- `sessionId`
- `dayNumber`
- `q1Response`
- `hasQ2Text` — boolean (whether open text was provided — not the text itself)
- `spiritualSeason`
- `submittedAt`

---

### Event: `path_debrief_submitted`

**Triggered when:** `submitPathDebrief` completes successfully and `isNew: true`.

**Payload:**
- `userId`
- `pathId`
- `q1Response`
- `q2Response`
- `q3Response`
- `hasQ4Text` — boolean
- `wasSkipped` — boolean
- `spiritualSeason`
- `submittedAt`

**Note:** Open text content (Q2 on Session Pulse, Q4 on Path Debrief) is never included in analytics event payloads. It lives only in the database. Qualitative analysis of open text is done directly from the database by the founder — not through the analytics event stream.

---

### Analytics Queries This System Must Support

The following questions are the core prototype outcomes for the Session Feedback system. They must be answerable from the data stored here.

| Question | How to Answer It |
|---|---|
| Is the product forming people? | Count `pathDebrief.q1Response` grouped by value. The split across the four options is the answer. |
| Which sessions land and which don't? | Count `sessionPulse.q1Response` grouped by `dayNumber`. Compare "landed_deeply" rates across Days 1–7. |
| Does formation improve across the 7-day arc? | Plot "landed_deeply" rate by `dayNumber` over all users. Trend up = improving arc. |
| Do users who scored formation positively intend to return? | Cross-tab `pathDebrief.q1Response` with `pathDebrief.q3Response`. |
| How does Lampstand compare to existing tools? | Count `pathDebrief.q2Response` grouped by value. |
| Does onboarding season predict formation outcome? | Group `pathDebrief.q1Response` by `spiritualSeason`. |
| Which sessions consistently underperform? | Filter `sessionPulse` where `q1Response = "didnt_connect"`, group by `dayNumber`. |
| Do users who feel formed (Q1 positive) also donate more? | Join `pathDebrief` with donation records by `userId`. Cross-tab Q1 response with donation amount. |

The last question requires data from the Donations system, but the `userId` on every `pathDebrief` record makes the join straightforward.

---

### Drop-off Awareness

This system also supports drop-off analysis when read alongside the FPE's `userSessionCompletion` data.

The following question is answerable by joining both systems:

**Which day do users most commonly stop completing sessions?**

- Query: Find all users who have a `userPath` record with `status: active` but have not completed a session in more than 7 days.
- Break down by `currentDay` to see where in the 7-day arc users drop out.
- This is not a query this system runs in real time — it is a periodic reporting query run by the founder or team.

---

## 11. Edge Cases and Failure Handling

### Edge Cases

- **User taps Q1 on Session Pulse then closes the app before tapping Back to Home:** The `submitSessionPulse` mutation has not been called yet. No record is written. When the user reopens the app, they return to the Home screen. The session is already marked complete by the FPE, so they will not see S-14 again. This is acceptable — the formation signal for that session is simply missing. In the prototype with a small user base, this is a low-risk gap.
- **User closes the app during the Path Debrief (S-15):** Same as above — no record is written until Submit or Skip is tapped. The user will land back on the Home screen, and the path is already marked complete. The debrief is not shown again. This is the highest-stakes missing data point in the prototype. If this becomes a pattern, the founding team may choose to prompt the debrief again on next app open — but that is a future concern, not a prototype requirement.
- **User submits the Path Debrief twice (e.g. double-tap on Submit):** The duplicate check at the top of `submitPathDebrief` catches this. The second call returns the existing record silently with `isNew: false`.
- **User submits Session Pulse for a day they did not complete:** The `SESSION_NOT_COMPLETED` validation catches this. This should not happen under normal use — the frontend only shows S-14 after a successful `completeSession` call — but the backend enforces it regardless.

### Failure Handling

- If `submitSessionPulse` fails, the frontend should not block the user from proceeding to Home. Log the error silently and allow navigation. A failed pulse record is a data gap, not a user experience failure.
- If `submitPathDebrief` fails, the frontend should show a simple retry option before routing to S-16. The debrief is the most important feedback in the prototype and is worth one retry attempt. After a second failure, allow navigation to S-16 and log the error.
- All mutations return typed errors so the frontend can handle them specifically.

---

## 12. Security Rules

- `submitSessionPulse` and `submitPathDebrief` require an authenticated user session.
- A user may only write feedback records under their own `userId`. The backend must verify the requesting user matches the `userId` in the mutation.
- `sessionPulse` and `pathDebrief` records are readable only by admin roles. Users cannot read their own historical responses.
- Open text fields (Q2, Q4) contain personal and potentially sensitive reflection content. They must never be exposed in any public query or analytics event payload.

---

## 13. Performance Notes

- Both mutations are write-only from the user's perspective. They do not need to return large payloads. Keep responses minimal.
- `submitSessionPulse` is called on every single session completion across all 7 days. It will be the highest-frequency write in this system. Keep the mutation lean — no unnecessary joins or reads beyond the duplicate check.
- `spiritualSeason` is written directly onto each feedback record at creation time. Do not query the user table during analytics reads — it is already on the record.
- Completion timing analysis (e.g. how many days between sessions) must be done by reading `userSessionCompletion.completedAt` timestamps from the FPE — not derived from feedback submission timestamps, which depend on user behaviour after the session ends.

---

## 14. AI Agent Guidance

Prioritize:
- Strict enum validation on all Q1–Q3 fields — use a defined set of string constants and reject anything outside them
- Silent deduplication — check for existing records before writing; return the existing record without an error
- Immutability — once written, feedback records are never updated or deleted
- Separation of concerns — this system stores feedback; it does not decide when feedback screens appear (that is the frontend's job, guided by the FPE's `pathComplete` flag)
- Copying `spiritualSeason` at write time — a snapshot, not a live reference

Avoid:
- Writing partial feedback records — if required fields are missing, reject the entire write
- Including open text content in analytics payloads
- Any logic that re-routes the user based on their feedback response — routing is purely the frontend's concern
- Storing formation question responses from S-12 in this system — those are session content interactions, not formation feedback

---

## 15. Acceptance Criteria

- [ ] After completing any session, `submitSessionPulse` creates a record with `q1Response`, `dayNumber`, `pathId`, `sessionId`, `userId`, `spiritualSeason`, and `submittedAt`
- [ ] `submitSessionPulse` rejects if `q1Response` is missing or invalid
- [ ] `submitSessionPulse` rejects if no `userSessionCompletion` record exists for this `userId + sessionId`
- [ ] Submitting a Session Pulse for the same session twice creates only one record
- [ ] After completing Day 7, `submitPathDebrief` creates a record with all required fields plus `wasSkipped` and `submittedAt`
- [ ] `submitPathDebrief` rejects if any of Q1, Q2, or Q3 are missing or invalid
- [ ] `submitPathDebrief` rejects if the user's `userPath.status` is not `complete`
- [ ] Submitting a Path Debrief twice creates only one record
- [ ] Skipping the Path Debrief (wasSkipped: true) still writes a record with Q1–Q3 values and `q4Text: null`
- [ ] `spiritualSeason` is correctly copied onto both `sessionPulse` and `pathDebrief` records at write time
- [ ] Open text fields accept any length of input without truncation
- [ ] Analytics events fire correctly and do not include open text content in their payloads
- [ ] All analytics queries listed in section 10 are answerable from the stored data

---

## 16. Future Expansion (Not MVP)

- Showing users a summary of their own formation journey (past debrief responses, session pulse arc) as a personal "formation history" screen
- Triggering a follow-up prompt if a Path Debrief was missed (app was closed before completion)
- Sentiment analysis on open text responses (Q2 and Q4) to automate qualitative tagging
- Comparing formation outcomes across different spiritual seasons to guide path recommendations
- Using Path Debrief Q3 (next intent) to proactively surface a recommended next path on the Home screen
