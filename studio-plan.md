# Lampstand Studio

A writing and review tool for session content, built into this app at `/studio`.
It replaces the Google Doc → Drive → copy-into-`seed.ts` routine. Writers write in
the app, an editor and a theologian review it there, and an admin publishes it
straight into the `sessions` table, which both the web app and the Android app
already read.

## Flow

```
drafting  →  editing  →  theology  →  approved  →  published
 writer       editor     theologian      admin        admin
```

- Writer submits. An editor passes it on. A theologian approves. An admin publishes.
- An editor or theologian can **send back** to `drafting` with a required note.
- An admin can **reopen** an approved or published draft (note required).
- Each stage change saves a snapshot in `studioVersions`.

## Roles

| Role | Can do |
|---|---|
| `writer` | Write and submit their own drafts |
| `editor` | Edit drafts in the `editing` stage, pass on or send back |
| `theologian` | Approve or send back drafts in `theology` |
| admin (`users.role === "admin"`) | Everything, plus assign paths, manage people, publish |

Roles live in `studioMembers` (one row per person), not on `users`, so existing
`role` logic is untouched. Admins need no row.

## Tables (all new, nothing existing changed)

- `studioMembers`: who has which Studio role
- `studioDrafts`: one per path per day; fields mirror `sessions`
- `studioComments`: comments, send-back notes, approvals
- `studioVersions`: snapshots on every stage change

## Field mapping (draft → `sessions`)

| Studio label | Field |
|---|---|
| Session title | `title` |
| Scripture reference / passage | `scriptureReference` / `scriptureVerse` |
| Context | `scriptureContext` |
| Character of God | `insightText` |
| Personal Application | `applicationText` |
| Formation Questions | `reflectionQuestions` |
| Guided Prayer | `guidedPrayer` |

## Publishing rules

- Only `publish` writes to `sessions`. Nothing a writer does is visible to users before then.
- If that day already has content (for example Path 1 today), `publish` refuses
  unless called with `overwrite: true`. The UI asks for a second click first.
- Publishing **never changes `paths.isLive`**. Making a path live stays a separate decision.
- Publish re-runs the content checks on the server and refuses if a required field is missing.

## Content checks

`convex/lib/studioChecks.ts` is pure TypeScript with no Convex or React imports, so the
same rules run in the browser (live) and on the server (before submit, send-on, approve, publish).

- **Errors** (block moving forward): required field empty, fewer than 2 Formation Questions.
- **Warnings** (shown, never block): word ranges (Context 80–120, Character of God 80–120,
  Application 60–90, Prayer 40–60), 2–3 questions ending in "?", translation on the reference,
  exclamation marks, urgency or guilt language, over-promising phrases, double spaces, repeated words.
- The phrase lists are short on purpose and easy to edit at the top of the file.

## Setting it up

1. An existing admin opens `/studio/admin`.
2. Under **People**, add each person by the email they signed up to Lampstand with, and tick their role.
3. Under **Paths**, pick a writer and click Assign. Seven empty drafts are created.
   Reassigning later moves only drafts that have not been submitted.

## Deploying

- The schema change is additive (new tables only). Run `npx convex dev` (or deploy) to push it.
- `convex/_generated/api.d.ts` was edited by hand to register `studio` and `lib/studioChecks`;
  `npx convex dev` will regenerate it.
- `/studio` is added to the protected routes in `middleware.ts`. `AdminSidebar` gets a Studio link.
- `vitest.config.mts` gains an `@` alias so component tests can resolve `@/…` imports.

## Tests

`npx vitest run`: check engine, access rules, assignment and reassignment, the full
writer → editor → theologian → admin flow, overwrite protection, and a render test for the editor.

## Known gaps

- **Grammar and spelling** are limited to simple local checks (double spaces, repeated words).
  A real grammar engine (for example LanguageTool) needs a decision first: the hosted API
  sends draft text to a third party, while self-hosting does not.
- **No import of existing sessions.** Path 1's content still lives in `seed.ts`.
- **Seed vs. content plan:** `seed.ts` has 30 paths (Faith & Doubt 4, Loss & Grief 4, Identity & Worth 5,
  Relationships & Community 6). The Scripture Map plans 31 (5, 5, 6 and 4 respectively). Studio works from
  whatever is in the `paths` table, so the two need reconciling before writers start.
- Not yet exercised in a browser against a live Convex deployment. The production build could not run
  in the environment it was written in (no access to Google Fonts for `next/font`).
