"use client";

import { useClerk } from "@clerk/nextjs";
import { beforeSignOut, setReceiveEmails } from "../actions";
import { ActionButton, useAction } from "./notice";

export function EmailsSwitch({ checked }: { checked: boolean }) {
  const { pending, run } = useAction();
  return (
    <label className="flex items-center gap-1">
      <input
        type="checkbox"
        className="accent-[#00C98D]"
        checked={pending ? !checked : checked}
        disabled={pending}
        onChange={(e) => {
          const receive = e.target.checked;
          run(() => setReceiveEmails(receive));
        }}
      />
      Receive emails
    </label>
  );
}

export function SignOutButton() {
  const { signOut } = useClerk();
  return (
    <ActionButton
      className="underline"
      action={async () => {
        // First, while the session is still valid. Sign out even if this fails.
        await beforeSignOut().catch(console.error);
        await signOut({ redirectUrl: "/" });
      }}
    >
      Sign out
    </ActionButton>
  );
}
