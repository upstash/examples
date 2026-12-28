import { headers } from "next/headers";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.fixedWindow(10, "60s"),
});

export default async function Home() {
  // Vercel overwrites this header. If you host the app elsewhere, a client can send any value, unless your reverse proxy sets it.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  const { success, limit, remaining, reset } = await ratelimit.limit(ip);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">@upstash/ratelimit + Upstash Redis</h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        Every page view counts: 10 are allowed per minute for each IP address. Check out{" "}
        <a
          className="underline"
          href="https://github.com/upstash/examples/tree/main/examples/ratelimit-with-vercel-marketplace"
        >
          the source
        </a>
        .
      </p>

      <div className="mt-6 rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <p className="font-medium">
          {success ? "Your request was allowed" : "You have reached the limit, please come back later"}
        </p>
        <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-2 text-sm [&_dt]:text-neutral-600 dark:[&_dt]:text-neutral-400">
          <dt>Success</dt>
          <dd>{success.toString()}</dd>
          <dt>Limit</dt>
          <dd>{limit}</dd>
          <dt>Remaining</dt>
          <dd>{remaining}</dd>
          <dt>Reset</dt>
          <dd>{new Date(reset).toUTCString()}</dd>
        </dl>
      </div>
    </main>
  );
}
