import { useRef, useEffect } from "react";
import { useChat } from "./hooks/useChat";

const WORKER_URL = import.meta.env.VITE_WORKER_URL;

if (!WORKER_URL) {
  throw new Error("Set VITE_WORKER_URL. See .env.example.");
}

function App() {
  const { messages, status, sendMessage, currentUserId } = useChat(WORKER_URL);
  const messageRef = useRef<HTMLInputElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageRef.current?.value.trim()) {
      sendMessage(messageRef.current.value);
      messageRef.current.value = "";
    }
  };

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Real-time chat</h1>
        <span role="status" className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
          <span className={`size-2 rounded-full ${status === "connected" ? "bg-[#00C98D]" : "bg-amber-500"}`} />
          {status}
        </span>
      </div>
      <p className="mt-2 mb-6 text-neutral-600 dark:text-neutral-400">
        WebSockets on Cloudflare Workers, with the message history in Upstash Redis.
      </p>

      <div
        ref={messagesRef}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-md border border-neutral-300 p-4 dark:border-neutral-700"
      >
        {messages.length === 0 && (
          <p className="text-neutral-600 dark:text-neutral-400">
            {status === "connected" ? "No messages yet. Send the first one." : "Connecting to the chat..."}
          </p>
        )}
        {messages.map((msg) => {
          const isCurrentUser = msg.userId === currentUserId;
          return (
            <div
              key={`${msg.timestamp}-${msg.userId}`}
              className={`flex flex-col gap-1 ${isCurrentUser ? "items-end" : "items-start"}`}
            >
              <span className="text-xs text-neutral-600 dark:text-neutral-400">
                {isCurrentUser ? "You" : msg.userId.slice(0, 6)}, {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
              <span
                className={`max-w-[80%] rounded-md px-3 py-2 wrap-anywhere ${
                  isCurrentUser ? "bg-[#00C98D] text-neutral-950" : "bg-neutral-100 dark:bg-neutral-800"
                }`}
              >
                {msg.message}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          ref={messageRef}
          type="text"
          aria-label="Message"
          placeholder="Type a message..."
          disabled={status !== "connected"}
          className="min-w-0 flex-1 rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700"
        />
        <button
          type="submit"
          disabled={status !== "connected"}
          className="rounded-md bg-[#00C98D] px-4 py-2 font-semibold text-neutral-950 disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </main>
  );
}

export default App;
