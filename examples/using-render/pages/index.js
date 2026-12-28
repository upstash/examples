import Head from "next/head";
import { Redis } from "@upstash/redis";
const redis = Redis.fromEnv();

export default function Home({ views }) {
  return (
    <main>
      <Head>
        <title>Next.js on Render with Upstash Redis</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>Next.js on Render with Upstash Redis</h1>
      <p className="muted">The server counts every view of this page in Redis.</p>

      <div className="card">
        <p className="big">{views.toLocaleString("en-US")}</p>
        <p className="muted">page views</p>
      </div>
    </main>
  );
}

export async function getServerSideProps(ctx) {
  // increment the views of the current path, INCR returns the new value
  const views = await redis.incr(ctx.resolvedUrl);
  return {
    props: { views },
  };
}
