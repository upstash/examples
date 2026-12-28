const { Worker } = require("bullmq");

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not set");
}

const worker = new Worker(
  "employee registration",
  async (job) => {
    console.log(job.data);
  },
  {
    connection: { url: process.env.REDIS_URL },
    stalledInterval: 300000, // How often to check for stalled jobs, in milliseconds.
    drainDelay: 300, // How long to block waiting for a job when the queue is empty, in seconds.
  },
);

worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed`, err));
worker.on("error", (err) => console.error("Worker error", err));

process.once("SIGINT", () => worker.close());
process.once("SIGTERM", () => worker.close());
