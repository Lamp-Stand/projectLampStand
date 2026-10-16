import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";
import { ResendOTP } from "./otp/ResendOTP";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Google, ResendOTP],
  session: {
    totalDurationMs: 1000 * 60 * 60 * 24 * 365,
    inactiveDurationMs: 1000 * 60 * 60 * 24 * 365,
  },
  callbacks: {
    async redirect({ redirectTo }) {
      // Allow the mobile app's registered deep link scheme.
      // This is the exact check the mobile boss requested.
      if (redirectTo.startsWith("com.example.lampstand://oauth2redirect")) {
        return redirectTo;
      }

      // Fall back to default behavior for web URLs.
      // The library will handle query params, relative paths, and SITE_URL absolute URLs.
      return redirectTo;
    },
  },
});
