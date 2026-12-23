import { serve as listen } from "@hono/node-server";
import { Client } from "@upstash/workflow";
import { serve } from "@upstash/workflow/hono";
import { Hono } from "hono";
import { eventId, forecast, validInput } from "./forecast.mjs";

const baseUrl = "http://127.0.0.1:3000";

export async function command([action, ...args]) {
  const { QSTASH_URL, QSTASH_TOKEN, QSTASH_CURRENT_SIGNING_KEY, QSTASH_NEXT_SIGNING_KEY } = process.env;
  if (process.env.QSTASH_DEV || !/^http:\/\/(127\.0\.0\.1|localhost):\d{1,5}$/.test(QSTASH_URL) ||
      !QSTASH_TOKEN || !QSTASH_CURRENT_SIGNING_KEY || !QSTASH_NEXT_SIGNING_KEY) {
    throw new Error("Configure a local QStash server as in .env.example and unset QSTASH_DEV");
  }
  if (action === "serve" && args.length === 0) {
    const app = new Hono();
    app.post("/forecast", serve(forecast, {
      baseUrl, disableTelemetry: true,
      env: { QSTASH_URL, QSTASH_TOKEN, QSTASH_CURRENT_SIGNING_KEY, QSTASH_NEXT_SIGNING_KEY },
    }));
    listen({ fetch: app.fetch, hostname: "127.0.0.1", port: 3000 });
    return { listening: baseUrl };
  }

  const client = new Client({ baseUrl: QSTASH_URL, token: QSTASH_TOKEN });
  const workflowRunId = action === "request" ? undefined : args.shift();
  if (action !== "request" && !/^wfr_[\w-]+$/.test(workflowRunId)) throw new Error("Expected workflow run ID");
  if (action === "status" && !args.length) {
    const { runs } = await client.logs({ filter: { workflowRunId } });
    const run = runs.find((entry) => entry.workflowRunId === workflowRunId);
    if (!run) throw new Error("No log for that workflow run");
    return { state: run.workflowState, response: run.workflowRunResponse };
  }
  const [mode, value] = args;
  const stock = Number(value);
  if (args.length !== 2 || !/^\d+$/.test(value) || !validInput({ mode, stock })) {
    throw new Error("Expected local or primitive, then stock from 0 to 600");
  }
  if (action === "request") {
    return client.trigger({
      url: baseUrl + "/forecast", body: { stock, mode }, retries: 2, disableTelemetry: true,
    });
  }
  if (action !== "approve" && action !== "deny") throw new Error("Unknown action");
  // Target the run even when the decision arrives before waitForEvent.
  return client.notify({
    workflowRunId, eventId: eventId(workflowRunId),
    eventData: { stock, mode, approved: action === "approve" },
  });
}

if (import.meta.main) console.log(await command(process.argv.slice(2)));
