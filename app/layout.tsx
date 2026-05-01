import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lampstand",
  description: "Lampstand - A place for the saints to gather and worship",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#fcfcfc]">
        {/* Main content — padded so it never hides behind the nav bar */}
        <main
          className="pb-[63px]"
          style={{ paddingBottom: "calc(63px + env(safe-area-inset-bottom))" }}
        >
          {children}
        </main>

        {/* <BottomNav /> */}
      </body>
    </html>
  );
}
