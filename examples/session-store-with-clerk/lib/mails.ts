import { Client } from "@upstash/qstash";
import { redis } from "./redis";

// Reads QSTASH_TOKEN, and QSTASH_URL if it is set
const qstash = new Client();

export const mailSubjects = {
  "item-interest": "Still interested in these items?",
  shipment: "Your items are shipped!",
  "items-to-rate": "Would you like to rate your purchase?",
  "forgot-items-in-cart": "Come back!",
};
export type MailType = keyof typeof mailSubjects;
export type MailBody = { mailType: MailType; userId: string; itemIds?: number[] };

/** Holds the QStash message id of the scheduled mail. */
export const mailKey = (mailType: MailType, userId: string) => `mail:${mailType}:${userId}`;
/** The set of items that the "item-interest" and "items-to-rate" mails are about. */
export const mailItemsKey = (mailType: MailType, userId: string) => `${mailType}:${userId}`;

const delay = (process.env.MAIL_DELAY || "1d") as `${bigint}d`;

/** Schedules the mail, unless the same mail is already scheduled for the user. */
export async function scheduleMail(mailType: MailType, userId: string, itemIds?: number[]) {
  const key = mailKey(mailType, userId);
  const isNew = await redis.set(key, "pending", { nx: true, ex: 60 });
  if (!isNew) return;

  const { messageId } = await qstash.publishJSON({
    url: `${process.env.APP_URL}/api/send`,
    delay,
    body: { mailType, userId, itemIds } satisfies MailBody,
  });
  await redis.set(key, messageId, { ex: 7 * 24 * 60 * 60 });
}

export async function cancelMail(mailType: MailType, userId: string) {
  const messageId = await redis.getdel<string>(mailKey(mailType, userId));
  if (messageId && messageId !== "pending") await qstash.messages.cancel(messageId);
}
