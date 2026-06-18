# Walkthrough: Flutterwave Payment Migration

This walkthrough details the changes made to migrate the LampStand payment backend from Lemon Squeezy to Flutterwave.

## Summary of Changes

### 1. Database Schema
*   **File:** [schema.ts](file:///home/izk/Documents/LampStand/frontend/convex/schema.ts)
*   **Changes:**
    *   Updated the `donations` table `provider` field to support both `lemon_squeezy` and `flutterwave` options.
    *   Made the Lemon Squeezy parameters optional and introduced new tracking fields: `flutterwaveTransactionId`, `flutterwaveRef`, `flutterwavePlanId`, `flutterwaveSubscriptionId`, `flutterwaveCheckoutUrl`, `flutterwaveCheckoutId`, and `flutterwaveCustomerId`.
    *   Added two database indexes to `donations` table: `by_flutterwaveSubscriptionId` and `by_flutterwaveRef`.
    *   Created the new `flutterwavePlanMaps` table mapping currencies and donation types to Flutterwave plan configurations.

### 2. Donations API
*   **File:** [donations.ts](file:///home/izk/Documents/LampStand/frontend/convex/donations.ts)
*   **Changes:**
    *   All Lemon Squeezy helper keys, API actions, and internal mutators have been preserved but fully commented out for reference or rollback.
    *   Implemented `getFlutterwaveSecretKey` to fetch `FLUTTERWAVE_SECRET_KEY` from the env variables.
    *   Added new `initializeOneTimeDonation` and `initializeMonthlyDonation` actions connecting to Flutterwave standard checkout (`https://api.flutterwave.com/v3/payments`).
    *   Implemented `verifyDonationByTransactionId` using Flutterwave's verify transaction endpoint (`https://api.flutterwave.com/v3/transactions/{transaction_id}/verify`).
    *   Implemented programmatic `cancelSubscription` via the `PUT /subscriptions/{id}/cancel` API since Flutterwave does not offer a default customer portal.
    *   Added query helpers `getFlutterwavePwywPlan` and `getFlutterwaveSubscriptionPlan` to load price mappings from `flutterwavePlanMaps`.
    *   Added database mutators `createInitializedDonationFlutterwave`, `updateDonationCheckoutFlutterwave`, `completeDonationFlutterwave`, `failDonationFlutterwave`, `handleFlutterwavePaymentCompleted`, and `handleFlutterwaveSubscriptionCancelled`.
    *   Updated the `getActiveSubscription` query to seamlessly handle active subscription rows from either provider.

### 3. Webhooks & HTTP Router
*   **Files:** 
    *   [webhook.ts](file:///home/izk/Documents/LampStand/frontend/convex/webhook.ts)
    *   [http.ts](file:///home/izk/Documents/LampStand/frontend/convex/http.ts)
*   **Changes:**
    *   Commented out the entire `lemonSqueezyWebhook` code block.
    *   Implemented `flutterwaveWebhook` that validates incoming request signatures against the configured `FLUTTERWAVE_WEBHOOK_SECRET` hash from the request headers (`verif-hash`).
    *   Parses standard `charge.completed` and `subscription.cancelled` payloads and dispatches internal database status updates.
    *   Mapped path `/flutterwave-webhook` in `http.ts` and commented out `/lemon-squeezy-webhook`.

### 4. Seed Scripts
*   **File:** [seed.ts](file:///home/izk/Documents/LampStand/frontend/convex/seed.ts)
*   **Changes:**
    *   Added a new `seedFlutterwavePlans` mutation that wipes and seeds default one-time and monthly price tiers for both NGN and USD inside the `flutterwavePlanMaps` table.

---

## Developer Verification Guide

To verify the integration locally, developers must:

1.  **Set Environment Variables:**
    Ensure these keys are configured on your local Convex deployment:
    ```bash
    npx convex env set FLUTTERWAVE_SECRET_KEY "FLWSECK_TEST-your-test-key"
    npx convex env set FLUTTERWAVE_WEBHOOK_SECRET "your-custom-webhook-hash"
    ```

2.  **Seed Pricing Plans:**
    Run the new seed mutation to populate the pricing plans:
    ```bash
    npx convex run seed:seedFlutterwavePlans
    ```

3.  **Test Checkout URL Generation:**
    Verify you can generate payment checkout links:
    ```bash
    # Test one-time checkout link generation
    npx convex run donations:initializeOneTimeDonation '{ "currency": "NGN", "amountMinor": 250000, "triggerContext": "profile_tab", "returnUrl": "http://localhost:3000/donation-success" }'
    ```

4.  **Test Transaction Verification:**
    Verify a mock payment status:
    ```bash
    npx convex run donations:verifyDonationByTransactionId '{ "transactionId": "mock-transaction-id" }'
    ```
