import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { getCart } from "@/lib/store";
import { addItem, checkout, removeItem, resetCart } from "../actions";
import { ActionButton } from "../components/notice";
import { button, card, muted, secondaryButton } from "../styles";

export default async function CartPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const cart = await getCart(userId);
  const total = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

  return (
    <>
      <h1 className="text-2xl font-semibold">Cart</h1>
      {cart.length === 0 ? (
        <p className={muted}>
          Your cart is empty. <Link href="/" className="underline">Go shopping</Link>
        </p>
      ) : (
        <div className={card}>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {cart.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <Link href={`/products/${item.id}`} className="mr-auto underline">{item.title}</Link>
                <ActionButton aria-label={`Remove one ${item.title}`} action={removeItem.bind(null, item.id)} className={secondaryButton}>-</ActionButton>
                {item.quantity}
                <ActionButton aria-label={`Add one ${item.title}`} action={addItem.bind(null, item.id)} className={secondaryButton}>+</ActionButton>
                <span className="w-20 text-right">${(item.quantity * item.price).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-neutral-200 py-3 font-medium dark:border-neutral-800">
            Total <span>${total.toFixed(2)}</span>
          </p>
          <div className="flex justify-end gap-2">
            <ActionButton action={resetCart} className={secondaryButton}>Reset cart</ActionButton>
            <ActionButton action={checkout} className={button}>Check out</ActionButton>
          </div>
        </div>
      )}
    </>
  );
}
