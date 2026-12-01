import { serve as serveNode } from "@hono/node-server";
import { Hono } from "hono";
import { Client, type StepError, type WorkflowRunLog } from "@upstash/workflow";
import { serve } from "@upstash/workflow/hono";
import { page } from "./page.js";

const port = Number(process.env.PORT || 3000);

// Public URL of this app. QStash calls it back for every step.
const baseUrl = (
  process.env.APP_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : `http://localhost:${port}`)
).replace(/\/$/, "");

if (baseUrl.startsWith("http://localhost") && !process.env.QSTASH_URL) {
  console.warn(
    "Warning: QStash cannot reach localhost. Generate a public domain on Railway or set APP_URL.",
  );
}

const sleepSeconds = Number(process.env.SLEEP_SECONDS) || 10;

for (const name of ["QSTASH_TOKEN", "QSTASH_CURRENT_SIGNING_KEY", "QSTASH_NEXT_SIGNING_KEY"]) {
  if (!process.env[name]) {
    console.error(`Missing environment variable ${name}`);
    process.exit(1);
  }
}

const client = new Client({ token: process.env.QSTASH_TOKEN! });

type OnboardPayload = { email: string };

const app = new Hono();

app.get("/", (c) => c.html(page));
app.get("/health", (c) => c.json({ ok: true }));

// The workflow. QStash calls this endpoint once per step, and the SDK
// verifies each request with QSTASH_CURRENT_SIGNING_KEY / QSTASH_NEXT_SIGNING_KEY.
app.post(
  "/api/workflow",
  serve<OnboardPayload>(
    async (context) => {
      const { email } = context.requestPayload;

      const user = await context.run("create-user", () => ({
        id: `user_${crypto.randomUUID().slice(0, 8)}`,
        email,
      }));

      // Durable sleep: no server is kept busy while the run waits.
      await context.sleep("wait-before-welcome", sleepSeconds);

      // QStash makes this HTTP call and retries it when it fails.
      const profile = await context.call<{ plan: string }>("fetch-profile", {
        url: `${baseUrl}/api/flaky-profile?user=${user.id}`,
        method: "GET",
        retries: 3,
        retryDelay: "2000",
      });

      return await context.run("send-welcome-email", () => {
        if (profile.status !== 200) {
          return `Profile service failed with ${profile.status}, no email sent to ${user.email}`;
        }
        // Replace this with a real email provider.
        console.log(`Welcome email sent to ${user.email} (plan: ${profile.body.plan})`);
        return `Welcome email sent to ${user.email} (plan: ${profile.body.plan})`;
      });
    },
    { baseUrl },
  ),
);

// A stand-in for an unreliable third-party API. It fails the first request
// for each user, so you can watch QStash retry the context.call step.
const seen = new Set<string>();
app.get("/api/flaky-profile", (c) => {
  const user = (c.req.query("user") ?? "").slice(0, 64);
  if (!seen.has(user)) {
    if (seen.size > 1000) seen.clear();
    seen.add(user);
    console.log(`flaky-profile: failing the first request for ${user}`);
    return c.json({ error: "temporarily unavailable" }, 503);
  }
  seen.delete(user);
  return c.json({ plan: "free" });
});

app.post("/api/onboard", async (c) => {
  const body = await c.req.json<{ email?: unknown }>().catch(() => ({}) as { email?: unknown });
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^\s@]{1,64}@[^\s@]{1,255}$/.test(email)) {
    return c.json({ error: "Send a JSON body like {\"email\": \"ada@example.com\"}" }, 400);
  }
  const { workflowRunId } = await client.trigger({
    url: `${baseUrl}/api/workflow`,
    body: { email },
  });
  return c.json({ workflowRunId });
});

app.get("/api/runs/:id", async (c) => {
  const id = c.req.param("id");
  if (!/^wfr_[\w-]{1,128}$/.test(id)) {
    return c.json({ error: "Invalid workflowRunId" }, 400);
  }
  const { runs } = await client.logs({ filter: { workflowRunId: id } });
  const run = runs[0];
  if (!run) return c.json({ state: "PENDING", steps: [] });
  return c.json(summarize(run));
});

// For example a wrong QSTASH_TOKEN, or QStash refusing the workflow URL.
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: `QStash request failed: ${err.message}` }, 502);
});

// Turns the run log into a short list of { name, status, detail } for the page.
function summarize(run: WorkflowRunLog) {
  const steps: { name: string; status: string; detail?: string }[] = [];
  for (const group of run.steps) {
    if (group.type === "next") {
      for (const s of group.steps) {
        steps.push({ name: s.stepName ?? "next step", status: s.state, detail: lastError(s.errors) });
      }
      continue;
    }
    for (const s of group.steps) {
      if (s.stepType === "Initial") continue;
      const sleeping = s.state === "STEP_PROGRESS" && s.sleepFor ? `sleeping ${s.sleepFor}s` : undefined;
      const errors = (s as { errors?: StepError[] }).errors;
      steps.push({ name: s.stepName, status: s.state, detail: sleeping ?? lastError(errors) });
    }
  }
  return { state: run.workflowState, steps, result: run.workflowRunResponse };
}

function lastError(errors?: StepError[]) {
  const last = errors?.at(-1);
  return last ? `last attempt failed with HTTP ${last.status}` : undefined;
}

serveNode({ fetch: app.fetch, port, hostname: "0.0.0.0" }, () => {
  console.log(`Listening on port ${port}, public URL ${baseUrl}`);
});
