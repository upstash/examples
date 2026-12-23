import assert from "node:assert/strict";
import test from "node:test";
import { WorkflowAbort, WorkflowContext } from "@upstash/workflow";
import { forecast } from "../forecast.mjs";
import { command } from "../demo.mjs";

// Exercise the SDK's wait and replay behavior without a server or credentials.
const id = "wfr_stock300";
const local = { stock: 300, mode: "local" };
const approved = { ...local, approved: true };

async function waiting(payload) {
  let wait;
  const initial = { stepId: 0, stepName: "init", stepType: "Initial", concurrent: 1, out: JSON.stringify(payload) };
  const context = (steps) => new WorkflowContext({
    qstashClient: {
      http: {
        async request({ path, body }) {
          assert.deepEqual(path, ["v2", "wait", "inventory." + id]);
          wait = JSON.parse(body);
          return { messageId: "example" };
        },
      },
    },
    workflowRunId: id,
    workflowRunCreatedAt: 123,
    initialPayload: payload,
    headers: new Headers(),
    url: "http://127.0.0.1:3000/forecast",
    steps: [initial, ...steps],
  });

  await assert.rejects(forecast(context([])), WorkflowAbort);
  assert.equal(wait.timeout, "15m");
  return (event) => forecast(context([{
    ...wait.step,
    waitTimeout: event === undefined,
    out: event && Buffer.from(JSON.stringify(event)).toString("base64"),
  }]));
}

test("a matching decision resumes the paused calculation", async () => {
  const resume = await waiting(local);
  assert.deepEqual(await resume(approved), { status: "calculated", trials: 100000, stockouts: 49415 });
});

test("expiration, denial and changed input never authorize a calculation", async () => {
  const resume = await waiting(local);
  assert.equal((await resume()).status, "expired");
  for (const change of [{ approved: false }, { stock: 301 }, { mode: "primitive" }]) {
    assert.equal((await resume({ ...approved, ...change })).status, "not-approved");
  }
});

test("a lost reply can repeat the step without changing its submission key", async (t) => {
  t.mock.property(process, "env", { ...process.env, JOBS_API_KEY: "local-test", ALLOW_PRIMITIVE: "no" });
  const payload = { stock: 300, mode: "primitive" };
  const decision = { ...payload, approved: true };
  const submitted = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    submitted.push([url, options.headers["idempotency-key"], JSON.parse(options.body)]);
    if (submitted.length === 1) throw new Error("lost reply");
    return Response.json({ id: "run_stock", job: "inventory" });
  });
  const resume = await waiting(payload);
  assert.equal((await resume(decision)).status, "disabled");
  process.env.ALLOW_PRIMITIVE = "yes";
  await assert.rejects(resume(decision));
  assert.deepEqual(await resume(decision), { status: "submitted", runId: "run_stock" });
  assert.deepEqual(submitted, Array(2).fill([
    "https://primitivesystems.dev/v1/jobs/inventory/runs", "inventory/" + id,
    { input: { stock: 300, seed: 41, trials: 100000 } },
  ]));
});

test("two identical requests get independent decisions and status lookups", async (t) => {
  t.mock.property(process, "env", {
    QSTASH_URL: "http://127.0.0.1:8080", QSTASH_TOKEN: "test",
    QSTASH_CURRENT_SIGNING_KEY: "first", QSTASH_NEXT_SIGNING_KEY: "second",
  });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { origin, pathname, searchParams } = new URL(url);
    assert.equal(origin, "http://127.0.0.1:8080");
    calls.push([pathname, options.body && JSON.parse(options.body)]);
    if (pathname === "/v2/workflows/events") {
      const workflowRunId = searchParams.get("workflowRunId");
      return Response.json({ runs: [{ workflowRunId, workflowState: "RUN_STARTED" }] });
    }
    return Response.json([{ messageId: "accepted" }]);
  });

  await assert.rejects(command(["request", "local", "601"]));
  const first = await command(["request", "local", "300"]);
  const second = await command(["request", "local", "300"]);
  assert.notEqual(first.workflowRunId, second.workflowRunId);
  const [batch, [message]] = calls[0];
  assert.equal(batch, "/v2/batch");
  assert.equal(message.destination, "http://127.0.0.1:3000/forecast");
  assert.deepEqual(JSON.parse(message.body), local);
  for (const [action, run] of [["approve", first], ["deny", second]]) {
    await command([action, run.workflowRunId, "local", "300"]);
    assert.deepEqual(calls.at(-1), [
      "/v2/notify/" + run.workflowRunId + "/inventory." + run.workflowRunId,
      { ...local, approved: action === "approve" },
    ]);
    assert.equal((await command(["status", run.workflowRunId])).state, "RUN_STARTED");
  }
});
