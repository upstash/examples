import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { addItem } from "@/app/actions";
import { ActionButton } from "@/app/components/notice";
import { RateItem } from "@/app/components/rating";
import { ViewItem } from "@/app/components/view-item";
import { button, card, muted } from "@/app/styles";
import { getItem } from "@/lib/items";
import { getRates } from "@/lib/store";

export default async function Product({ params }: { params: Promise<{ id: string }> }) {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const item = getItem(Number((await params).id));
  if (!item) notFound();
  const getRate = await getRates();

  return (
    <article className={`space-y-4 ${card}`}>
      <ViewItem id={item.id} />
      <header>
        <h1 className="text-2xl font-semibold">{item.title}</h1>
        <p className={muted}>{item.company}</p>
      </header>
      <p>{item.description}</p>
      <RateItem id={item.id} rate={getRate(item.id)} />
      <div className="flex items-center justify-between">
        ${item.price.toFixed(2)}
        <ActionButton action={addItem.bind(null, item.id)} className={button}>Add to cart</ActionButton>
      </div>
    </article>
  );
}
