To implement the **Donations (System 5)** subsystem, you will need to overhaul the existing Paystack-based schema stub and integrate **Lemon Squeezy** using a dual-store architecture (USD for international users, NGN for Nigerian users). 

Here is the exact blueprint of what is needed to proceed with this integration, mapped out into clear steps:

---

### **1. Lemon Squeezy Store Configuration (Prerequisites)**
Before writing backend code, you must configure two separate stores in your Lemon Squeezy dashboard:
* **USD Store (`lampstand-usd`)**:
  * Create one Pay What You Want (PWYW) product for one-time contributions (Min: $1.00, Suggested: $15.00).
  * Create one subscription product with three fixed variants ($3/month, $7/month, $15/month).
* **NGN Store (`lampstand-ngn`)**:
  * Create one PWYW product for one-time contributions (Min: ₦1,000, Suggested: ₦21,000).
  * Create one subscription product with three fixed variants (₦4,000/month, ₦10,000/month, ₦21,000/month).
* **Signing Secrets & API Keys**: Retrieve the variant IDs, store IDs, and Webhook Signing Secrets for both stores.

---

### **2. Overhaul the Database Schema (`convex/schema.ts`)**
The current database schema uses deprecated Paystack definitions. You must replace them with Lemon Squeezy entities and indexes:

* **Delete tables**: `paystackCustomerMaps` and `paystackPlanMaps`.
* **Add tables**:
  * **`donationSkips`**: Tracks when a user taps "Maybe later" to analyze drop-off rates versus active support.
    * *Fields*: `userId`, `pathId` (optional), `triggerContext`, `pathDebriefQ1Response` (optional), `spiritualSeason`, `skippedAt` (number).
  * **`lemonSqueezyCustomerMaps`**: Maps a Lampstand user to a Lemon Squeezy customer record per store.
    * *Fields*: `userId`, `lemonSqueezyStoreId`, `lemonSqueezyCustomerId`, `email`, `createdAt`, `updatedAt` (numbers).
  * **`lemonSqueezyVariantMaps`**: Relates tier keys (e.g., `monthly_3`, `one_time_5`) to dynamic variant IDs in each store.
    * *Fields*: `storeId`, `currency` (`"USD"` | `"NGN"`), `donationType` (`"one_time"` | `"monthly"`), `tierKey`, `amountMinor` (cents/kobo), `displayLabel`, `lemonSqueezyVariantId`, `isActive` (boolean), `createdAt` (number).
* **Modify `donations` Table**: Overhaul the existing table to use Lemon Squeezy fields:
  ```typescript
  donations: defineTable({
    userId: v.id("users"),
    pathId: v.optional(v.id("paths")),
    triggerContext: v.string(), // "post_debrief" | "profile_tab"
    currency: v.string(), // "USD" | "NGN"
    amountMinor: v.number(), // minor units: cents or kobo
    donationType: v.string(), // "one_time" | "monthly"
    displayAmountLabel: v.string(),
    pathDebriefQ1Response: v.optional(v.string()), // copied for analytics at write-time
    spiritualSeason: v.optional(v.string()), // copied for analytics at write-time
    provider: v.literal("lemon_squeezy"),
    lemonSqueezyStoreId: v.string(),
    lemonSqueezyVariantId: v.string(),
    lemonSqueezyCheckoutId: v.string(),
    lemonSqueezyCheckoutUrl: v.optional(v.string()),
    lemonSqueezyOrderId: v.optional(v.string()),
    lemonSqueezySubscriptionId: v.optional(v.string()),
    lemonSqueezyCustomerId: v.optional(v.string()),
    paymentChannel: v.optional(v.string()),
    status: v.string(), // "initialized" | "pending_verification" | "completed" | "failed" | "abandoned"
    failureReason: v.optional(v.string()),
    initializedAt: v.number(),
    verifiedAt: v.optional(v.number()),
    lastWebhookEventAt: v.optional(v.number()),
  })
  .index("by_userId", ["userId"])
  .index("by_orderId", ["lemonSqueezyOrderId"])
  .index("by_subscriptionId", ["lemonSqueezySubscriptionId"])
  .index("by_status", ["status"])
  ```

---

### **3. Set Convex Environment Variables**
Configure these variables in your Convex deployment settings:
* `LEMON_SQUEEZY_API_KEY_USD` & `LEMON_SQUEEZY_API_KEY_NGN`
* `LEMON_SQUEEZY_WEBHOOK_SECRET_USD` & `LEMON_SQUEEZY_WEBHOOK_SECRET_NGN`

---

### **4. Implement Mutations & Queries (`convex/donations.ts`)**
Create a new backend file [donations.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/donations.ts) with the following serverless functions:
* **`initializeOneTimeDonation`**: 
  * Enforces minimums ($1.00 / ₦1,000) using integer cents/kobo (`amountMinor`).
  * Creates a local `donations` record with status `"initialized"`.
  * Calls the Lemon Squeezy `POST /v1/checkouts` API to register custom price, embedding analytics metadata (`donationId`, `userId`, `spiritualSeason`) inside `checkout_data.custom`.
  * Returns the hosted checkout URL and internal `donationId`.
* **`initializeMonthlyDonation`**: Resolves the correct variant ID from `lemonSqueezyVariantMaps` by store and tier, initializes the record, calls Lemon Squeezy, and returns the checkout URL.
* **`recordDonationSkip`**: Records explicit `"Maybe later"` selections in `donationSkips`.
* **`verifyDonationByOrderId`**: Reconciles payment states in case webhook delivery is delayed.
* **`getDonationConfig`**: Returns active presets and currencies based on client geolocation.
* **`markStaleDonationsAbandoned`**: Scheduled mutation to transition initialized checkouts older than 24 hours to `"abandoned"`.

---

### **5. Expose the HTTP Webhook Action (`convex/http.ts`)**
Register a `/lemon-squeezy-webhook` HTTP action endpoint to process real-time transaction updates from Lemon Squeezy:
* **Signature Verification**: Verifies incoming `X-Signature` using HMAC-SHA256 against your webhook secret. It must route validation to either the NGN or USD secret by reading the store ID or custom metadata in the request.
* **State Updates**:
  * **`order_created`**: Reconciles success (`"paid"`) and marks the one-time or first-subscription payment `"completed"`.
  * **`subscription_created`**: Associates and records the `lemonSqueezySubscriptionId`.
  * **`subscription_payment_failed`**: Marks recurring renewals as `"failed"`.
* **Deduplication**: Webhooks must run idempotently to avoid duplicating analytics events or metrics.

---

### **6. Build the Frontend Checkout Flow (`app/paths/[id]/support`)**
Create the UI elements to complete the flow:
* Geolocate the user's IP (or preference) to load NGN versus USD configurations.
* Render a calm, dual-track ("One-Time Gift" and "Monthly Support") selection screen.
* Call the initialization mutations to retrieve the checkout URL.
* Open the checkout overlay using Lemon Squeezy's `LemonSqueezy.Url.Open(checkoutUrl)`.
* Provide a clear "Maybe later" option that triggers `recordDonationSkip` and redirects the user home.