import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { items } from "@/lib/items";
import { getRates } from "@/lib/store";
import { addItem } from "./actions";
import { ActionButton } from "./components/notice";
import { Stars } from "./components/rating";
import { button, card, muted } from "./styles";

export default async function Home() {
  const user = await currentUser();
  if (!user) {
    return (
      <header>
        <h1 className="text-2xl font-semibold">ShopStash</h1>
        <p className={`mt-1 ${muted}`}>
          <Link href="/sign-in" className="underline">Sign in</Link> to start shopping. Your cart is stored in Upstash Redis.
        </p>
      </header>
    );
  }

  const getRate = await getRates();
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Welcome{user.firstName && `, ${user.firstName}`}</h1>
        <p className={`mt-1 ${muted}`}>Your cart is stored in Upstash Redis, so it is there on every device you sign in on.</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className={`flex flex-col gap-1 ${card}`}>
            <Link href={`/products/${item.id}`} className="font-medium underline">{item.title}</Link>
            <p className={muted}>{item.company}</p>
            <Stars rate={getRate(item.id)} />
            <div className="mt-3 flex items-center justify-between">
              ${item.price.toFixed(2)}
              <ActionButton action={addItem.bind(null, item.id)} className={button}>Add to cart</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
