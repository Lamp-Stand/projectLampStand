import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";
import { ResendOTP } from "./otp/ResendOTP";

/**
 * Native app deep links that are allowed as post-sign-in redirect targets.
 *
 * Custom URL schemes are how a mobile OS hands the OAuth result back to the
 * installed app. Entries must be exact `scheme://host` pairs - the callback
 * below compares protocol and host (not a string prefix) so a value like
 * `com.example.lampstand://oauth2redirect.evil.com` or
 * `com.example.lampstand://oauth2redirect@evil.com` is rejected.
 *
 * NOTE: `com.example.lampstand` is the generic Android template prefix. Before
 * shipping, replace it with the app's real reverse-DNS application id
 * (e.g. `app.lampstand.mobile://oauth2redirect`) to avoid scheme collisions
 * with other apps.
 */
const ALLOWED_REDIRECT_ORIGINS = [
  "com.example.lampstand://oauth2redirect",
];

function isAllowedDeepLink(redirectTo: string): boolean {
  let candidate: URL;
  try {
    candidate = new URL(redirectTo);
  } catch {
    return false;
  }
  return ALLOWED_REDIRECT_ORIGINS.some((origin) => {
    const allowed = new URL(origin);
    return (
      candidate.protocol === allowed.protocol && candidate.host === allowed.host
    );
  });
}

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Google, ResendOTP],
  session: {
    totalDurationMs: 1000 * 60 * 60 * 24 * 365,
    inactiveDurationMs: 1000 * 60 * 60 * 24 * 365,
  },
  callbacks: {
    async redirect({ redirectTo }) {
      const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");

      // Preserve the library's safe defaults for the web app: query params,
      // relative paths, and absolute URLs on the site's own origin.
      if (redirectTo.startsWith("?") || redirectTo.startsWith("/")) {
        return `${siteUrl}${redirectTo}`;
      }
      if (siteUrl && redirectTo.startsWith(siteUrl)) {
        const after = redirectTo[siteUrl.length];
        if (after === undefined || after === "?" || after === "/") {
          return redirectTo;
        }
      }

      // Allow the mobile app's registered deep link.
      if (isAllowedDeepLink(redirectTo)) {
        return redirectTo;
      }

      throw new Error(
        `Invalid \`redirectTo\` ${redirectTo} for configured SITE_URL: ${siteUrl}`,
      );
    },
  },
});
