# Donations
**Lampstand Backend Development Plan — Document 4 of 5**
**System:** Donations (DON)
**Version:** 4.0 — Lemon Squeezy Revision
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

### Why Lemon Squeezy

Lemon Squeezy operates as a **Merchant of Record (MoR)**. This means Lemon Squeezy is the legal seller of record on every transaction. Lampstand does not handle tax collection, tax remittance, PCI DSS compliance, or payment dispute resolution directly. Lemon Squeezy handles all of that on behalf of the product. This is a significant operational advantage for a prototype that is not yet a registered business entity with tax obligations in multiple jurisdictions.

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
- Complete payment through the Lemon Squeezy hosted checkout overlay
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

- One-time contributions through Lemon Squeezy (Pay What You Want product)
- Monthly recurring support through Lemon Squeezy subscription variants
- USD and NGN support via a dual-store architecture (see Section 5)
- Suggested amount tiers for both one-time and monthly support
- Custom amount entry for one-time giving
- Recording donation starts, completed payments, failed payments, and skips
- Linking donation behavior to the user's Path Debrief formation outcome
- Supporting both post-debrief and Profile-tab donation entry points
- Verifying Lemon Squeezy webhooks before finalizing payment state
- Storing enough payment metadata for analytics and reconciliation

### Explicitly Out of Scope

- Refund workflows
- Donation receipts or thank-you emails
- Tax documentation (handled entirely by Lemon Squeezy as MoR)
- Subscription cancellation or management UI
- Donor badges, donor-only content, or donor recognition features
- Annual plans or annual recurring support
- Monthly custom amount support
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
- Monthly has three preset amounts; custom monthly amounts are **not implemented** in this version because Lemon Squeezy subscriptions require a fixed variant at checkout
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

## 5. Currency Model and Dual-Store Architecture

Lampstand accepts **USD** and **NGN** depending on the user's region. Because Lemon Squeezy requires a single base currency per store, and does not support setting fixed local prices per country within a single store, this system uses a **dual-store architecture** to serve clean, hardcoded prices in both currencies.

### Architecture Overview

Two separate Lemon Squeezy stores are created and maintained:

| Store | Currency | Audience |
|---|---|---|
| `lampstand-usd` | USD | All users outside Nigeria |
| `lampstand-ngn` | NGN | Users in Nigeria (detected by geolocation) |

Each store holds identical product structures: one Pay What You Want product for one-time giving, and one subscription product with three monthly variants.

### Geolocation Rule

- The frontend detects the user's region before S-16 renders, using the user's stored region preference or IP-based detection.
- Nigerian context → use `lampstand-ngn` store products and variant IDs.
- All other contexts → use `lampstand-usd` store products and variant IDs.
- The detected and used currency must be stored explicitly on every donation record.

### Canonical Storage Rule

All money is stored in the smallest currency unit using `amountMinor`:
- USD: cents
- NGN: kobo

Never store currency values as floats.

### Suggested Amount Tiers

| Track | USD | NGN |
|---|---:|---:|
| One-time | $5 | ₦7,000 |
| One-time | $15 | ₦21,000 |
| One-time | $30 | ₦42,000 |
| Monthly | $3/month | ₦4,000/month |
| Monthly | $7/month | ₦10,000/month |
| Monthly | $15/month | ₦21,000/month |

### Minimums

- USD one-time minimum: $1.00 → `100` (cents)
- NGN one-time minimum: ₦1,000 → `100000` (kobo)

The prototype should enforce a configurable maximum as a safety guard against accidental large entries. Minimum is enforced both client-side at the custom amount input and as a Lemon Squeezy PWYW minimum set on the product itself.

### Lemon Squeezy Store Configuration Checklist

Before development begins, the following must be completed in both stores:

- [ ] One PWYW product created per store with correct currency minimum and suggested price
- [ ] One subscription product per store with three variants matching the tier table above
- [ ] All `variant_id` values recorded in the `lemonSqueezyVariantMap` table
- [ ] Webhook signing secrets recorded per store in environment variables
- [ ] Both stores verified with Lemon Squeezy and capable of receiving payouts

---

## 6. Core Entities

### Entity: donation

**Purpose:**
Stores one donation attempt from start to final state. This entity must capture both the intent to give and the final verified payment state so the prototype can answer conversion questions, not just revenue questions.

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
- `provider` — always `"lemon_squeezy"`
- `lemonSqueezyStoreId` — the store ID used for this transaction (`lampstand-usd` or `lampstand-ngn`)
- `lemonSqueezyVariantId` — the variant ID used to generate this checkout
- `lemonSqueezyCheckoutId` — the checkout object ID returned from the Create Checkout API call
- `lemonSqueezyCheckoutUrl` — the hosted checkout URL returned by the API. Considered short-lived; may be stored temporarily to return to frontend but not permanently retained
- `lemonSqueezyOrderId` — nullable. Populated on successful one-time payment via webhook
- `lemonSqueezySubscriptionId` — nullable. Populated on successful monthly subscription activation via webhook
- `lemonSqueezyCustomerId` — nullable. Populated when Lemon Squeezy customer data is available in the webhook payload
- `paymentChannel` — nullable until success. Reflects the method used at checkout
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

### Entity: lemonSqueezyCustomerMap

**Purpose:**
Maps a Lampstand user to a Lemon Squeezy customer record. A customer entry may be present in either the USD store, the NGN store, or both, depending on which stores a user has transacted through.

**Fields:**
- `customerMapId`
- `userId` — unique per store
- `lemonSqueezyStoreId` — which store this customer record belongs to
- `lemonSqueezyCustomerId`
- `email`
- `createdAt`
- `updatedAt`

---

### Entity: lemonSqueezyVariantMap

**Purpose:**
Maps Lampstand's internal tier keys to Lemon Squeezy variant IDs for both stores. This keeps checkout generation deterministic. The backend never trusts the frontend to pass a raw variant ID; it always resolves from this table.

**Fields:**
- `variantMapId`
- `storeId` — `"lampstand-usd"` or `"lampstand-ngn"`
- `currency` — `"USD"` or `"NGN"`
- `donationType` — `"one_time"` or `"monthly"`
- `tierKey` — e.g. `one_time_5`, `monthly_3`, `monthly_7`, `monthly_15`
- `amountMinor` — the canonical amount for this tier in smallest currency unit
- `displayLabel` — e.g. `"$5"`, `"₦7,000"`, `"$3/month"`
- `lemonSqueezyVariantId` — the variant ID string from Lemon Squeezy dashboard
- `isActive`
- `createdAt`

---

## 7. State Machine

### One-time donation state flow

```
User reaches S-16
        ↓
No action yet
        ↓
User selects one-time amount (preset or custom)
        ↓
initializeOneTimeDonation() called
        ↓
Backend validates amount, resolves PWYW variant from lemonSqueezyVariantMap
        ↓
Backend calls POST /v1/checkouts with custom_price set to amountMinor
        ↓
donation record written with status: initialized
        ↓
checkoutUrl returned to frontend; overlay opens
        ↓
If checkout closed before completion → status remains initialized, later marked abandoned by cleanup job
        ↓
Lemon Squeezy fires order_created webhook on payment success
        ↓
Backend verifies webhook signature → status: pending_verification
        ↓
Backend confirms order status in webhook payload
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
Backend resolves lemonSqueezyVariantId from lemonSqueezyVariantMap by tierKey + storeId
        ↓
donation record written with status: initialized and lemonSqueezyVariantId set
        ↓
Backend calls POST /v1/checkouts with the resolved variantId
        ↓
checkoutUrl returned; overlay opens
        ↓
If first charge succeeds → Lemon Squeezy fires subscription_created + order_created webhooks
        ↓
Backend verifies webhook signature → pending_verification
        ↓
Backend stores lemonSqueezySubscriptionId and lemonSqueezyOrderId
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
3. One-time contributions allow presets or a custom amount. The custom amount is passed to the Lemon Squeezy checkout via `custom_price` in the Create Checkout API call.
4. Monthly support uses preset tiers mapped to Lemon Squeezy variant IDs via `lemonSqueezyVariantMap`. Monthly custom amounts are not implemented.
5. A donation record is created as soon as a payment is initialized. This is required to measure payment-start rate and abandonment rate.
6. A donation is only considered real revenue when `status = completed` after server-side webhook verification.
7. Frontend checkout success alone is never enough to mark a donation completed.
8. `donationSkip` is written only when the user explicitly taps Maybe later.
9. A user may have multiple donations across time. No deduplication is applied across separate contribution attempts.
10. A user may have multiple failed or abandoned donations. These remain valuable for funnel analysis.
11. `pathDebriefQ1Response` and `spiritualSeason` are copied onto donation and skip records at write time. Analytics should not need to query the user or debrief table just to answer core questions.
12. The donation system must not affect access to paths, sessions, or content in any way.
13. If a post-debrief donor enters from S-16 and pays successfully, the app returns Home. No second donation prompt is shown in the same session.
14. If a user enters from Profile and pays successfully, the app returns to Home or Profile per frontend decision, but no extra upsell screen is shown.
15. Abandoned initialized donations older than a configurable threshold (e.g. 24 hours) may be marked `abandoned` by a scheduled cleanup job.
16. The store selection (USD vs NGN) is determined by geolocation at the time S-16 renders and must not change mid-session.

### Validation Rules

1. `currency` must be exactly `USD` or `NGN`.
2. `donationType` must be exactly `one_time` or `monthly`.
3. `amountMinor` must be a positive integer.
4. USD one-time minimum is `100`.
5. NGN one-time minimum is `100000`.
6. `amountMinor` above the configured maximum must be rejected.
7. Monthly initialization must require a valid active `lemonSqueezyVariantId` resolved from `lemonSqueezyVariantMap`.
8. All webhook events must pass HMAC SHA256 signature verification before any processing.
9. Duplicate webhook deliveries for the same `lemonSqueezyOrderId` or `lemonSqueezySubscriptionId` must not create duplicate state transitions.

---

## 9. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Determining which Lemon Squeezy store to use based on currency
- Resolving variant IDs from `lemonSqueezyVariantMap`
- Creating donation records at initialization time
- Calling POST `/v1/checkouts` with the correct `variant_id`, `custom_price` (for one-time), and `checkout_data.custom` metadata
- Verifying Lemon Squeezy webhook signatures (HMAC SHA256)
- Routing webhook events to correct state transitions
- Updating donation status through the correct state machine
- Writing `donationSkip` records
- Marking stale initialized donations as abandoned via background job
- Capturing analytics-safe metadata on each donation attempt

### Frontend is responsible for:
- Detecting user region before S-16 renders
- Showing the two tracks with equal visual weight
- Showing the correct preset currency and amounts based on region
- Allowing custom one-time amount entry and converting it to `amountMinor` before sending
- Calling the correct initialization mutation based on selected track
- Opening the Lemon Squeezy checkout overlay via the returned `checkoutUrl`
- Polling donation status briefly if webhook timing lags behind checkout completion
- Showing payment success/failure states cleanly
- Calling `recordDonationSkip` immediately when Maybe later is tapped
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
| `lemonSqueezyCustomerMaps` | Maps userId + storeId to Lemon Squeezy customer ID |
| `lemonSqueezyVariantMaps` | Maps supported tiers to Lemon Squeezy variant IDs per store |

### Mutations

| Mutation | What it does |
|---|---|
| `initializeOneTimeDonation(userId, amountMinor, currency, pathId, triggerContext, displayAmountLabel)` | Validates amount, resolves PWYW variant, creates donation record with status `initialized`, calls Create Checkout API with `custom_price`, returns checkout URL |
| `initializeMonthlyDonation(userId, tierKey, currency, pathId, triggerContext)` | Resolves active variant from variant map, creates donation record with status `initialized`, calls Create Checkout API for subscription variant, returns checkout URL |
| `handleLemonSqueezyWebhook(rawBody, xSignature)` | Verifies HMAC SHA256 signature, routes event type, updates donation state, records order/subscription IDs and payment metadata |
| `verifyDonationByOrderId(lemonSqueezyOrderId)` | Reconciles donation state from a known order ID if webhook was delayed |
| `recordDonationSkip(userId, pathId, triggerContext)` | Writes explicit skip record immediately |
| `markStaleDonationsAbandoned()` | Scheduled mutation that marks old initialized donations as `abandoned` |

### Queries

| Query | What it returns |
|---|---|
| `getDonationStatus(donationId)` | `initialized`, `pending_verification`, `completed`, `failed`, or `abandoned` |
| `getDonationConfig(region)` | Returns currency, store ID, preset tiers, and variant tier metadata for the frontend |
| `getUserDonationSummary(userId)` | Admin/internal view of a user's donation attempts and outcomes |

### Indexes Needed

- `donations` by `lemonSqueezyOrderId` — primary webhook lookup path for one-time
- `donations` by `lemonSqueezySubscriptionId` — primary webhook lookup path for monthly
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
- `lemonSqueezyCustomerMaps` by `userId + storeId`
- `lemonSqueezyVariantMaps` by `storeId + tierKey`

---

## 11. Function Contracts

### Mutation: `initializeOneTimeDonation`

**Purpose:**
Starts a one-time donation, creates the local donation record, and returns the Lemon Squeezy hosted checkout URL to the frontend.

**Inputs:**
- `userId` — string
- `amountMinor` — integer (in cents or kobo, already converted by frontend)
- `currency` — `USD` or `NGN`
- `pathId` — string or null
- `triggerContext` — `post_debrief` or `profile_tab`
- `displayAmountLabel` — string, e.g. `$15`, `₦7,000`, `Custom`

**Returns:**
- `donationId`
- `checkoutUrl` — the Lemon Squeezy checkout URL to open as an overlay
- `status` — `initialized`

**Errors:**
- `INVALID_CURRENCY`
- `INVALID_TRIGGER_CONTEXT`
- `AMOUNT_TOO_LOW`
- `AMOUNT_TOO_HIGH`
- `VARIANT_NOT_FOUND`
- `LS_CHECKOUT_FAILED`
- `USER_NOT_AUTHENTICATED`

**Lemon Squeezy API call:**
`POST /v1/checkouts` with:
```json
{
  "data": {
    "type": "checkouts",
    "attributes": {
      "custom_price": <amountMinor>,
      "checkout_options": { "embed": true },
      "checkout_data": {
        "custom": {
          "donationId": "<donationId>",
          "userId": "<userId>",
          "triggerContext": "<triggerContext>",
          "pathId": "<pathId>",
          "pathDebriefQ1Response": "<value>",
          "spiritualSeason": "<value>"
        }
      },
      "product_options": {
        "redirect_url": "<post-payment deep link or URL>"
      }
    },
    "relationships": {
      "store": { "data": { "type": "stores", "id": "<storeId>" } },
      "variant": { "data": { "type": "variants", "id": "<pwywVariantId>" } }
    }
  }
}
```

**Write behavior:**
- Resolve the correct PWYW variant from `lemonSqueezyVariantMap` by `storeId + donationType = one_time`.
- Write the donation record first. If the Lemon Squeezy API call fails, update status to `failed` with `failureReason = ls_checkout_failed` so failed start attempts remain measurable.
- Copy `pathDebriefQ1Response` and `spiritualSeason` at write time.

---

### Mutation: `initializeMonthlyDonation`

**Purpose:**
Starts a monthly recurring support flow tied to a known Lemon Squeezy subscription variant.

**Inputs:**
- `userId` — string
- `tierKey` — e.g. `monthly_3`, `monthly_7`, `monthly_15`
- `currency` — `USD` or `NGN`
- `pathId` — string or null
- `triggerContext` — `post_debrief` or `profile_tab`

**Returns:**
- `donationId`
- `checkoutUrl`
- `status` — `initialized`
- `resolvedVariantId`

**Errors:**
- `VARIANT_NOT_FOUND`
- `VARIANT_INACTIVE`
- `LS_CHECKOUT_FAILED`
- `INVALID_TRIGGER_CONTEXT`
- `USER_NOT_AUTHENTICATED`

**Lemon Squeezy API call:**
`POST /v1/checkouts` using the resolved `variantId`. No `custom_price` field — the subscription amount is set in the Lemon Squeezy variant itself.

**Write behavior:**
- Resolve currency and amount from `lemonSqueezyVariantMap` rather than trusting frontend input.
- Write donation record with `donationType = monthly` and `lemonSqueezyVariantId` populated.
- Copy `pathDebriefQ1Response` and `spiritualSeason`.

---

### Mutation: `handleLemonSqueezyWebhook`

**Purpose:**
Processes Lemon Squeezy webhook events and updates the local donation state machine.

**Inputs:**
- `rawBody` — string, exact raw payload
- `xSignature` — string from the `X-Signature` request header

**Returns:**
- HTTP 200 immediately after valid signature verification

**Supported events in MVP:**

| Event | Meaning |
|---|---|
| `order_created` | One-time or first payment of a monthly subscription completed |
| `subscription_created` | Monthly subscription successfully activated |
| `subscription_payment_failed` | A recurring subscription renewal charge failed |
| `subscription_cancelled` | A subscription was cancelled (informational only in MVP) |

**Internal behavior:**
1. Compute HMAC SHA256 of `rawBody` using the store's webhook signing secret.
2. Compare with `xSignature`. Reject invalid signatures with HTTP 400 and log the incident.
3. Parse event type from `meta.event_name`.
4. Extract `meta.custom_data.donationId` to look up the donation record.
5. For `order_created`: set status to `pending_verification` if not already completed. Confirm `data.attributes.status === "paid"` in the payload. If confirmed, update to `completed`, write `verifiedAt`, `lemonSqueezyOrderId`, `lemonSqueezyCustomerId`, and `paymentChannel`.
6. For `subscription_created`: store `lemonSqueezySubscriptionId`. If the corresponding `order_created` event already confirmed payment, the donation is already `completed`; otherwise await it.
7. For `subscription_payment_failed`: update status to `failed`, write `failureReason`.
8. Record `lastWebhookEventAt` on every processed event.
9. Fire analytics event only on meaningful state transition, not on duplicate delivery.

---

### Mutation: `verifyDonationByOrderId`

**Purpose:**
Allows the system to explicitly reconcile a donation record using a known Lemon Squeezy order ID when webhook delivery is delayed.

**Inputs:**
- `lemonSqueezyOrderId` — string

**Returns:**
- `status`
- `verified` — boolean
- `paymentChannel` — nullable

**Errors:**
- `ORDER_NOT_FOUND`
- `LS_API_FAILED`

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
- Copy `pathDebriefQ1Response` and `spiritualSeason`.
- No Lemon Squeezy interaction.
- Must succeed fast and not block navigation.

---

### Mutation: `markStaleDonationsAbandoned`

**Purpose:**
Converts old `initialized` donations into `abandoned` so conversion analysis remains honest.

**Inputs:**
- none; scheduled/background job

**Behavior:**
- Find donations with `status = initialized` older than configured threshold (default: 24 hours).
- Update status to `abandoned`.
- Do not touch donations that have already moved to `completed` or `failed`.

---

## 12. Analytics Events

### Event: `donation_screen_viewed`

**Triggered when:** Frontend lands on S-16 from post-debrief or opens Support Lampstand from Profile.

**Payload:** `userId`, `pathId`, `triggerContext`, `pathDebriefQ1Response`, `spiritualSeason`, `viewedAt`

---

### Event: `donation_initialized`

**Triggered when:** A donation record is created and the Lemon Squeezy checkout is successfully generated.

**Payload:** `userId`, `pathId`, `currency`, `amountMinor`, `donationType`, `displayAmountLabel`, `triggerContext`, `pathDebriefQ1Response`, `spiritualSeason`, `donationId`, `initializedAt`

---

### Event: `donation_completed`

**Triggered when:** A donation transitions to `completed` for the first time.

**Payload:** `userId`, `pathId`, `currency`, `amountMinor`, `donationType`, `displayAmountLabel`, `paymentChannel`, `triggerContext`, `pathDebriefQ1Response`, `spiritualSeason`, `lemonSqueezyOrderId`, `verifiedAt`

---

### Event: `donation_failed`

**Triggered when:** A donation transitions to `failed` for the first time.

**Payload:** `userId`, `pathId`, `currency`, `amountMinor`, `donationType`, `triggerContext`, `failureReason`, `donationId`, `failedAt`

---

### Event: `donation_abandoned`

**Triggered when:** A scheduled cleanup marks an initialized donation as abandoned.

**Payload:** `userId`, `pathId`, `currency`, `amountMinor`, `donationType`, `triggerContext`, `donationId`, `abandonedAt`

---

### Event: `donation_skipped`

**Triggered when:** A `donationSkip` record is written.

**Payload:** `userId`, `pathId`, `triggerContext`, `pathDebriefQ1Response`, `spiritualSeason`, `skippedAt`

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
| Does Profile-tab support meaningfully convert? | Compare completed conversion by `triggerContext` |

---

## 13. Edge Cases and Failure Handling

### Edge Cases

- **User taps Maybe later immediately:** `recordDonationSkip` writes and user goes Home. No donation record is created. This is correct behavior.
- **User selects an amount but closes the checkout overlay before paying:** The donation remains `initialized` and is later marked `abandoned` by cleanup.
- **Lemon Squeezy success occurs in the overlay but webhook is delayed:** Frontend may poll `getDonationStatus(donationId)` or call `verifyDonationByOrderId`. The donation is not marked completed until backend verification succeeds.
- **Webhook arrives twice for the same order:** Idempotency check sees the donation is already `completed` and does not emit duplicate analytics events or duplicate state writes.
- **Webhook arrives before frontend returns from overlay:** Fine. `getDonationStatus(donationId)` already returns `completed`.
- **User donates from Profile without any path debrief data:** `pathId` and `pathDebriefQ1Response` may be null. This is acceptable and analyzable as Profile-origin support.
- **User is in Nigeria but VPN shows foreign IP:** They will receive USD checkout. This is an accepted edge case for the prototype.
- **User enters a decimal custom amount:** Frontend converts to smallest unit before sending. Backend accepts only integer `amountMinor`.
- **User completes one-time donation successfully, then immediately opens Profile and donates again:** Two separate donation records are valid and must remain separate.
- **Checkout API call succeeds but local record write fails:** Log and alert. Attempt recovery using the returned `lemonSqueezyCheckoutId` if necessary.

### Failure Handling

- If the Lemon Squeezy Create Checkout API call fails, return a typed error and write the attempt as `failed` with `failureReason = ls_checkout_failed`.
- If webhook signature verification fails, return HTTP 400 and log the incident. Never process the payload.
- If `recordDonationSkip` fails, log silently and still let the user leave. This is a data loss issue, not a user-blocking issue.
- If webhook delivery is temporarily missing, keep donation in `pending_verification` and use `verifyDonationByOrderId` for reconciliation asynchronously.

---

## 14. Security Rules

- Lemon Squeezy API keys and webhook signing secrets must live in environment variables. Never commit them.
- Store separate signing secrets per Lemon Squeezy store (`lampstand-usd` and `lampstand-ngn`). Route incoming webhooks to the correct secret by inspecting `meta.custom_data` or the store ID in the payload.
- Webhook signature verification using HMAC SHA256 must happen before any event processing.
- Never trust the frontend to confirm payment completion.
- Validate `amountMinor`, `currency`, `triggerContext`, and `donationType` server-side on every mutation.
- Never store API keys, webhook secrets, or raw sensitive provider credentials in database records.
- Donation records are admin-readable only in the prototype.
- Reconciliation and webhook logic must be idempotent to prevent duplicate completed records.
- The `checkout_data.custom` object passed through checkout must be treated as untrusted input when read back from webhook events. Cross-reference the `donationId` against the database before trusting it.

---

## 15. Performance Notes

- Checkout initialization is user-triggered and network-bound. A short wait (1–2 seconds) is acceptable.
- `getDonationConfig(region)` should be fast and ideally served from a cached config object because preset tiers and variant IDs rarely change.
- `getDonationStatus(donationId)` should be an indexed lookup under 100ms.
- Webhook handling should acknowledge quickly (HTTP 200) and complete follow-up writes asynchronously if needed.
- Scheduled abandonment reconciliation can run hourly without affecting the live UX.

---

## 16. AI Agent Guidance

Prioritize:
- Treating payment completion as a backend-verified state, not a frontend assumption
- Preserving funnel integrity by distinguishing viewed, skipped, initialized, abandoned, failed, and completed
- Copying `pathDebriefQ1Response` and `spiritualSeason` at write time
- Idempotent webhook and reconciliation logic
- Using `meta.custom_data.donationId` as the primary key to link Lemon Squeezy events back to internal records
- Resolving all variant IDs from `lemonSqueezyVariantMap` server-side; never trusting the frontend to supply a raw variant ID
- Routing webhook signature verification to the correct store secret based on the incoming store ID

Avoid:
- Compressing all non-success cases into one vague failure bucket
- Allowing the frontend to pass variant IDs directly into mutations
- Using floating point storage for monetary values
- Making post-debrief and Profile donations indistinguishable in analytics
- Allowing monthly custom amounts not backed by a variant

---

## 17. Acceptance Criteria

- [ ] Post-debrief users can initialize a one-time donation and receive a Lemon Squeezy checkout URL
- [ ] Post-debrief users can initialize a monthly donation using an active mapped Lemon Squeezy variant
- [ ] Profile-tab users can also initialize one-time or monthly support without path completion context
- [ ] One-time custom amounts above the configured minimum generate a valid checkout with `custom_price` set correctly
- [ ] Every successful initialization writes a donation record with `status = initialized`
- [ ] Explicit Maybe later writes a `donationSkip` record and does not create a donation record
- [ ] Successful verified payment transitions donation from `initialized` or `pending_verification` to `completed`
- [ ] Failed payment transitions donation to `failed`
- [ ] Old initialized donations can be marked `abandoned` by scheduled reconciliation
- [ ] Duplicate webhook deliveries do not create duplicate completions or duplicate analytics events
- [ ] Donation analytics can distinguish screen views, skips, starts, completions, failures, and abandonment
- [ ] Donation analytics can be grouped by `donationType`, `currency`, `triggerContext`, `pathDebriefQ1Response`, and `spiritualSeason`
- [ ] Nigerian users receive NGN checkout links from the `lampstand-ngn` store
- [ ] Non-Nigerian users receive USD checkout links from the `lampstand-usd` store
- [ ] Donation state has no effect on content access anywhere in the app

---

## 18. Future Expansion (Not MVP)

- Monthly custom amount support via dynamically created variants or usage-based billing
- Annual recurring support variants
- Donation receipts and support emails (currently handled by Lemon Squeezy order emails; custom emails are future)
- Subscription management UI (pause, cancel, upgrade)
- Additional currencies beyond USD and NGN
- Donor relationship features
- Retry flows for failed recurring charges
- Regional pricing review and adjustment after launch (FX rates frozen at launch values may need updating)
