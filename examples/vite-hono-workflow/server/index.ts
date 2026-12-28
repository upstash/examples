import { existsSync } from "node:fs";
import { serve as serveNode } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Client } from "@upstash/workflow";
import { serve } from "@upstash/workflow/hono";
import { Hono } from "hono";

// The signing keys are required too: without them the workflow endpoint would
// accept requests from anyone.
for (const name of ["QSTASH_TOKEN", "QSTASH_CURRENT_SIGNING_KEY", "QSTASH_NEXT_SIGNING_KEY", "APP_URL"]) {
  if (!process.env[name]) {
    console.error(`${name} is not set. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const workflowUrl = `${process.env.APP_URL!.replace(/\/+$/, "")}/api/workflow`;

// Also reads QSTASH_URL from the environment, if it is set.
const client = new Client({ token: process.env.QSTASH_TOKEN! });

const STEPS = ["collect-data", "wait-for-export", "analyze", "write-report"];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const app = new Hono();

// The background job. QStash calls this endpoint once per step, so no request
// stays open for the whole job, and a failed step is retried on its own.
app.post(
  "/api/workflow",
  serve<{ topic: string }>(
    async (context) => {
      const { topic } = context.requestPayload;

      // Replace the bodies of these steps with your own slow work.
      const rows = await context.run("collect-data", async () => {
        await sleep(1500);
        return 120 + topic.length;
      });

      // The server does nothing while the job sleeps, even for days.
      await context.sleep("wait-for-export", "3s");

      const average = await context.run("analyze", async () => {
        await sleep(1500);
        return Math.round(rows / 7);
      });

      return await context.run("write-report", async () => {
        await sleep(1000);
        return `Report on ${topic}: ${rows} rows, ${average} per day on average.`;
      });
    },
    { url: workflowUrl },
  ),
);

app.post("/api/jobs", async (c) => {
  const body = await c.req.json<{ topic?: unknown }>().catch(() => null);
  const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
  if (!topic || topic.length > 100) {
    return c.json({ error: "Enter a topic of up to 100 characters" }, 400);
  }
  const { workflowRunId } = await client.trigger({ url: workflowUrl, body: { topic } });
  return c.json({ id: workflowRunId }, 202);
});

// The progress of a job, read from the workflow logs. No database needed.
app.get("/api/jobs/:id", async (c) => {
  // The URL filter keeps runs of other workflows on this account private.
  const { runs } = await client.logs({
    filter: { workflowRunId: c.req.param("id"), workflowUrl },
  });
  const run = runs[0];
  const response = run?.workflowState === "RUN_SUCCESS" ? run.workflowRunResponse : undefined;

  const states = new Map<string, string>();
  for (const group of run?.steps ?? []) {
    for (const step of group.steps) {
      if (step.stepName) states.set(step.stepName, step.state);
    }
  }

  return c.json({
    // A job that was just started may take a moment to show up in the logs.
    state: run?.workflowState ?? "RUN_STARTED",
    steps: STEPS.map((name) => ({ name, state: states.get(name) ?? "PENDING" })),
    // What the workflow function returned, stored as JSON
    result: response ? JSON.parse(response) : undefined,
  });
});

app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Internal server error" }, 500);
});

// After `npm run build`, the same server also serves the built Vite app.
// The path is relative to the working directory, which `npm start` sets to this folder.
if (existsSync("dist")) {
  app.use("/*", serveStatic({ root: "./dist" }));
}

const server = serveNode({ fetch: app.fetch, port: Number(process.env.PORT ?? 3001) }, (info) => {
  console.log(`API listening on port ${info.port}, QStash calls ${workflowUrl}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
