import type { Metadata } from "next";
import { Inter } from "next/font/google";
import SessionProvider from "@/components/providers/SessionProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "WORKS LABS — Digital Products",
    template: "%s | WORKS LABS",
  },
  description:
    "Premium digital products — game scripts, bots, mods and more. Instant delivery after purchase.",
  keywords: ["game scripts", "fivem scripts", "roblox scripts", "discord bots", "digital products"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "WORKS LABS",
    title: "WORKS LABS — Digital Products",
    description: "Premium digital products — instant delivery after purchase.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WORKS LABS",
    description: "Premium digital products — instant delivery after purchase.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
