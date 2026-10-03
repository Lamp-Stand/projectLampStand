import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Lampstand",
  description: "Terms of Service for Lampstand spiritual formation app.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12 text-gray-800">
      <Link href="/" className="text-sm font-semibold text-primary hover:underline">
        &larr; Back to Lampstand
      </Link>
      <h1 className="text-3xl font-bold text-primary mt-6 mb-4">Terms of Service</h1>
      <p className="text-sm text-gray-500 mb-8">Effective Date: October 3, 2026</p>

      <section className="space-y-6 text-sm leading-relaxed">
        <p>
          Welcome to <strong>Lampstand</strong>. By accessing or using our application, you agree to be bound by these Terms of Service.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">1. Acceptance of Terms</h2>
        <p>
          By creating an account or using Lampstand, you agree to comply with these terms and applicable laws. If you do not agree, please do not use the app.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">2. Use of Service</h2>
        <p>
          Lampstand provides spiritual formation paths and content. You agree to use the service for personal, non-commercial purposes and not to misuse or attempt unauthorized access to our systems.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">3. Account Responsibility</h2>
        <p>
          You are responsible for maintaining the security of your account authentication methods and for all activities that occur under your account.
        </p>

        <h2 className="text-lg font-semibold text-gray-900 mt-6">4. Contact Us</h2>
        <p>
          For questions regarding these Terms, contact us at <a href="mailto:lampstand26@gmail.com" className="text-primary underline">lampstand26@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
