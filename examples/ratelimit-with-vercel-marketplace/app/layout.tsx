import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ratelimit with the Vercel Marketplace",
  description: "Rate limiting with @upstash/ratelimit and Upstash Redis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 text-neutral-950 antialiased dark:bg-neutral-950 dark:text-neutral-50">{children}</body>
    </html>
  );
}
