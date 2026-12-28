"use client";

import { createContext, useCallback, useContext, useState, useTransition } from "react";

type Action = () => Promise<string | void>;

const NoticeContext = createContext<(message: string) => void>(() => {});

/** Shows the message of the last action at the bottom of the page. */
export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("");
  return (
    <NoticeContext.Provider value={setMessage}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-4 mx-auto max-w-2xl">
        {message && (
          <div className="flex justify-between gap-4 rounded-md border border-neutral-300 bg-white p-3 text-sm dark:border-neutral-700 dark:bg-neutral-900">
            {message}
            <button className="underline" onClick={() => setMessage("")}>Close</button>
          </div>
        )}
      </div>
    </NoticeContext.Provider>
  );
}

/** Runs a server action and shows the message it returns. */
export function useAction() {
  const show = useContext(NoticeContext);
  const [pending, startTransition] = useTransition();
  const run = useCallback((action: Action) => {
    startTransition(async () => {
      try {
        const message = await action();
        if (message) show(message);
      } catch {
        show("Something went wrong. Please try again.");
      }
    });
  }, [show]);
  return { pending, run };
}

export function ActionButton({ action, ...props }: { action: Action } & React.ComponentProps<"button">) {
  const { pending, run } = useAction();
  return <button {...props} disabled={pending} onClick={() => run(action)} />;
}
