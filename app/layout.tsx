import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import InstallPrompt from "@/components/shared/InstallPrompt";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "Lampstand",
  description: "Lampstand - A place for the saints to gather and worship",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Lampstand",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ConvexAuthNextjsServerProvider>
      <html lang="en" className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full bg-background">
          <ConvexClientProvider>
            {/* Main content — padded so it never hides behind the nav bar */}
            {/* <main
              className="pb-[63px]"
              style={{ paddingBottom: "calc(63px + env(safe-area-inset-bottom))" }}
            > */}
              {children}
            {/* </main> */}

            {/* <BottomNav /> */}
            <InstallPrompt />
          </ConvexClientProvider>
        </body>
      </html>
    </ConvexAuthNextjsServerProvider>
  );
}
