import { clerkClient } from "@clerk/nextjs/server";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EmailTemplate } from "@/app/components/email-template";
import { getItem, type Item } from "@/lib/items";
import { mailItemsKey, mailKey, mailSubjects, type MailBody } from "@/lib/mails";
import { redis } from "@/lib/redis";
import { getCart } from "@/lib/store";

async function getMailItems({ mailType, userId, itemIds }: MailBody): Promise<Item[]> {
  if (mailType === "forgot-items-in-cart") return getCart(userId);
  const ids = itemIds ?? (await redis.smembers<number[]>(mailItemsKey(mailType, userId)));
  return ids.map((id) => getItem(Number(id))).filter((item) => item !== undefined);
}

// QStash calls this route. The signature proves that the request comes from QStash.
export const POST = verifySignatureAppRouter(async (request: Request) => {
  const body: MailBody = await request.json();
  const { mailType, userId } = body;

  const mailItems = await getMailItems(body);
  if (mailItems.length > 0) {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) return NextResponse.json({ message: "The user has no email address" });

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || "ShopStash <onboarding@resend.dev>",
      to: email,
      subject: mailSubjects[mailType],
      react: <EmailTemplate firstName={user.firstName} mailType={mailType} items={mailItems} />,
    });
    // QStash retries when the status is not 2xx
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await redis.del(mailKey(mailType, userId), mailItemsKey(mailType, userId));
  return NextResponse.json({ message: "OK" });
});
