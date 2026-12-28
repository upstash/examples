"use server";

import { auth } from "@clerk/nextjs/server";
import { Ratelimit } from "@upstash/ratelimit";
import { revalidatePath } from "next/cache";
import { getItem } from "@/lib/items";
import { cancelMail, mailItemsKey, scheduleMail } from "@/lib/mails";
import { redis } from "@/lib/redis";
import { cartKey, getCart, getReceiveEmails, RATES_KEY, receiveEmailsKey } from "@/lib/store";

// Every action returns a message for the user, or nothing
type Result = Promise<string | void>;

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 s"),
  prefix: "@upstash/ratelimit:rate",
});

// Server actions are public endpoints: take the user from the session, never from the arguments
async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in");
  return userId;
}

function requireItem(id: number) {
  const item = getItem(id);
  if (!item) throw new Error("Item not found");
  return item;
}

/** Takes the item out of the mail, and cancels the mail when no items are left. */
async function removeFromMail(mailType: "item-interest" | "items-to-rate", userId: string, id: number) {
  const removed = await redis.srem(mailItemsKey(mailType, userId), id);
  if (removed && (await redis.scard(mailItemsKey(mailType, userId))) === 0) {
    await cancelMail(mailType, userId);
  }
}

export async function viewItem(id: number): Result {
  const userId = await requireUser();
  requireItem(id);
  if (!(await getReceiveEmails(userId))) return;
  if (await redis.hexists(cartKey(userId), String(id))) return;

  await redis.sadd(mailItemsKey("item-interest", userId), id);
  await scheduleMail("item-interest", userId);
  return "You viewed this item. If you do not add it to your cart, you get a reminder.";
}

export async function addItem(id: number): Result {
  const userId = await requireUser();
  const item = requireItem(id);
  await redis.hincrby(cartKey(userId), String(id), 1);
  await removeFromMail("item-interest", userId, id);
  revalidatePath("/", "layout");
  return `Added ${item.title} to your cart.`;
}

export async function removeItem(id: number): Result {
  const userId = await requireUser();
  requireItem(id);
  const quantity = await redis.hincrby(cartKey(userId), String(id), -1);
  if (quantity <= 0) await redis.hdel(cartKey(userId), String(id));
  if (!(await redis.exists(cartKey(userId)))) await cancelMail("forgot-items-in-cart", userId);
  revalidatePath("/", "layout");
}

export async function resetCart(): Result {
  const userId = await requireUser();
  await redis.del(cartKey(userId));
  await cancelMail("forgot-items-in-cart", userId);
  revalidatePath("/", "layout");
}

export async function checkout(): Result {
  const userId = await requireUser();
  const itemIds = (await getCart(userId)).map((item) => item.id);
  const [firstId, ...otherIds] = itemIds;
  if (firstId === undefined) return;

  await resetCart();
  if (!(await getReceiveEmails(userId))) return "Thank you for your order.";

  await redis.sadd(mailItemsKey("items-to-rate", userId), firstId, ...otherIds);
  await scheduleMail("shipment", userId, itemIds);
  await scheduleMail("items-to-rate", userId);
  return "Thank you for your order. You get an email when it ships, and one to rate the items.";
}

export async function rateItem(id: number, rate: number): Result {
  const userId = await requireUser();
  requireItem(id);
  if (![1, 2, 3, 4, 5].includes(rate)) throw new Error("Invalid rating");

  const { success } = await ratelimit.limit(userId);
  if (!success) return "You reached the limit for rating items. Try again in a few seconds.";

  await redis.hset(RATES_KEY, { [id]: rate });
  await removeFromMail("items-to-rate", userId, id);
  revalidatePath("/", "layout");
  return "Thank you for your rating.";
}

export async function setReceiveEmails(receive: boolean): Result {
  const userId = await requireUser();
  if (receive) {
    await redis.set(receiveEmailsKey(userId), 1);
  } else {
    await redis.del(receiveEmailsKey(userId));
    await redis.del(mailItemsKey("item-interest", userId), mailItemsKey("items-to-rate", userId));
    for (const mailType of ["item-interest", "shipment", "items-to-rate", "forgot-items-in-cart"] as const) {
      await cancelMail(mailType, userId);
    }
  }
  revalidatePath("/", "layout");
  return receive ? "You receive emails now." : "You do not receive emails anymore.";
}

/** Called right before the user signs out. */
export async function beforeSignOut(): Result {
  const userId = await requireUser();
  if (!(await getReceiveEmails(userId))) return;
  if (await redis.exists(cartKey(userId))) await scheduleMail("forgot-items-in-cart", userId);
}
