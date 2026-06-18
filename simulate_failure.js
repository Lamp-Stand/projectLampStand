/* eslint-disable */
const crypto = require('crypto');

async function main() {
  const subscriptionId = process.argv[2];
  if (!subscriptionId) {
    console.error("❌ Please provide a Lemon Squeezy Subscription ID as an argument!");
    console.error("Usage: node simulate_failure.js <subscription_id>");
    process.exit(1);
  }

  // Mock payload for a subscription payment failure
  const payload = JSON.stringify({
    meta: {
      event_name: "subscription_payment_failed"
    },
    data: {
      type: "subscription-invoices",
      attributes: {
        subscription_id: subscriptionId
      }
    }
  });

  // The secret we found in your local environment
  const secret = "my_local_test_secret_123";
  
  // Generate the HMAC SHA256 signature just like Lemon Squeezy does
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  const signature = hmac.digest('hex');

  console.log(`Sending mock webhook for subscription ID: ${subscriptionId}...`);

  // Send the POST request to your local Convex HTTP action
  const res = await fetch("http://127.0.0.1:3211/lemon-squeezy-webhook", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Signature": signature
    },
    body: payload
  });

  console.log("Response Status:", res.status);
  const text = await res.text();
  console.log("Response Body:", text || "(empty)");
  
  if (res.status === 200) {
    console.log("✅ Webhook sent successfully! Check your Convex Dashboard to see the failureReason field update.");
  }
}

main();
