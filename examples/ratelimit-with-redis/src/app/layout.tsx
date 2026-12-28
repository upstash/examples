import type { Metadata } from "next";
import "./globals.css";
import "prismjs/themes/prism-tomorrow.css";

export const metadata: Metadata = {
  title: "Ratelimiting with Upstash Redis",
  description: "Rate limiting in Next.js with @upstash/ratelimit",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 text-neutral-950 antialiased dark:bg-neutral-950 dark:text-neutral-50">{children}</body>
    </html>
  );
}
