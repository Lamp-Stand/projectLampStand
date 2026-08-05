# Admin Dashboard Implementation Plan

## Overview

Build a desktop-first admin dashboard at `/admin` on the same Next.js deployment that gives the Lampstand team at-a-glance visibility into app usage and user metrics — replacing the current workflow of manually inspecting Convex dashboard tables.

The dashboard is designed to **evolve**: v1 ships overview metrics, breakdowns, and a user directory. The architecture supports adding more pages (donations, paths, feedback) without restructuring.

---

## Key Decisions (confirmed)

| Decision | Choice | Rationale |
|---|---|---|
| Authorization | `role` field on `users` table (`"user" \| "admin"`) | Idiomatic, flexible, server-side enforced |
| First admin bootstrap | Via Convex dashboard "Run functions" | Deliberate, no UI surface |
| Layout | Desktop-first, left sidebar | Admin views are data-dense |
| Charting | `recharts` | Interactive, responsive, professional charts |
| V1 scope | Overview metrics + breakdowns + user directory | Covers the team's immediate needs |
| Admin URL entry | "Secret" URL only (option a) | No in-app link; team bookmarks `/admin` |

---

## Phase 1 — Schema change

### File: `convex/schema.ts`

Add an optional `role` field to the `users` table and a `by_role` index:

```ts
// In the users table definition, add:
role: v.optional(v.union(v.literal("user"), v.literal("admin"))),
```

Append `.index("by_role", ["role"])` to the existing `.index(...)` chain on the users table.

### Why optional + index

- **Optional** = no data migration. Existing users have `role === undefined`, treated as non-admin. The app keeps working through the deploy.
- **`by_role` index** = needed for the "any admin exists?" check in `bootstrapFirstAdmin` (Convex guidelines forbid `.filter()` in queries; use `withIndex` instead).

### Impact on existing code

None. The `role` field is additive and optional. No existing mutation or query references `role`, so nothing breaks.

---

## Phase 2 — Admin backend: `convex/admin.ts` (new file)

A single new Convex module containing all admin-facing functions. Every exported query/mutation calls `requireAdmin(ctx)` as its first line.

### 2.1 `requireAdmin(ctx)` helper (not exported)

```ts
async function requireAdmin(ctx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }
  return userId;
}
```

Per Convex auth guidelines: identity is derived server-side via `getAuthUserId(ctx)`, never passed as an argument. The `role !== "admin"` check is the actual security gate — client-side checks elsewhere are only UX.

### 2.2 `bootstrapFirstAdmin` mutation

```ts
export const bootstrapFirstAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Refuse if any admin already exists
    const existingAdmin = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .first();
    if (existingAdmin) {
      throw new Error("An admin already exists. Ask an existing admin to promote you.");
    }

    await ctx.db.patch(userId, { role: "admin" });
    return { success: true, userId };
  },
});
```

- Called **once** from the Convex dashboard after signing in.
- Permanently self-locks once any admin exists.
- Does NOT call `requireAdmin` (that would be a chicken-and-egg problem) — instead does its own inline auth + existence check.

### 2.3 `getOverviewMetrics` query

Returns the top-line numbers for the metric cards. Single query that collects and aggregates:

| Metric | Source |
|---|---|
| `totalUsers` | `users` table, excluding `isAnonymous === true` |
| `completedOnboarding` | `users` where `hasCompletedOnboarding === true` |
| `onboardingCompletionRate` | derived percentage |
| `activeJourneys` | `userPaths` where `status === "active"` |
| `completedJourneys` | `userPaths` where `status === "complete"` |
| `totalSessionCompletions` | count of `userSessionCompletions` documents |
| `waitlistCount` | count of `waitlist` documents |
| `donations` | `{ count, totalUSDMinor, totalNGNMinor, byStatus: Record<string, number> }` from `donations` table — `totalUSDMinor`/`totalNGNMinor` sums `amountMinor` for `status === "completed"` per currency |

Implementation notes:
- Uses `.collect()` + in-memory aggregation. **Fine for prototype volume** (hundreds of rows). Flagged as a scaling concern — see "Future enhancements".
- Phase 1 gate: no metric computation happens until `requireAdmin` passes.

### 2.4 `getPathStats` query

Returns an array, one entry per path:

```ts
{
  pathId, title, category, isLive, totalDays,
  enrolledCount,       // userPaths count for this pathId
  completedCount,      // userPaths with status === "complete"
  activeCount,         // userPaths with status === "active"
  completionRate,      // completedCount / enrolledCount
  interestTapCount,    // from pathInterestCounts (denormalized) or count pathInterestTaps
}
```

Implementation:
- Collect `paths`, `userPaths`, `pathInterestCounts`.
- Group `userPaths` by `pathId` with status counters.
- Join `pathInterestCounts` by `pathId` (fallback to 0 if missing).

### 2.5 `getSessionCompletionsTrend` query

Returns an array of `{ date: "YYYY-MM-DD", count }` for the **last 30 days** (UTC):

```ts
[
  { date: "2026-07-01", count: 4 },
  { date: "2026-07-02", count: 7 },
  ...
]
```

Implementation:
- Uses the `by_completedAt` index to read only completions from the last 30 days.
- Bucket by UTC day, output sorted by date.
- Always returns 30 entries (zeroes for days with no completions) so the chart is continuous.

This keeps the trend query bounded by its time window rather than the lifetime size of the completion table.

### 2.6 `getSpiritualSeasonDistribution` query

Returns `{ season, count }[]`:

```ts
[
  { season: "uncertain_future", count: 23 },
  { season: "pressure_stress", count: 18 },
  { season: "struggling_to_trust", count: 11 },
  { season: "waiting", count: 15 },
  { season: "distant_from_god", count: 9 },
  { season: "none", count: 28 },
  { season: "unspecified", count: 38 }, // users with no spiritualSeason set
]
```

Implementation:
- Collect `users` excluding anonymous.
- Group by `spiritualSeason` (treat `undefined`/missing as `"unspecified"`).
- Output in a stable order matching the VALID_SPIRITUAL_SEASONS array from `convex/users.ts`.

### 2.7 `getFeedbackSignals` query

Returns aggregated counts of all feedback question responses:

```ts
{
  sessionPulsesQ1: {
    didnt_connect: number,
    it_was_helpful: number,
    landed_deeply: number,
  },
  pathDebriefsQ1: {
    more_grounded: number,
    clearer_understanding: number,
    not_sure: number,
    didnt_feel_much: number,
  },
  pathDebriefsQ2: {
    much_deeper: number,
    similar_to_others: number,
    not_what_expected: number,
    first_time_engaging: number,
  },
  pathDebriefsQ3: {
    start_another: number,
    need_a_break: number,
    not_sure: number,
  },
  totalPulses: number,
  totalDebriefs: number,
}
```

Implementation:
- Collect `sessionPulses` and `pathDebriefs`.
- Tally each response field into a fixed-key object (matching the const arrays already defined in `convex/feedback.ts`).

### 2.8 `getUserDirectory` query

A paginated replacement for the existing `getUserDirectoryTable` logic in `convex/users.ts` (lines 179–242), but:
- Gated with `await requireAdmin(ctx)` at the top.
- Accepts Convex's `paginationOptsValidator` and returns a cursor page.
- Returns `{ userId, name, email, phoneNumber, lastSession }` per user.
- Reads only the current user page and looks up each user's latest completion and journey through indexed queries.

The existing public `users.getUserDirectoryTable` was removed because it was an unauthenticated data leak. The unused public `users.getAllVerifiedEmails` query was also removed because it exposed all verified email addresses without authorization.

> Decision: keep `getUserDirectory` in `admin.ts` rather than `users.ts` so all admin functions live in one enforceable module.

---

## Phase 3 — Install dependencies

```bash
pnpm add recharts
```

`recharts` is built on React 19-compatible D3 primitives and supports server components-safe imports for the chart pieces we use (we'll use client components for the charts). Adds ~100kb to the admin route bundle only (code-split by route).

---

## Phase 4 — Middleware & route protection

### File: `middleware.ts`

Add `/admin(.*)` to the `isProtectedRoute` matcher:

```ts
const isProtectedRoute = createRouteMatcher([
  "/onboarding(.*)",
  "/paths(.*)",
  "/my-journey(.*)",
  "/profile(.*)",
  "/admin(.*)",   // ← new
]);
```

This ensures unauthenticated visitors to `/admin` are redirected to `/auth`. After OTP login they're returned to `/admin` (Convex Auth middleware preserves the `next` path).

### Note on the deprecation warning

`middleware.ts` currently triggers the Next.js "middleware is deprecated, use proxy" build warning. That's a separate issue (tracked in the issues doc). We won't address it as part of this work — adding the route matcher works on both conventions.

---

## Phase 5 — Frontend: Admin layout

### File: `app/admin/layout.tsx` (new)

Desktop-first shell with a left sidebar.

```
┌─────────────┬──────────────────────────────────┐
│  Sidebar    │  Main content area               │
│             │                                  │
│  LAMPSTAND  │  (page content)                  │
│             │                                  │
│  ◇ Overview │                                  │
│  ◇ Users    │                                  │
│             │                                  │
│             │                                  │
│             │                                  │
│  ← Back to  │                                  │
│    app      │                                  │
└─────────────┴──────────────────────────────────┘
```

Structure:
- `"use client"` component.
- Queries `api.users.me` via `useQuery`.
- **Admin guard logic:**
  - While `me === undefined` (loading) → render a centered spinner.
  - Once loaded: if `me?.role !== "admin"` → `router.replace("/")` and render null.
  - If admin → render the sidebar + `{children}`.
- Sidebar is a fixed-width flex column (~240px) with nav links using `next/link` + `usePathname` for active state.
- "Back to app" link at the bottom → `/` (the mobile app home).
- Max-width container (~1200px) on the main area so content doesn't stretch absurdly wide on large monitors.

### Sidebar nav items (v1)

| Label | Route |
|---|---|
| Overview | `/admin` |
| Users | `/admin/users` |

(Future stubs — Donations, Paths, Feedback — omitted from v1 per scope decision. Easy to add later.)

### File: `components/admin/AdminSidebar.tsx` (new)

Extracted sidebar component for cleanliness. Props: none (uses `usePathname` internally). Renders the nav. Kept in `components/admin/` to group admin-only UI.

---

## Phase 6 — Frontend: Overview page

### File: `app/admin/page.tsx` (new)

The at-a-glance dashboard. `"use client"`. Uses `useQuery` for each admin query in parallel (Convex batches them).

#### Layout sections (top to bottom)

**1. Page header**
- Title: "Overview"
- Subtitle: current date, "Live data" indicator (small green dot)

**2. Metric cards grid**
Responsive grid: 2 columns on tablet, 3–4 on desktop. Each card:

```
┌──────────────────┐
│  👥              │
│  142             │
│  Total Users     │
└──────────────────┘
```

Cards (v1):
1. Total Users
2. Onboarding Complete (% )
3. Active Journeys
4. Completed Journeys
5. Session Completions
6. Donations (count + revenue summary by currency)
7. Waitlist Signups

### File: `components/admin/MetricCard.tsx` (new)

Reusable stat tile. Props: `{ icon, value, label, sublabel? }`. Clean white card, subtle shadow, accent-colored icon circle. Matches the existing app's palette (`#335E78` accent) but in a more utilitarian admin style.

**3. Charts section**

Grid of chart cards (2 columns on desktop):

| Chart | Type | Data source |
|---|---|---|
| Users by Spiritual Season | Donut (PieChart) | `getSpiritualSeasonDistribution` |
| Session Completions (Last 30 Days) | Bar chart | `getSessionCompletionsTrend` |
| Path Popularity | Horizontal bar | `getPathStats` (enrolledCount) |
| Feedback Signals | Grouped bars or small donuts | `getFeedbackSignals` |

### File: `components/admin/ChartCard.tsx` (new)

Wrapper card with a title + the chart. Props: `{ title, children }`. Provides consistent padding, header styling, and a `ResponsiveContainer` of fixed height (~260px).

### Recharts usage

- `ResponsiveContainer` of fixed height (~260px) wrapping each.
- `PieChart` + `Pie` (innerRadius for donut) + `Cell` with a defined color palette per season.
- `BarChart` + `Bar` for completions trend and path popularity.
- `Tooltip` enabled on all charts for hover detail.
- No `Legend` overflow — use compact inline legends or rely on tooltips to keep the layout clean.

### Color palette for spiritual seasons

To keep a coherent look with the app palette, assign distinct but harmonious colors:
```
uncertain_future  → #5B8BA0
pressure_stress   → #C17B5E
struggling_to_trust → #8B7AA8
waiting           → #D4A86A
distant_from_god  → #6B8E7B
none              → #A8B5C0
unspecified       → #D6D6D6
```

### Loading states

While any `useQuery` returns `undefined`, the relevant section shows a skeleton (pulsing gray placeholder) instead of `null`. Metric cards show `—` for the number. Charts show an empty-state "Loading…".

### Error handling

If any admin query throws `Forbidden` (e.g., session expired mid-view), the layout guard already redirects. Other query errors render a small "Couldn't load this section" inline message rather than crashing the whole page.

---

## Phase 7 — Frontend: Users page (paginated from v1)

### File: `app/admin/users/page.tsx` (new)

User directory table.

- `"use client"`.
- Use Convex's `usePaginatedQuery(api.admin.getUserDirectory, {}, { initialNumItems: 25 })`.
- Header: "Users" + a count of currently loaded records.
- **Search/filter:** filter currently loaded pages client-side by name/email/phone (case-insensitive `includes`). Label this as searching loaded users; global search is a future enhancement.
- **Table columns:** Name | Email | Phone | Last Session
- Desktop table styling: striped rows, sticky header, horizontal scroll on overflow.
- Empty state: "No users match your search."
- Sorting: client-side sort on the currently loaded records by Name (asc/desc toggle).
- Add a "Load more users" control while Convex reports `CanLoadMore`.
- Show a loading state while the first page loads and while another page is loading.
- Keep the current search/sort state while loading more pages.

### Note on scale

Pagination is part of v1 rather than a later optimization. It keeps response size, read work, and exposed personal data bounded as the user base grows. Global search across unloaded users is intentionally deferred until the product needs a dedicated search index and query contract.

---

## Phase 8 — Verification

After implementation:

1. **`pnpm lint`** — must pass with 0 errors (warnings for pre-existing issues are acceptable).
2. **`pnpm build`** — must succeed (Next.js production build, catches type errors and RSC violations from recharts).
3. **Local runtime check:**
   - Sign in locally (dev bypass `0000`).
   - Run `admin.bootstrapFirstAdmin` from the Convex dashboard (`http://127.0.0.1:3210`).
   - Navigate to `http://localhost:3000/admin` → dashboard renders.
   - Sign in as a second non-admin user → visit `/admin` → redirected to `/`.
   - Confirm all metric cards and charts populate with seed/local data.
   - Confirm the Users table renders and search works.
4. **Security spot-check:** attempt to call `api.admin.getOverviewMetrics` from an unauthenticated Convex client → should throw `Not authenticated`; an authenticated non-admin must receive `Forbidden`.
5. **Automated Convex tests:** run `pnpm test` and verify admin authorization, first-admin locking, and paginated directory access.

---

## Production deployment & bootstrap

### Deploy sequence

1. Run `npx convex deploy` (or your prod deploy command) — deploys the schema change + `convex/admin.ts` functions together.
2. Deploy the Next.js frontend (Vercel/host) — new `/admin` route goes live.

Because `role` is optional, existing production users are unaffected. The deploy is zero-downtime.

### Bootstrap the first admin (one time, in production)

1. Open the live app URL (`https://<production-domain>`) in a browser.
2. Sign in via OTP with your real email (Resend sends the code).
3. Run `admin.bootstrapFirstAdmin` against the production deployment using the authenticated function runner or a controlled Convex CLI identity for the signed-in user's database ID.
4. Your user now has `role: "admin"`.
5. Navigate to `https://<production-domain>/admin` → dashboard loads.
6. Bookmark it. Share the bookmark with teammates who need access.

> The bootstrap mutation is now permanently self-locked. Future admin promotions are done by editing the `role` field directly in the Convex dashboard (fine for a small team) or via a `promoteToAdmin` mutation in v2.

### Security in production

- **Real gate is server-side:** every admin query calls `requireAdmin`, which throws `Forbidden` for non-admins. Even if someone bypasses the client redirect or calls the Convex function directly, no data leaks.
- **Middleware:** unauthenticated visitors to `/admin` redirect to `/auth`.
- **No dev bypass in prod:** `AUTH_DEV_BYPASS_CODE` is a local-only env var. Production uses real OTP.
- **URL is not a secret:** `/admin` is technically discoverable, but protection is role-based, not obscurity-based. Safe to share.

---

## Future enhancements (out of v1 scope, documented for evolution)

| Enhancement | When | Approach |
|---|---|---|
| `promoteToAdmin` / `demoteAdmin` mutations | When team grows beyond a couple admins | `requireAdmin`-gated mutation taking `userId` arg |
| Denormalized metric counters | Before high-volume production use | Add a `metrics` table updated in every relevant write path; admin queries read counters instead of lifetime `.collect()` scans |
| Global user-directory search | When the team needs to find users across unloaded pages | Add a dedicated search index and search query |
| Additional pages (Donations, Paths, Feedback) | When team wants drill-downs | New routes under `/admin/*`, reuse `ChartCard`/`MetricCard` |
| Date range filter on charts | When team needs historical views | Add date-range args to trend/feedback queries |
| Export to CSV | When team needs offline analysis | Client-side CSV generation from query results |
| Audit log | When compliance requires | New `adminActions` table recording who did what |

---

## File manifest

| File | Action | Purpose |
|---|---|---|
| `convex/schema.ts` | Edit | Add `role` field + `by_role` index to users table; add activity ordering indexes for paginated user lookups |
| `convex/admin.ts` | **New** | All admin queries/mutations + `requireAdmin` helper |
| `convex/users.ts` | Edit | Remove public `getUserDirectoryTable` (replaced by `admin.getUserDirectory`) |
| `middleware.ts` | Edit | Add `/admin(.*)` to `isProtectedRoute` |
| `app/admin/layout.tsx` | **New** | Desktop shell + admin guard + sidebar |
| `app/admin/page.tsx` | **New** | Overview dashboard (cards + charts) |
| `app/admin/users/page.tsx` | **New** | User directory table |
| `components/admin/AdminSidebar.tsx` | **New** | Sidebar nav component |
| `components/admin/MetricCard.tsx` | **New** | Reusable stat tile |
| `components/admin/ChartCard.tsx` | **New** | Chart wrapper card |
| `package.json` | Edit | Add `recharts`, Convex test dependencies, and `pnpm test` script |
| `vitest.config.mts` | **New** | Edge-runtime configuration for Convex tests |
| `convex/admin.test.ts` | **New** | Admin authorization, bootstrap, and pagination tests |

---

## Implementation order

1. **Schema** (`convex/schema.ts`) — role field + index
2. **Backend** (`convex/admin.ts`) — all queries + helpers
3. **Cleanup** (`convex/users.ts`) — remove leaked public query
4. **Middleware** (`middleware.ts`) — protect `/admin`
5. **Dependencies** — `pnpm add recharts`
6. **Layout** (`app/admin/layout.tsx` + `AdminSidebar.tsx`)
7. **Overview** (`app/admin/page.tsx` + `MetricCard.tsx` + `ChartCard.tsx`)
8. **Users** (`app/admin/users/page.tsx`)
9. **Verify** — lint → build → local runtime check
10. **Bootstrap** — run `bootstrapFirstAdmin` locally, confirm dashboard
   