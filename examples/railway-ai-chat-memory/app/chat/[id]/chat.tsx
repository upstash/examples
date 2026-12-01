"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, getToolOrDynamicToolName, isToolUIPart, type UIMessage } from "ai";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Chat({ id, initialMessages }: { id: string; initialMessages: UIMessage[] }) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      // Send only the new message. The server loads the rest of the chat from Redis.
      prepareSendMessagesRequest: ({ id, messages }) => {
        const last = messages[messages.length - 1];
        const text = last.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
        return { body: { id, messageId: last.id, text } };
      },
    }),
    onFinish: () => router.refresh(), // reload the chat list and memories
  });
  const busy = status === "submitted" || status === "streaming";

  return (
    <section className="chat">
      <div className="messages">
        {messages.length === 0 && (
          <p className="muted">
            Try &ldquo;I live in Lisbon and I like jazz.&rdquo; Then start a new chat and ask &ldquo;What is the
            weather where I live?&rdquo;
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.parts.map((part, i) =>
              part.type === "text" ? (
                <p key={i}>{part.text}</p>
              ) : isToolUIPart(part) ? (
                <pre key={i} className="tool">
                  {getToolOrDynamicToolName(part)}
                  {part.state === "output-available" ? ` ${JSON.stringify(part.output)}` : " ..."}
                </pre>
              ) : null,
            )}
          </div>
        ))}
        {error && <p className="error">{error.message}</p>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim() || busy) return;
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Say something" autoFocus />
        <button disabled={busy}>{busy ? "..." : "Send"}</button>
      </form>
    </section>
  );
}
