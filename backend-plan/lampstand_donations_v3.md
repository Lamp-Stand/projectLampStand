# Donations
**Lampstand Backend Development Plan — Document 4 of 5**
**System:** Donations (DON)
**Version:** 3.0 — Prototype, Paystack Revision
**Status:** Rewritten for implementation

---

## 1. Strategic Intent

This system exists to answer one product question and one operating question at the same time.

**Product question:**
What are users actually willing to contribute financially after completing a meaningful 7-day formation journey?

**Operating question:**
How can Lampstand receive voluntary support without damaging the trust, calm, and spiritual seriousness built over the previous 7 days?

The donation system is not a checkout flow attached to content. It is a post-formation invitation. That distinction matters. The user is not buying access, unlocking premium content, or paying to continue. The product is free in the prototype. This screen exists to test whether people who have genuinely been helped want to help sustain the mission in return.

The product spec is explicit on this point: the donation ask must feel like an invitation, not a paywall, not guilt, and not a transaction wall after a meaningful experience. The tone of this screen is the most delicate in the entire product. If users feel trapped or pressured here, the trust built over the previous 7 days is damaged in one screen.

This backend system therefore has two equal responsibilities:

1. Receive and verify real contributions correctly.
2. Capture clean willingness-to-pay data that can later inform subscription pricing and support strategy.

---

## 2. User Outcome

**Primary moment — Post-Debrief donation ask:**
Immediately after completing Day 7, submitting or skipping the Path Debrief, the user lands on S-16 Support the Mission. This is the highest-intent point in the entire product. The user has just reflected on whether formation happened, how Lampstand compares to other ways they have engaged Scripture, and whether they want to continue. That makes this the most natural place to ask for support.

**Secondary moment — Profile support entry point:**
A persistent Support Lampstand option exists in the Profile tab. This allows a user who skipped the donation ask earlier to return later and contribute without going through the full post-completion sequence again.

**What the user can do on S-16:**
- Choose one of two tracks: One-Time Gift or Monthly Support
- Tap a suggested amount for the selected track
- Enter a custom amount for one-time giving
- Complete payment through Paystack
- Tap Maybe later and return Home immediately

**What the user sees after payment:**
A brief confirmation state: *Thank you. Your support means more than you know.* Then Back to Home.

**What the user never experiences:**
- No forced donation before continuing
- No guilt language
- No change in access if they skip
- No follow-up donation prompt in the same session

---

## 3. Scope

### Included in Scope

- One-time contributions through Paystack
- Monthly recurring support through Paystack plans/subscriptions
- USD and NGN support depending on user region
- Suggested amount tiers for both one-time and monthly support
- Custom amount entry for one-time giving
- Recording donation starts, completed payments, failed payments, and skips
- Linking donation behavior to the user's Path Debrief formation outcome
- Supporting both post-debrief and Profile-tab donation entry points
- Verifying Paystack webhooks before finalizing payment state
- Storing enough payment metadata for analytics and reconciliation

### Explicitly Out of Scope

- Refund workflows
- Donation receipts or thank-you emails
- Tax documentation
- Subscription cancellation or management UI
- Donor badges, donor-only content, or donor recognition features
- Multi-currency FX conversion inside the app
- Annual plans or annual recurring support
- Any access control tied to donation state

---

## 4. Product Inputs From Spec

The donation system is constrained by the screen-level product requirements and prototype discovery strategy.

### Fixed product requirements

From S-16 Support the Mission:
- The screen appears only after Path Debrief, or via the persistent Profile option
- It contains two giving tracks: One-Time Gift and Monthly Support
- The user selects either a one-time or monthly amount, not both simultaneously
- One-time has three preset amounts plus a custom amount field
- Monthly has three preset amounts; the original design spec also mentions a custom amount field, but this now requires product review because of the Paystack plan model
- Maybe later must be clearly visible and easy to choose
- After donation or Maybe later, the user returns Home

### Fixed discovery questions this system must answer

The prototype strategy says this system must answer:
- What percentage of path completers donate anything at all?
- What is the average gift size?
- Do users prefer one-time or recurring support?
- Do users who scored formation highly donate more?

These questions are not optional analytics extras. They are the reason this system exists in the prototype.

---

## 5. Currency Model

Lampstand accepts **USD** and **NGN** depending on the user's region.

### Currency display rule

- Users in Nigerian context should default to `NGN`
- Users outside that context should default to `USD`
- The default is suggested by region, but the selected transaction currency must still be stored explicitly on every donation record

### Canonical storage rule

All money is stored in the smallest currency unit using `amountMinor`:
- USD: cents
- NGN: kobo

Never store currency values as floats.

### Suggested amount tiers

The original product spec used USD presets:
- One-time: $5, $15, $30
- Monthly: $3/month, $7/month, $15/month

You asked that NGN values be created by converting those USD equivalents to naira. Using a reference rate of **$1 = ₦1,398**, the exact and rounded values are:

| Track | USD source | NGN exact | NGN display |
|---|---:|---:|---:|
| One-time | $5 | ₦6,990 | ₦7,000 |
| One-time | $15 | ₦20,970 | ₦21,000 |
| One-time | $30 | ₦41,940 | ₦42,000 |
| Monthly | $3 | ₦4,194 | ₦4,000 |
| Monthly | $7 | ₦9,786 | ₦10,000 |
| Monthly | $15 | ₦20,970 | ₦21,000 |

### Founder review note

The rounded NGN display amounts are practical for a prototype and preserve the relative shape of the original USD tiers, but they should still be explicitly approved by the founder before launch.

### Minimums

- USD one-time minimum: $1.00 → `100`
- NGN one-time minimum: ₦1,000 → `100000`

The prototype should enforce a configurable maximum as a safety guard against accidental large entries.

---

## 6. Core Entities

### Entity: donation

**Purpose:**
Stores one donation attempt from start to final state. Unlike the earlier draft, this entity must capture both the intent to give and the final verified payment state so the prototype can answer conversion questions, not just revenue questions.

**Fields:**
- `donationId` — unique internal ID
- `userId`
- `pathId` — nullable. Present when donation came after a completed path; null when initiated from Profile
- `triggerContext` — one of: `"post_debrief"`, `"profile_tab"`
- `currency` — one of: `"USD"`, `"NGN"`
- `amountMinor` — integer in cents or kobo
- `donationType` — one of: `"one_time"`, `"monthly"`
- `displayAmountLabel` — string actually shown on the selected card or custom field, e.g. `"$15"`, `"₦7,000"`, `"Custom"`
- `pathDebriefQ1Response` — copied from the user's most recent debrief for this path at the moment donation is initialized. Nullable when not available.
- `spiritualSeason` — copied from the user record at initialization time for analytics cross-reference
- `provider` — always `"paystack"`
- `paystackReference` — unique reference for this transaction attempt
- `paystackAccessCode` — nullable. Returned by Paystack initialize transaction when available.
- `paystackAuthorizationUrl` — nullable. Not required to be persisted permanently if security policy avoids it; if stored temporarily, it should be considered short-lived.
- `paystackCustomerCode` — nullable
- `paystackPlanCode` — nullable. Present for monthly support
- `paystackSubscriptionCode` — nullable. Present after successful monthly activation
- `paymentChannel` — nullable until success/failure. E.g. `card`, `bank`, `ussd`, `transfer`, `qr`, `mobile_money`
- `status` — one of: `"initialized"`, `"pending_verification"`, `"completed"`, `"failed"`, `"abandoned"`
- `failureReason` — nullable short code or message for failed transactions
- `initializedAt`
- `verifiedAt` — nullable
- `lastWebhookEventAt` — nullable

**Relationships:**
- belongs to one `user`
- optionally belongs to one `pathDebrief` through `userId + pathId`

**Why `initialized` and `abandoned` both exist:**
The prototype needs to distinguish between users who never started payment, users who initialized payment but did not complete checkout, users whose payment failed, and users whose payment succeeded. Without these distinctions the conversion funnel is unusable.

---

### Entity: donationSkip

**Purpose:**
Stores an explicit Maybe later action. This is not the same as abandonment. A skip means the user intentionally chose not to donate at that moment. An abandoned donation means they started checkout but did not finish.

**Fields:**
- `skipId`
- `userId`
- `pathId` — nullable
- `triggerContext` — `"post_debrief"` or `"profile_tab"`
- `pathDebriefQ1Response` — nullable
- `spiritualSeason` — copied from user profile at write time
- `skippedAt`

**Important distinction:**
`donationSkip` measures intentional decline. `donation.status = abandoned` measures checkout drop-off. Both are valuable and they answer different product questions.

---

### Entity: paystackCustomerMap

**Purpose:**
Maps a Lampstand user to a Paystack customer. Reused across all future transactions.

**Fields:**
- `customerMapId`
- `userId` — unique
- `paystackCustomerCode`
- `email`
- `createdAt`
- `updatedAt`

---

### Entity: paystackPlanMap

**Purpose:**
Maps Lampstand monthly support tiers to Paystack plan codes. This avoids creating plans dynamically during checkout for the preset monthly amounts.

**Fields:**
- `planMapId`
- `currency` — `"USD"` or `"NGN"`
- `tierKey` — e.g. `monthly_3`, `monthly_7`, `monthly_15` or currency-specific keys
- `amountMinor`
- `displayLabel`
- `paystackPlanCode`
- `isActive`
- `createdAt`

**Why this exists:**
Paystack recurring support is plan-based. If monthly support is offered as a set of fixed tiers, those tiers should map cleanly to pre-created Paystack plans. This keeps the checkout path deterministic and easy to audit.

---

## 7. State Machine

### One-time donation state flow

```
User reaches S-16
        ↓
No action yet
        ↓
User selects one-time amount
        ↓
initializeOneTimeDonation() called
        ↓
donation record written with status: initialized
        ↓
Paystack checkout opened
        ↓
If checkout closed before completion → status may remain initialized, later marked abandoned by cleanup job
        ↓
If Paystack success signal received → status: pending_verification
        ↓
Backend verifies via webhook + verify transaction API
        ↓
If verified success → status: completed
If verified failure → status: failed
```

### Monthly donation state flow

```
User reaches S-16
        ↓
User selects monthly tier
        ↓
initializeMonthlyDonation() called
        ↓
donation record written with status: initialized and paystackPlanCode set
        ↓
Paystack checkout opened
        ↓
If first charge succeeds → pending_verification
        ↓
Backend verifies payment and stores paystackSubscriptionCode if provided
        ↓
status: completed
```

### Skip state flow

```
User reaches S-16
        ↓
User taps Maybe later
        ↓
recordDonationSkip() called
        ↓
donationSkip written
        ↓
Frontend routes to Home
```

---

## 8. Business Rules

1. The donation screen appears only after Path Debrief or via the persistent Profile option.
2. One-time and monthly tracks must have equal backend treatment. The data should tell the team what users prefer; the backend should not bias the result.
3. One-time contributions allow presets or a custom amount.
4. Monthly support in MVP uses preset tiers mapped to Paystack plans. Monthly custom amounts are not implemented unless explicitly approved by the founder.
5. A donation record is created as soon as a payment is initialized. This is required to measure payment-start rate and abandonment rate.
6. A donation is only considered real revenue when `status = completed` after server-side verification.
7. Frontend checkout success alone is never enough to mark a donation completed.
8. `donationSkip` is written only when the user explicitly taps Maybe later.
9. A user may have multiple donations across time. No deduplication is applied across separate contribution attempts.
10. A user may have multiple failed or abandoned donations. These remain valuable for funnel analysis.
11. `pathDebriefQ1Response` and `spiritualSeason` are copied onto donation and skip records at write time. Analytics should not need to query the user or debrief table just to answer core questions.
12. The donation system must not affect access to paths, sessions, or content in any way.
13. If a post-debrief donor enters from S-16 and pays successfully, the app returns Home. No second donation prompt is shown in the same session.
14. If a user enters from Profile and pays successfully, the app returns to Home or Profile per frontend decision, but no extra upsell screen is shown.
15. Abandoned initialized donations older than a configurable threshold (e.g. 24 hours) may be marked `abandoned` by a scheduled cleanup job.

### Validation Rules

1. `currency` must be exactly `USD` or `NGN`.
2. `donationType` must be exactly `one_time` or `monthly`.
3. `amountMinor` must be a positive integer.
4. USD one-time minimum is `100`.
5. NGN one-time minimum is `100000`.
6. `amountMinor` above the configured maximum must be rejected.
7. Monthly initialization must require a valid active `paystackPlanCode` from `paystackPlanMap`.
8. All webhook events must pass signature verification before any processing.
9. Duplicate webhook deliveries for the same `paystackReference` must not create duplicate state transitions.

---

## 9. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Generating unique Paystack references
- Looking up or creating Paystack customer mappings
- Creating donation records at initialization time
- Initializing Paystack one-time transactions
- Initializing Paystack monthly transactions tied to plan codes
- Verifying Paystack webhook signatures
- Verifying transaction references with Paystack before completion
- Updating donation status through the correct state transitions
- Writing donationSkip records
- Marking stale initialized donations as abandoned via background job
- Capturing analytics-safe metadata on each donation attempt

### Frontend is responsible for:
- Showing the two tracks with equal visual weight
- Showing the correct preset currency based on region
- Allowing custom one-time amount entry
- Calling the correct initialization mutation based on selected track
- Opening Paystack checkout UI
- Polling donation status briefly if payment completion and webhook timing do not align
- Showing payment success/failure states cleanly
- Calling recordDonationSkip immediately when Maybe later is tapped
- Never deciding that a donation is completed on its own

### Shared design rule

The frontend owns tone; the backend owns truth. The frontend makes the flow feel calm and human. The backend ensures that money and research data are recorded correctly.

---

## 10. Convex Architecture

### Tables

| Table | Purpose |
|---|---|
| `donations` | Stores every donation attempt and final payment state |
| `donationSkips` | Stores explicit Maybe later actions |
| `paystackCustomerMaps` | Maps userId to Paystack customer code |
| `paystackPlanMaps` | Maps supported monthly tiers to Paystack plan codes |

### Mutations

| Mutation | What it does |
|---|---|
| `initializeOneTimeDonation(userId, amountMinor, currency, pathId, triggerContext, displayAmountLabel)` | Validates amount, creates donation record with status `initialized`, initializes Paystack transaction, stores reference, returns checkout data |
| `initializeMonthlyDonation(userId, planMapId, pathId, triggerContext)` | Resolves active plan, creates donation record with status `initialized`, initializes Paystack transaction for recurring support, returns checkout data |
| `handlePaystackWebhook(rawBody, xPaystackSignature)` | Verifies webhook, routes event, updates donation state, records payment channel and subscription metadata |
| `verifyDonationReference(reference)` | Calls Paystack verify endpoint and updates local donation state if needed |
| `recordDonationSkip(userId, pathId, triggerContext)` | Writes explicit skip record immediately |
| `markStaleDonationsAbandoned()` | Scheduled mutation/job that marks old initialized donations as `abandoned` |

### Queries

| Query | What it returns |
|---|---|
| `getDonationStatus(reference)` | `initialized`, `pending_verification`, `completed`, `failed`, or `abandoned` |
| `getDonationConfig(region)` | Returns currency, preset tiers, and monthly plan tier metadata for the frontend |
| `getUserDonationSummary(userId)` | Admin/internal view of a user's donation attempts and outcomes |

### Indexes Needed

- `donations` by `paystackReference` — primary webhook lookup path
- `donations` by `userId`
- `donations` by `status`
- `donations` by `triggerContext`
- `donations` by `donationType`
- `donations` by `currency`
- `donations` by `pathId + pathDebriefQ1Response`
- `donations` by `spiritualSeason`
- `donationSkips` by `userId`
- `donationSkips` by `triggerContext`
- `donationSkips` by `pathDebriefQ1Response`
- `paystackCustomerMaps` by `userId`
- `paystackPlanMaps` by `currency + tierKey`

---

## 11. Function Contracts

### Mutation: `initializeOneTimeDonation`

**Purpose:**
Starts a one-time donation, creates the local donation record, and returns the Paystack checkout data needed by the frontend.

**Inputs:**
- `userId` — string
- `amountMinor` — integer
- `currency` — `USD` or `NGN`
- `pathId` — string or null
- `triggerContext` — `post_debrief` or `profile_tab`
- `displayAmountLabel` — string, e.g. `$15`, `₦7,000`, `Custom`

**Returns:**
- `donationId`
- `reference`
- `authorizationUrl`
- `accessCode` — if returned by Paystack
- `status` — `initialized`

**Errors:**
- `INVALID_CURRENCY`
- `INVALID_TRIGGER_CONTEXT`
- `AMOUNT_TOO_LOW`
- `AMOUNT_TOO_HIGH`
- `PAYSTACK_INITIALIZE_FAILED`
- `USER_NOT_AUTHENTICATED`

**Write behavior:**
- Create donation record first or atomically with initialize call result
- Copy `pathDebriefQ1Response` and `spiritualSeason`
- If Paystack initialize call fails, the mutation should either roll back the initial write or write a `failed` record with `failureReason = initialize_failed` depending on implementation preference. For prototype clarity, write a `failed` record so failed start attempts remain measurable.

---

### Mutation: `initializeMonthlyDonation`

**Purpose:**
Starts a monthly recurring support flow tied to a known Paystack plan tier.

**Inputs:**
- `userId` — string
- `planMapId` — string
- `pathId` — string or null
- `triggerContext` — `post_debrief` or `profile_tab`

**Returns:**
- `donationId`
- `reference`
- `authorizationUrl`
- `accessCode`
- `status` — `initialized`
- `resolvedPlanCode`

**Errors:**
- `PLAN_NOT_FOUND`
- `PLAN_INACTIVE`
- `PAYSTACK_INITIALIZE_FAILED`
- `INVALID_TRIGGER_CONTEXT`
- `USER_NOT_AUTHENTICATED`

**Write behavior:**
- Resolve currency and amount from the plan map rather than trusting frontend input
- Write donation record with `donationType = monthly` and `paystackPlanCode` populated
- Copy `pathDebriefQ1Response` and `spiritualSeason`

---

### Mutation: `handlePaystackWebhook`

**Purpose:**
Processes Paystack webhook events and updates the local donation state machine.

**Inputs:**
- `rawBody` — string or bytes, exact raw payload
- `xPaystackSignature` — string from the request header

**Returns:**
- HTTP 200 immediately after valid signature verification and receipt acknowledgement

**Supported events in MVP:**
- `charge.success`
- `invoice.payment_failed`
- `subscription.create`
- `subscription.disable`

**Internal behavior:**
1. Compute HMAC SHA512 using the Paystack secret key and compare with `xPaystackSignature`
2. Reject invalid signatures with HTTP 400
3. Parse event type
4. Find donation by `paystackReference`
5. For success events, set state to `pending_verification` if not already completed
6. Call verify transaction endpoint where appropriate
7. If verified, update to `completed`, write `verifiedAt`, `paymentChannel`, and any customer/subscription metadata
8. If verification fails or payment is failed, update to `failed`
9. Record `lastWebhookEventAt`
10. Fire analytics event only on meaningful state transition, not on duplicate webhook delivery

---

### Mutation: `verifyDonationReference`

**Purpose:**
Allows the system or frontend support flow to explicitly verify a Paystack transaction reference and reconcile state.

**Inputs:**
- `reference` — string

**Returns:**
- `status`
- `verified` — boolean
- `paymentChannel` — nullable

**Errors:**
- `REFERENCE_NOT_FOUND`
- `PAYSTACK_VERIFY_FAILED`

**Use cases:**
- Frontend polling after apparent checkout success but before webhook arrival
- Manual reconciliation
- Recovery from delayed webhook delivery

---

### Mutation: `recordDonationSkip`

**Purpose:**
Records that the user explicitly chose Maybe later.

**Inputs:**
- `userId`
- `pathId` — string or null
- `triggerContext` — `post_debrief` or `profile_tab`

**Returns:**
- `skipId`

**Errors:**
- `INVALID_TRIGGER_CONTEXT`
- `USER_NOT_AUTHENTICATED`

**Write behavior:**
- Copy `pathDebriefQ1Response` and `spiritualSeason`
- No Paystack interaction
- Must succeed fast and not block navigation

---

### Mutation: `markStaleDonationsAbandoned`

**Purpose:**
Converts old `initialized` donations into `abandoned` so conversion analysis remains honest.

**Inputs:**
- none; scheduled/background job

**Behavior:**
- Find donations with `status = initialized` older than configured threshold
- Update status to `abandoned`
- Do not touch donations that later moved to `completed` or `failed`

---

## 12. Analytics Events

### Event: `donation_screen_viewed`

**Triggered when:**
Frontend lands on S-16 from post-debrief or opens Support Lampstand from Profile.

**Payload:**
- `userId`
- `pathId`
- `triggerContext`
- `pathDebriefQ1Response`
- `spiritualSeason`
- `viewedAt`

**Why it matters:**
Without this event, the prototype cannot calculate full-screen conversion from view to start to completed payment.

---

### Event: `donation_initialized`

**Triggered when:**
A donation record is created and Paystack initialization succeeds.

**Payload:**
- `userId`
- `pathId`
- `currency`
- `amountMinor`
- `donationType`
- `displayAmountLabel`
- `triggerContext`
- `pathDebriefQ1Response`
- `spiritualSeason`
- `reference`
- `initializedAt`

---

### Event: `donation_completed`

**Triggered when:**
A donation transitions to `completed` for the first time.

**Payload:**
- `userId`
- `pathId`
- `currency`
- `amountMinor`
- `donationType`
- `displayAmountLabel`
- `paymentChannel`
- `triggerContext`
- `pathDebriefQ1Response`
- `spiritualSeason`
- `reference`
- `verifiedAt`

---

### Event: `donation_failed`

**Triggered when:**
A donation transitions to `failed` for the first time.

**Payload:**
- `userId`
- `pathId`
- `currency`
- `amountMinor`
- `donationType`
- `triggerContext`
- `failureReason`
- `reference`
- `failedAt`

---

### Event: `donation_abandoned`

**Triggered when:**
A scheduled cleanup marks an initialized donation as abandoned.

**Payload:**
- `userId`
- `pathId`
- `currency`
- `amountMinor`
- `donationType`
- `triggerContext`
- `reference`
- `abandonedAt`

---

### Event: `donation_skipped`

**Triggered when:**
A `donationSkip` record is written.

**Payload:**
- `userId`
- `pathId`
- `triggerContext`
- `pathDebriefQ1Response`
- `spiritualSeason`
- `skippedAt`

---

### Analytics Questions This System Must Support

| Question | How to Answer It |
|---|---|
| What percentage of path completers donate anything at all? | Count unique users with completed post_debrief donations divided by users who completed a path |
| What percentage of users who saw S-16 started checkout? | Count `donation_initialized` divided by `donation_screen_viewed` for `post_debrief` |
| What percentage of users who started checkout completed payment? | Count completed donations divided by initialized donations |
| How many users intentionally skipped instead of starting payment? | Count `donation_skipped` events |
| How many users started but abandoned checkout? | Count donations with status `abandoned` |
| What is the average one-time contribution? | Average `amountMinor` where `donationType = one_time` and `status = completed`, grouped by currency |
| What is the average monthly pledge? | Average `amountMinor` where `donationType = monthly` and `status = completed`, grouped by currency |
| Do users prefer one-time or recurring support? | Count completed donations grouped by `donationType` |
| Do users who felt formed donate more? | Group completed donations by `pathDebriefQ1Response`, compare averages and conversion rate |
| Does spiritual season correlate with willingness to pay? | Group completed donations and skips by `spiritualSeason` |
| Which payment channels are most used? | Group completed donations by `paymentChannel` |
| Does Profile-tab support meaningfully convert, or is post-debrief the true high-intent moment? | Compare completed conversion by `triggerContext` |

---

## 13. Edge Cases and Failure Handling

### Edge Cases

- **User taps Maybe later immediately:** `recordDonationSkip` writes and user goes Home. No donation record is created. This is correct behavior.
- **User selects an amount but closes the checkout before paying:** The donation remains `initialized` and is later marked `abandoned` by cleanup.
- **Paystack success callback appears in frontend but webhook is delayed:** Frontend may poll `getDonationStatus(reference)` or call `verifyDonationReference(reference)`. The donation is not marked completed until backend verification succeeds.
- **Webhook arrives twice:** Idempotency check sees the donation is already completed and does not emit duplicate analytics events.
- **Webhook arrives before frontend returns from checkout:** Fine. `getDonationStatus(reference)` already returns completed.
- **User donates from Profile without any path debrief data:** `pathId` and `pathDebriefQ1Response` may be null. This is acceptable. It should be analyzable as Profile-origin support rather than post-path support.
- **User tries monthly support with a stale or removed plan code shown by an outdated client:** Backend resolves plan by `planMapId` and rejects inactive or missing plans.
- **User enters a decimal custom amount:** Frontend converts to smallest unit before sending. Backend accepts only integer `amountMinor`.
- **User completes one-time donation successfully, then immediately opens Profile and donates again:** Two separate donation records are valid and should remain separate.
- **Initialization succeeds locally but storing Paystack response fields fails:** Keep the donation in `failed` with `failureReason = local_write_failed_after_initialize` and alert logs. Money handling is more important than perfect metadata.

### Failure Handling

- If Paystack initialization fails, return a typed error and write the attempt as `failed` if useful for funnel analysis.
- If webhook signature verification fails, return HTTP 400 and log the incident. Never process the payload.
- If `recordDonationSkip` fails, log silently and still let the user leave. This is a data loss issue, not a user-blocking issue.
- If verify transaction API is temporarily unavailable, keep donation in `pending_verification` and retry reconciliation asynchronously.

---

## 14. Security Rules

- Paystack secret key must live in environment variables.
- Webhook signature verification using HMAC SHA512 must happen before any event processing.
- Never trust the frontend to confirm payment completion.
- Validate `amountMinor`, `currency`, `triggerContext`, and `donationType` server-side.
- Never store secret keys, webhook secrets, or raw sensitive provider credentials in database records.
- Donation records are admin-readable only in the prototype.
- Reconciliation and webhook logic must be idempotent to prevent duplicate completed records from duplicate external events.

---

## 15. Performance Notes

- Initialization is user-triggered and network-bound. A short wait is acceptable.
- `getDonationConfig(region)` should be fast and ideally served from a cached config object because preset tiers rarely change.
- `getDonationStatus(reference)` should be an indexed lookup under 100ms.
- Webhook handling should acknowledge quickly and keep follow-up verification lightweight.
- Scheduled abandonment reconciliation can run periodically (e.g. hourly) without affecting the live UX.

---

## 16. AI Agent Guidance

Prioritize:
- Treating payment completion as a backend-verified state, not a frontend assumption
- Preserving funnel integrity by distinguishing viewed, skipped, initialized, abandoned, failed, and completed
- Copying `pathDebriefQ1Response` and `spiritualSeason` at write time
- Idempotent webhook and reconciliation logic
- Clear separation between skip behavior and abandonment behavior

Avoid:
- Compressing all non-success cases into one vague failure bucket
- Allowing the frontend to invent monthly plan amounts directly
- Using floating point storage for monetary values
- Making post-debrief and Profile donations indistinguishable in analytics

---

## 17. Acceptance Criteria

- [ ] Post-debrief users can initialize a one-time donation and receive Paystack checkout data
- [ ] Post-debrief users can initialize a monthly donation using an active mapped Paystack plan
- [ ] Profile-tab users can also initialize one-time or monthly support without path completion context
- [ ] One-time custom amounts are accepted above the configured minimum
- [ ] Every successful initialization writes a donation record with `status = initialized`
- [ ] Explicit Maybe later writes a `donationSkip` record and does not create a donation record
- [ ] Successful verified payment transitions donation from `initialized` or `pending_verification` to `completed`
- [ ] Failed verified payment transitions donation to `failed`
- [ ] Old initialized donations can be marked `abandoned` by scheduled reconciliation
- [ ] Duplicate webhook deliveries do not create duplicate completions or duplicate analytics events
- [ ] Donation analytics can distinguish screen views, skips, starts, completions, failures, and abandonment
- [ ] Donation analytics can be grouped by `donationType`, `currency`, `triggerContext`, `pathDebriefQ1Response`, and `spiritualSeason`
- [ ] Donation state has no effect on content access anywhere in the app

---

## 18. Future Expansion (Not MVP)

- Monthly custom amount support through approved dynamic plan creation
- Annual recurring support
- Donation receipts and support emails
- Subscription management UI
- Additional currencies
- Donor relationship features
- Retry flows for failed recurring charges
