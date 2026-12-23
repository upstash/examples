import { Jobs } from "@primitivesystemsdev/sdk";

export const eventId = (runId) => "inventory." + runId;

export function validInput({ stock, mode }) {
  return Number.isInteger(stock) && stock >= 0 && stock <= 600 && ["local", "primitive"].includes(mode);
}

export async function forecast(context) {
  if (!validInput(context.requestPayload ?? {})) return { status: "invalid" };
  const { stock, mode } = context.requestPayload;

  const { timeout, eventData } = await context.waitForEvent(
    "approve-forecast", eventId(context.workflowRunId), { timeout: "15m" },
  );
  if (timeout) return { status: "expired" };
  if (eventData?.approved !== true || eventData.stock !== stock || eventData.mode !== mode) {
    return { status: "not-approved" };
  }

  return context.run("forecast", async () => {
    if (mode === "local") return simulate(stock);
    if (process.env.ALLOW_PRIMITIVE !== "yes" || !process.env.JOBS_API_KEY) {
      return { status: "disabled" };
    }
    const jobs = new Jobs({
      apiKey: process.env.JOBS_API_KEY,
      baseUrl: "https://primitivesystems.dev",
      retries: 0,
      timeoutMs: 5000,
    });
    // The remote write may succeed even if this step never saves its result.
    const receipt = await jobs.runs.create("inventory", {
      input: { stock, seed: 41, trials: 100000 },
      idempotencyKey: "inventory/" + context.workflowRunId,
    });
    if (receipt.job !== "inventory" || typeof receipt.id !== "string" || !receipt.id) {
      throw new Error("Unexpected inventory receipt");
    }
    return { status: "submitted", runId: receipt.id };
  });
}

// Estimate how often 30 days of synthetic demand exceed the approved stock.
function simulate(stock) {
  const trials = 100000;
  let seed = 41;
  let stockouts = 0;
  for (let month = 0; month < trials; month++) {
    let demand = 0;
    for (let day = 0; day < 30; day++) {
      seed = (seed * 48271) % 2147483647;
      demand += Math.floor(seed * 21 / 2147483647);
    }
    if (demand > stock) stockouts++;
  }
  return { status: "calculated", trials, stockouts };
}
