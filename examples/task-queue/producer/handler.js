"use strict";
const { Queue } = require("bullmq");

// Created outside the handler so warm invocations reuse the connection
const taskQueue = new Queue("employee registration", {
  connection: { url: process.env.REDIS_URL },
});
taskQueue.on("error", (err) => console.error("Queue error", err));

module.exports.hello = async (event) => {
  await taskQueue.add("register", { event });

  return { message: "New employee event enqueued!", event };
};
