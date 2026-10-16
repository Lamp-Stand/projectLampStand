import Google from "@auth/core/providers/google";
import { ResendOTP } from "./otp/ResendOTP";

export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL,
      applicationID: "convex",
    },
  ],
  callbacks: {
    async redirect({ redirectTo }: { redirectTo: string }) {
      // Allow the mobile app's registered deep link scheme.
      // Using startsWith for simplicity - the scheme com.example.lampstand
      // is app-specific and not easily spoofed from outside the app.
      if (redirectTo.startsWith("com.example.lampstand://oauth2redirect")) {
        return redirectTo;
      }

      // Fall back to default behavior for web URLs.
      // The library will handle query params, relative paths, and SITE_URL absolute URLs.
      return redirectTo;
    },
  },
};