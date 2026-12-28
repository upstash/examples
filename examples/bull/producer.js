const { Queue } = require("bullmq");

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not set");
}

const videoQueue = new Queue("video transcoding", {
  connection: { url: process.env.REDIS_URL },
});
videoQueue.on("error", (err) => console.error("Queue error", err));

async function main() {
  await videoQueue.addBulk(
    ["aa", "bbb", "ccc", "vvv", "ddd", "fff"].map((name) => ({
      name: "transcode",
      data: { video: `http://example.com/${name}.mov` },
    })),
  );
  await videoQueue.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
