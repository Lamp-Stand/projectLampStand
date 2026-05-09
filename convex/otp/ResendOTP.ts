import { Email } from "@convex-dev/auth/providers/Email";
import { Resend as ResendAPI } from "resend";
import { RandomReader, generateRandomString } from "@oslojs/crypto/random";

/**
 * Custom Resend OTP provider.
 * Generates a 4-digit numeric code to match the existing UI (4 input boxes).
 * Code is valid for 15 minutes.
 */
export const ResendOTP = Email({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY,
  maxAge: 60 * 15, // 15 minutes

  async generateVerificationToken() {
    const random: RandomReader = {
      read(bytes) {
        crypto.getRandomValues(bytes);
      },
    };
    // 4 digits to match the 4-box OTP UI
    return generateRandomString(random, "0123456789", 4);
  },

  async sendVerificationRequest({ identifier: email, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);

    const { error } = await resend.emails.send({
      from: "LampStand <onboarding@resend.dev>",
      to: [email],
      subject: "Your LampStand verification code",
      text: `Your verification code is: ${token}\n\nThis code expires in 15 minutes. Do not share it with anyone.`,
    });

    if (error) {
      throw new Error(JSON.stringify(error));
    }
  },
});
