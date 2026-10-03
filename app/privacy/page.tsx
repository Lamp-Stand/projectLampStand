import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Lampstand",
  description: "Privacy Policy for Lampstand spiritual formation app.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12 text-gray-800">
      <Link href="/" className="text-sm font-semibold text-primary hover:underline">
        &larr; Back to Lampstand
      </Link>
      <h1 className="text-3xl font-bold text-primary mt-6 mb-4">Privacy Policy</h1>
      <p className="text-sm text-gray-500 mb-8">Effective Date: October 3, 2026</p>

      <section className="space-y-6 text-sm leading-relaxed">
        <p>
          At <strong>Lampstand</strong>, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your information when you use our application.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">1. Information We Collect</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Account Information:</strong> When you sign in with Google or Email, we collect your name, email address, and profile picture.</li>
          <li><strong>Formation Data:</strong> Preferences, spiritual season selections, and daily progress data you provide to personalize your experience.</li>
        </ul>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">2. How We Use Information</h2>
        <p>
          We use your data solely to provide, personalize, and improve the Lampstand experience, deliver daily session reminders, and manage your account. We never sell your personal data.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">3. Data Security & Storage</h2>
        <p>
          Your data is stored securely using industry-standard backend infrastructure (Convex) and authenticated via encrypted OAuth / session tokens.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">4. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us at <a href="mailto:lampstand26@gmail.com" className="text-primary underline">lampstand26@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
