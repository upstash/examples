import Link from "next/link";
import { notFound } from "next/navigation";
import { history, memory } from "../../../lib/chat";
import { CHAT_ID, getUserId } from "../../../lib/user";
import Chat from "./chat";

export const dynamic = "force-dynamic";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId || !CHAT_ID.test(id)) notFound();

  const [chat, chats, memories] = await Promise.all([
    history.getChat({ userId, sessionId: id }),
    history.listChats({ userId, limit: 30 }),
    memory.store.list({ userId, limit: 20 }),
  ]);

  return (
    <main className="layout">
      <aside>
        <a className="new" href="/">
          + New chat
        </a>
        <h2>Chats</h2>
        {chats.length === 0 && <p className="muted">No chats yet.</p>}
        {chats.map((c) => (
          <Link key={c.sessionId} href={`/chat/${c.sessionId}`} className={c.sessionId === id ? "active" : ""}>
            {c.title || "Untitled"}
          </Link>
        ))}
        <h2>What I remember</h2>
        {memories.length === 0 && <p className="muted">Nothing yet.</p>}
        <ul>
          {memories.map((m) => (
            <li key={m.id}>{m.text}</li>
          ))}
        </ul>
      </aside>
      <Chat key={id} id={id} initialMessages={chat?.messages ?? []} />
    </main>
  );
}
