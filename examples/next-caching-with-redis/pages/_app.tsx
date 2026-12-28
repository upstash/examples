import "@/styles/globals.css";

import type { AppProps } from "next/app";
import Head from "next/head";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Head>
        <title>Covid Tracker</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1 className="text-2xl font-semibold">Covid Tracker</h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        The 10 countries with the most cases, cached in Redis for a minute. Read{" "}
        <a className="underline" href="https://upstash.com/blog/nextjs-caching-with-redis">
          the blog post
        </a>{" "}
        or{" "}
        <a
          className="underline"
          href="https://github.com/upstash/examples/tree/main/examples/next-caching-with-redis"
        >
          the source
        </a>
        .
      </p>

      <Component {...pageProps} />
    </main>
  );
}

export default MyApp;
