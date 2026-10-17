import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";
import { ResendOTP } from "./otp/ResendOTP";

/**
 * Native app deep links allowed as post-sign-in redirect targets.
 *
 * A custom URL scheme is how a mobile OS hands the OAuth result back to the
 * installed app. Convex Auth's default guard only permits `SITE_URL`-relative
 * and `SITE_URL`-absolute URLs, so it rejects these.
 *
 * Entries must be EXACT `scheme://host` pairs. Matching compares `protocol`
 * and `host` from a parsed URL rather than doing a string prefix check, so
 * lookalikes such as `com.example.lampstand://oauth2redirect.evil.com` and
 * `com.example.lampstand://oauth2redirect@evil.com` are rejected.
 *
 * NOTE: `com.example.lampstand` is the generic Android Studio template prefix,
 * not a real application id. Before shipping, replace it with the app's actual
 * reverse-DNS id to avoid a scheme collision / hijack risk.
 */
const ALLOWED_DEEP_LINK_ORIGINS = ["com.example.lampstand://oauth2redirect"];

function isAllowedDeepLink(redirectTo: string): boolean {
  let candidate: URL;
  try {
    candidate = new URL(redirectTo);
  } catch {
    return false;
  }
  return ALLOWED_DEEP_LINK_ORIGINS.some((origin) => {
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
      const siteUrl = (process.env.SITE_URL ?? "").replace(/\/$/, "");

      // 1. The native app's registered deep link.
      if (isAllowedDeepLink(redirectTo)) {
        return redirectTo;
      }

      // 2. Convex Auth's default rules, preserved verbatim so the web app
      //    behaves exactly as it did before this callback existed.
      if (redirectTo.startsWith("?") || redirectTo.startsWith("/")) {
        return `${siteUrl}${redirectTo}`;
      }
      if (siteUrl && redirectTo.startsWith(siteUrl)) {
        const after = redirectTo[siteUrl.length];
        if (after === undefined || after === "?" || after === "/") {
          return redirectTo;
        }
      }

      // 3. Fail closed: everything else is rejected, exactly as before.
      throw new Error(
        `Invalid \`redirectTo\` ${redirectTo} for configured SITE_URL: ${siteUrl}`,
      );
    },
  },
});
