"use client";
import { useEffect, useState } from "react";
import { checkRatelimit, RatelimitResponse } from "./ratelimit";
import { useCountdown } from "usehooks-ts";
import { differenceInSeconds } from "date-fns";
import CodeBlock from "@/components/codeblock";

export default function Home() {
  const [state, setState] = useState<RatelimitResponse>();
  const [loading, setLoading] = useState(false);

  const [count, { startCountdown, stopCountdown, resetCountdown }] = useCountdown({
    countStart: differenceInSeconds(new Date(state?.reset || new Date()), new Date()),
    intervalMs: 1000,
    countStop: 0,
  });

  // Function to handle the button click and make a new request
  const handleCheckRateLimit = async () => {
    stopCountdown();
    setLoading(true);

    const ratelimitResponse = await checkRatelimit();
    setState(ratelimitResponse);

    setLoading(false);
  };

  useEffect(() => {
    resetCountdown();
    startCountdown();
  }, [state]);

  const cells = [
    ["Success", state?.success.toString()],
    ["Limit", state?.limit],
    ["Remaining", state?.remaining],
    ["Reset", state && `${count}s`],
  ];

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Ratelimiting with Upstash Redis</h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        10 requests per 30 seconds for each IP address. See the{" "}
        <a className="underline" href="https://upstash.com/docs/redis/sdks/ratelimit-ts/gettingstarted">
          docs
        </a>
        , the{" "}
        <a className="underline" href="https://github.com/upstash/ratelimit-js">
          SDK
        </a>{" "}
        and the{" "}
        <a className="underline" href="https://github.com/upstash/examples/tree/main/examples/ratelimit-with-redis">
          source
        </a>
        .
      </p>

      <div className="mt-6 rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {cells.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-neutral-600 dark:text-neutral-400">{label}</dt>
              <dd className="text-xl font-medium tabular-nums">{value ?? "-"}</dd>
            </div>
          ))}
        </dl>
        <button
          onClick={handleCheckRateLimit}
          disabled={loading}
          className="mt-5 rounded-md bg-[#00C98D] px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-[#00b57f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C98D]"
        >
          Check Rate Limit
        </button>
      </div>

      <h2 className="mt-8 mb-3 font-medium">Code</h2>
      <CodeBlock>
        {`import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.fixedWindow(10, "30s"),
});

await ratelimit.limit(ip);
`}
      </CodeBlock>
    </main>
  );
}
