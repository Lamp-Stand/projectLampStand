import { Email } from "@convex-dev/auth/providers/Email";
import { Resend as ResendAPI } from "resend";
import { RandomReader, generateRandomString } from "@oslojs/crypto/random";

/**
 * Custom Resend OTP provider.
 * Generates a 4-digit numeric code to match the existing UI (4 input boxes).
 * Code is valid for 15 minutes.
 *
 * ── DEV NOTE ────────────────────────────────────────────────────────────────
 * Resend's sandbox (onboarding@resend.dev) only delivers to the account
 * owner's email address. Until a custom domain is verified at resend.com/domains,
 * all OTPs are redirected to AUTH_DEV_EMAIL_REDIRECT (set in Convex env vars).
 *
 * To get your OTP code when testing with a non-owner email:
 *   1. Open the Convex dashboard → your deployment → Logs
 *   2. Look for a log line: [OTP] → <your@email.com> | code: XXXX
 *   3. Enter that code in the app
 *
 * In production (once a domain is verified), set AUTH_DEV_EMAIL_REDIRECT=""
 * and update the `from` address below — the redirect logic will be skipped.
 * ────────────────────────────────────────────────────────────────────────────
 */

// Validate that the Resend API key is configured
if (!process.env.AUTH_RESEND_KEY) {
  throw new Error(
    "Missing AUTH_RESEND_KEY environment variable. " +
    "Set it with: npx convex env set AUTH_RESEND_KEY re_your_key\n" +
    "Get your API key from: https://resend.com/api-keys"
  );
}

export const ResendOTP = Email({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY,
  maxAge: 60 * 15, // 15 minutes

  async generateVerificationToken() {
    const random: RandomReader = {
      read(bytes) {
        crypto.getRandomValues(bytes as any);
      },
    };
    // 4 digits to match the 4-box OTP UI
    return generateRandomString(random, "0123456789", 4);
  },

  async sendVerificationRequest({ identifier: email, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);

    // In sandbox/dev mode, log where the code would go if domain was verified
    const devRedirect = process.env.AUTH_DEV_EMAIL_REDIRECT;
    const isRedirecting = devRedirect && devRedirect !== email;

    if (isRedirecting) {
      // Visible in Convex dashboard → Logs so any team member can retrieve their code
      console.log(`[OTP] → ${email} | code: ${token} (intended: ${devRedirect})`);
    }

    // Always send to the user's email - Resend sandbox will deliver to account owner
    const { error } = await resend.emails.send({
      from: "LampStand <onboarding@resend.dev>",
      to: [email],
      subject: isRedirecting
        ? `[DEV] OTP for ${email} — code: ${token}`
        : "Your LampStand verification code",
      text: isRedirecting
        ? `[DEV MODE]\n\nThis OTP was requested for: ${email}\nCode: ${token}\n\nResend will deliver this to your verified account owner email.\n\nExpires in 15 minutes.`
        : `Your verification code is: ${token}\n\nThis code expires in 15 minutes. Do not share it with anyone.`,
    });

    if (error) {
      throw new Error(JSON.stringify(error));
    }
  },
});
