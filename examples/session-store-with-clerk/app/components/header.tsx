import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { getCart, getReceiveEmails } from "@/lib/store";
import { EmailsSwitch, SignOutButton } from "./header-controls";

export async function Header() {
  const { userId } = await auth();
  const cart = userId ? await getCart(userId) : [];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="border-b border-neutral-200 bg-white text-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="mr-auto text-base font-semibold">ShopStash</Link>
        {userId ? (
          <>
            <EmailsSwitch checked={await getReceiveEmails(userId)} />
            <Link href="/cart" className="underline">Cart ({count})</Link>
            <Link href="/profile" className="underline">Profile</Link>
            <SignOutButton />
          </>
        ) : (
          <>
            <Link href="/sign-in" className="underline">Sign in</Link>
            <Link href="/sign-up" className="underline">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
