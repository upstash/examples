import { Dashboard } from "./components/Dashboard";
import { getHealthcheck, getSessionToken } from "./libs/healthcheck";
import { muted } from "./styles";

export default async function Home() {
  const sessionToken = await getSessionToken();
  const healthcheck = sessionToken ? await getHealthcheck(sessionToken) : null;

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-12">
      <header>
        <h1 className="text-2xl font-semibold">Health Check</h1>
        <p className={`mt-1 ${muted}`}>
          QStash calls this app on a schedule. Every call pings your URL and stores the latency in Upstash Redis.
        </p>
      </header>
      {/* The schedule id contains the session token, so it stays on the server */}
      <Dashboard healthcheck={healthcheck && { url: healthcheck.url, schedule: healthcheck.schedule }} />
      <p className={muted}>
        <a
          className="underline"
          href="https://github.com/upstash/examples/tree/main/examples/healthcheck-qstash"
        >
          Source code on GitHub
        </a>
      </p>
    </main>
  );
}
