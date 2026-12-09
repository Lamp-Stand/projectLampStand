import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { flutterwaveWebhook } from "./webhook";
import { getPaths, publishSession } from "./studioPublish";
// import { lemonSqueezyWebhook } from "./webhook";

const http = httpRouter();

// Register all Convex Auth HTTP routes (token refresh, sign-out, OAuth callbacks, etc.)
auth.addHttpRoutes(http);

http.route({
  path: "/flutterwave-webhook",
  method: "POST",
  handler: flutterwaveWebhook,
});

// Lampstand Studio publishing (see convex/studioPublish.ts)
http.route({ path: "/studio/paths", method: "GET", handler: getPaths });
http.route({ path: "/studio/publish", method: "POST", handler: publishSession });

/*
http.route({
  path: "/lemon-squeezy-webhook",
  method: "POST",
  handler: lemonSqueezyWebhook,
});
*/

export default http;
