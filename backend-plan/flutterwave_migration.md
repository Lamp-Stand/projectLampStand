# Migration Plan: Moving from Lemon Squeezy to Flutterwave (donations.ts)

This document outlines the changes required to transition the LampStand donation system from Lemon Squeezy to Flutterwave.

## 1. What Changes (Required Modifications)

### Helper Functions & Environment Setup
*   **`getStoreApiKey`**
    *   **Change:** Rename or update to read `FLUTTERWAVE_SECRET_KEY` instead of `LEMON_SQUEEZY_API_KEY`.
    *   **Rationale:** Flutterwave API authorization uses a Bearer token containing your secret key.

### External API Actions
*   **`initializeOneTimeDonation`**
    *   **Change:** Replace the payload and endpoint target with Flutterwave Standard Checkout (`https://api.flutterwave.com/v3/payments`).
    *   **Key Differences:**
        *   Flutterwave uses standard decimal amounts (e.g. `10.00`) instead of minor currency units (cents, like `1000`). Convert `amountMinor` accordingly before sending.
        *   Pass `tx_ref` as the Convex `donationId` to preserve the relation hook.
        *   Custom metadata must be passed using the standard Flutterwave `meta` object structure.
*   **`initializeMonthlyDonation`**
    *   **Change:** Connect to the Flutterwave standard payment system by passing the relevant `payment_plan` ID inside the body payload. Flutterwave maps recurring billing directly to created Payment Plans.
*   **`verifyDonationByOrderId`**
    *   **Change:** Update endpoint destination to Flutterwave Transaction Verification:
        `https://api.flutterwave.com/v3/transactions/{transaction_id}/verify`
    *   **Rationale:** Verifies the status on-demand when a user returns to the client application before the asynchronous webhook is resolved.
*   **`getSubscriptionPortalUrl`**
    *   **Change:** **Remove this function entirely.**
    *   **Rationale:** Flutterwave does not offer a customer-facing billing portal out-of-the-box. All cancellations must be initiated programmatically or handled via our custom user interface.

### Queries
*   **`getDonationConfig`**
    *   **Change:** Update to load pricing variant details from a new configuration table containing Flutterwave Payment Plan IDs (e.g. `flutterwavePlanMaps`) instead of `lemonSqueezyVariantMaps`.

### Webhook Mutations
*   **`handleOrderCreated` / `handleSubscriptionUpdated` / `handleSubscriptionFailed`**
    *   **Change:** Completely rewrite the JSON parsers to expect the Flutterwave event payloads instead of Lemon Squeezy.
    *   **Event Mapping:**
        *   `charge.completed` ➔ Completes both one-time payments and recurring billing charges.
        *   `subscription.cancelled` ➔ Updates the user subscription record to "cancelled" state.

### Internal Database helpers
*   Update functions like `createInitializedDonation`, `updateDonationCheckout`, and `completeDonation` to reference Flutterwave ID keys (e.g. `flutterwaveTransactionId`, `flutterwaveSubscriptionId`) rather than `lemonSqueezy*` keys.

---

## 2. What Stays the Same (No Changes)

*   **`recordDonationSkip`**
    *   Tracks analytics when a user skips a paywall. Since this process is internal, no external API changes are required.
*   **`markStaleDonationsAbandoned`**
    *   Cleans up stale initialized records older than 24 hours. A purely internal database routine.
*   **`getActiveSubscription`**
    *   Resolves the current logged-in user's monthly membership row. The logic stays the same, it will just filter using the new Flutterwave subscription identification field.

---

## 3. What Needs to Be Added (New Additions)

*   **`cancelSubscription` (Action)**
    *   **Why:** Since we can no longer redirect users to a hosted portal to manage their subscription, we must provide a "Cancel Subscription" button on the frontend profile screen that fires a Convex action targeting:
        `PUT https://api.flutterwave.com/v3/subscriptions/{subscription_id}/cancel`
*   **`verifyWebhookHash` (Helper)**
    *   **Why:** For security, you must compare incoming request headers against the webhook secret hash configured in your Flutterwave dashboard (`verif-hash` header) before running backend mutators.
