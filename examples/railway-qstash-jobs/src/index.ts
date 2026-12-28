import { serve } from "@hono/node-server";
import { Hono, type Context } from "hono";
import { Client, Receiver } from "@upstash/qstash";
import { page } from "./page.js";

const port = Number(process.env.PORT ?? 3000);

// QStash calls this app back on its public URL. Railway sets RAILWAY_PUBLIC_DOMAIN
// once you generate a domain; APP_URL overrides it for local runs.
const appUrl = (
  process.env.APP_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : `http://localhost:${port}`)
).replace(/\/+$/, "");

// Reads QSTASH_URL from the environment when it is set (e.g. the local dev server).
const qstash = new Client({ token: process.env.QSTASH_TOKEN });
const receiver = new Receiver({
  currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY,
  nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY,
});

const JOB_TYPES = ["welcome-email", "resize-image"] as const;
type JobType = (typeof JOB_TYPES)[number];

type Job = {
  id: string; // the QStash message id
  type: JobType;
  input: string;
  status: "queued" | "done";
  attempts: number;
  result?: string;
  createdAt: number;
  finishedAt?: number;
};

// Job results live in memory. This keeps the template to QStash alone; they reset
// on every deploy and are not shared between replicas.
const jobs = new Map<string, Job>();
const MAX_JOBS = 50;
let lastCleanup: number | null = null;

function remember(job: Job) {
  jobs.set(job.id, job);
  while (jobs.size > MAX_JOBS) jobs.delete(jobs.keys().next().value!);
}

// Returns the raw body if the request carries a valid QStash signature for this
// exact URL, otherwise null. The body must be verified before it is parsed.
async function verifiedBody(c: Context, path: string): Promise<string | null> {
  const signature = c.req.header("upstash-signature");
  if (!signature) return null;
  const body = await c.req.text();
  try {
    await receiver.verify({ signature, body, url: `${appUrl}${path}` });
    return body;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function runJob(type: JobType, input: string): Promise<string> {
  if (type === "welcome-email") {
    await sleep(1000); // pretend to call an email API
    return `Welcome email sent to ${input}`;
  }
  await sleep(2000); // pretend to resize an image
  return `Resized ${input} to 256x256`;
}

const app = new Hono();
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: err.message }, 500);
});

app.get("/", (c) => c.html(page));
app.get("/health", (c) => c.json({ ok: true }));

// Enqueue a job: QStash delivers it to /api/jobs/process, retrying on failure.
app.post("/api/jobs", async (c) => {
  // Not trusted: every field is checked below
  const body = await c.req.json<{ type: JobType; input?: unknown; delay?: number; dedupId?: string }>().catch(() => null);
  const type = body?.type;
  const input = typeof body?.input === "string" ? body.input.trim() : "";
  const delay = body?.delay ?? 0;
  const dedupId = body?.dedupId;

  if (!type || !JOB_TYPES.includes(type)) {
    return c.json({ error: `type must be one of ${JOB_TYPES.join(", ")}` }, 400);
  }
  if (!input || input.length > 200) {
    return c.json({ error: "input must be 1-200 characters" }, 400);
  }
  if (!Number.isInteger(delay) || delay < 0 || delay > 3600) {
    return c.json({ error: "delay must be an integer between 0 and 3600 seconds" }, 400);
  }
  if (dedupId !== undefined && (typeof dedupId !== "string" || !/^[\w-]{1,100}$/.test(dedupId))) {
    return c.json({ error: "dedupId must be 1-100 letters, digits, _ or -" }, 400);
  }

  const res = await qstash.publishJSON({
    url: `${appUrl}/api/jobs/process`,
    body: { type, input },
    retries: 3,
    delay,
    // QStash drops a later message that reuses the same id.
    deduplicationId: dedupId,
  });

  if (!jobs.has(res.messageId)) {
    remember({ id: res.messageId, type, input, status: "queued", attempts: 0, createdAt: Date.now() });
  }
  return c.json({ messageId: res.messageId, deduplicated: res.deduplicated ?? false }, 202);
});

// The worker. Only QStash can call it: unsigned or tampered requests get 401.
// A non-2xx response makes QStash retry the delivery. Delivery is at least once,
// so make real jobs idempotent, e.g. keyed by the upstash-message-id header.
app.post("/api/jobs/process", async (c) => {
  const raw = await verifiedBody(c, "/api/jobs/process");
  if (raw === null) return c.json({ error: "invalid signature" }, 401);

  const { type, input } = JSON.parse(raw) as { type: JobType; input: string };
  const id = c.req.header("upstash-message-id") ?? crypto.randomUUID();
  const job = jobs.get(id) ?? { id, type, input, status: "queued", attempts: 0, createdAt: Date.now() };
  job.attempts = Number(c.req.header("upstash-retried") ?? 0) + 1;
  remember(job);

  job.result = await runJob(type, input);
  job.status = "done";
  job.finishedAt = Date.now();
  return c.json({ ok: true });
});

// Called by the cron schedule below: drops finished jobs older than an hour.
app.post("/api/jobs/cleanup", async (c) => {
  if ((await verifiedBody(c, "/api/jobs/cleanup")) === null) {
    return c.json({ error: "invalid signature" }, 401);
  }
  const cutoff = Date.now() - 60 * 60 * 1000;
  let removed = 0;
  for (const [id, job] of jobs) {
    if (job.status === "done" && (job.finishedAt ?? 0) < cutoff) {
      jobs.delete(id);
      removed++;
    }
  }
  lastCleanup = Date.now();
  return c.json({ removed });
});

// QStash replaces a schedule when it gets the same scheduleId, so the id has to be unique
// per deployment: otherwise a staging app sharing the QStash token would take over
// production's schedule. On Railway the service and environment ids stay the same when
// the domain changes; elsewhere the public host is used. CLEANUP_SCHEDULE_ID overrides it.
const railwayId =
  process.env.RAILWAY_SERVICE_ID && process.env.RAILWAY_ENVIRONMENT_ID
    ? `${process.env.RAILWAY_SERVICE_ID.slice(0, 8)}-${process.env.RAILWAY_ENVIRONMENT_ID.slice(0, 8)}`
    : undefined;
const cleanupScheduleId =
  process.env.CLEANUP_SCHEDULE_ID ||
  `jobs-cleanup-${(railwayId ?? new URL(appUrl).host).replace(/[^a-zA-Z0-9-]/g, "-")}`;

// Creates (or updates) the hourly cleanup schedule. A stable scheduleId makes this
// idempotent: calling it again overwrites the same schedule.
app.post("/api/schedules", async (c) => {
  const { scheduleId } = await qstash.schedules.create({
    scheduleId: cleanupScheduleId,
    destination: `${appUrl}/api/jobs/cleanup`,
    cron: "0 * * * *",
    retries: 3,
  });
  return c.json({ scheduleId, cron: "0 * * * *" });
});

app.get("/api/jobs", (c) =>
  c.json({ jobs: [...jobs.values()].reverse(), lastCleanup }),
);

serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, () => {
  console.log(`Listening on port ${port}, public URL ${appUrl}`);
  if (!process.env.APP_URL && !process.env.RAILWAY_PUBLIC_DOMAIN) {
    console.warn("No APP_URL or RAILWAY_PUBLIC_DOMAIN set: QStash cannot reach this app unless you use the local dev server.");
  }
});
