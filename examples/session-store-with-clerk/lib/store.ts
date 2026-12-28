import { redis } from "./redis";
import { items } from "./items";

export const cartKey = (userId: string) => `cart:${userId}`;
export const receiveEmailsKey = (userId: string) => `receive-emails:${userId}`;
export const RATES_KEY = "item_rates";

/** The cart is a hash of item id to quantity. */
export async function getCart(userId: string) {
  const quantities = (await redis.hgetall<Record<string, number>>(cartKey(userId))) ?? {};
  return items
    .filter((item) => quantities[item.id] > 0)
    .map((item) => ({ ...item, quantity: quantities[item.id] }));
}

/** The ratings are a hash of item id to rating, 5 if nobody rated the item. */
export async function getRates() {
  const rates = (await redis.hgetall<Record<string, number>>(RATES_KEY)) ?? {};
  return (id: number) => rates[id] ?? 5;
}

export async function getReceiveEmails(userId: string) {
  return (await redis.exists(receiveEmailsKey(userId))) === 1;
}
