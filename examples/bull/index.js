const { Queue, Worker } = require("bullmq");

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not set");
}
const connection = { url: process.env.REDIS_URL };

const videoQueue = new Queue("video transcoding", { connection });

const worker = new Worker(
  "video transcoding",
  async (job) => {
    console.log(job.data);
  },
  {
    connection,
    // lockDuration: 30000, // Key expiration time for job locks.
    // lockRenewTime: 15000, // Interval on which to renew the job lock.
    // maxStalledCount: 1, // Max amount of times a stalled job will be re-processed.
    stalledInterval: 300000, // How often to check for stalled jobs, in milliseconds.
    drainDelay: 300, // How long to block waiting for a job when the queue is empty, in seconds.
  },
);

worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed`, err));
worker.on("error", (err) => console.error("Worker error", err));
videoQueue.on("error", (err) => console.error("Queue error", err));

async function main() {
  await videoQueue.add("transcode", { video: "http://example.com/video111.mov" });
  await videoQueue.add("transcode", { video: "http://example.com/video222.mov" });
  await videoQueue.add("transcode", { video: "http://example.com/video333.mov" });
}

async function shutdown() {
  await worker.close();
  await videoQueue.close();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

main().catch(async (err) => {
  console.error(err);
  process.exitCode = 1;
  await shutdown();
});
