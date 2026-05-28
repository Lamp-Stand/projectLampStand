import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

export const lemonSqueezyWebhook = httpAction(async (ctx, req) => {
  const signature = req.headers.get("X-Signature");
  if (!signature) {
    return new Response("Missing signature", { status: 400 });
  }

  const rawBody = await req.text();
  let body;
  try {
    body = JSON.parse(rawBody);
  } catch (e) {
    return new Response("Invalid JSON", { status: 400 });
  }

  let isValid = false;
  const secrets = [
    process.env.LEMON_SQUEEZY_WEBHOOK_SECRET_USD,
    process.env.LEMON_SQUEEZY_WEBHOOK_SECRET_NGN
  ];

  const encoder = new TextEncoder();

  for (const s of secrets) {
    if (!s) continue;
    
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(s),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    
    const signatureBytes = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(rawBody)
    );
    
    const digestHex = Array.from(new Uint8Array(signatureBytes))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
      
    if (digestHex === signature) {
      isValid = true;
      break;
    }
  }

  if (!isValid) {
    return new Response("Invalid signature", { status: 400 });
  }

  const eventName = body.meta?.event_name;
  const donationId = body.meta?.custom_data?.donationId;

  if (eventName === "order_created") {
    const status = body.data?.attributes?.status;
    const orderId = body.data?.id;
    if (status === "paid" && donationId) {
      await ctx.runMutation(internal.donations.handleOrderCreated, {
        donationId: donationId as any,
        orderId: orderId.toString(),
      });
    }
  } else if (eventName === "subscription_created") {
    const status = body.data?.attributes?.status;
    const subscriptionId = body.data?.id;
    if (donationId) {
      await ctx.runMutation(internal.donations.handleSubscriptionCreated, {
        donationId: donationId as any,
        subscriptionId: subscriptionId.toString(),
        isPaid: status === "active" || status === "past_due" || status === "active" ? true : false,
      });
    }
  } else if (eventName === "subscription_payment_failed") {
    const subscriptionId = body.data?.attributes?.subscription_id;
    if (subscriptionId) {
       await ctx.runMutation(internal.donations.handleSubscriptionFailed, {
         subscriptionId: subscriptionId.toString(),
       });
    }
  }

  return new Response("OK", { status: 200 });
});
