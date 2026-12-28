import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QStash Health Check",
  description: "Created using QStash and Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 font-sans text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}
