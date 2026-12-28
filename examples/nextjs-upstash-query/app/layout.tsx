import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "@upstash/query with Next.js",
  description: "Filter Redis data with secondary indexes and server components",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 font-sans text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {children}
      </body>
    </html>
  )
}
