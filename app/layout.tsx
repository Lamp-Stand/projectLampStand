import type { Metadata } from "next";
import { Inter, Roboto } from "next/font/google";
import BottomNav from "@/components/navigation/BottomNav";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lampstand",
  description: "Your spiritual growth companion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${roboto.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#fcfcfc]">
        {/* Main content — padded so it never hides behind the nav bar */}
        <main className="pb-[63px]" style={{ paddingBottom: 'calc(63px + env(safe-area-inset-bottom))' }}>
          {children}
        </main>

        <BottomNav />
      </body>
    </html>
  );
}
