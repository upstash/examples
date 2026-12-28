import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Header } from "./components/header";
import { NoticeProvider } from "./components/notice";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShopStash",
  description: "A shop with Clerk, Upstash Redis, QStash and Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 font-sans text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <ClerkProvider afterSignOutUrl="/">
          <NoticeProvider>
            <Header />
            <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">{children}</main>
          </NoticeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
