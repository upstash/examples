import { ModeToggle } from "@/components/theme-toggle";
import TodoCard from "@/components/todo-card";
import { AddTodo } from "@/components/todo-form";
import redis, { databaseName } from "@/lib/redis";

// Read the todos on every request instead of at build time
export const dynamic = "force-dynamic";

interface TodoData {
  [key: string]: {
    todo: string;
    status: boolean;
  };
}

export default async function Home() {
  const data = (await redis.hgetall<TodoData>(databaseName)) ?? {};
  const todos = Object.entries(data);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Todo Application</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit and delete todos in Upstash Redis with Next.js.{" "}
            <a
              className="underline"
              href="https://github.com/upstash/examples/tree/main/examples/nextjs-appdir-todo-app-with-redis"
            >
              Source code on GitHub
            </a>
          </p>
        </div>
        <ModeToggle />
      </div>

      <AddTodo />
      <TodoList title="Todo" empty="Nothing to do." todos={todos.filter(([, value]) => !value.status)} />
      <TodoList title="Done" empty="Nothing done yet." todos={todos.filter(([, value]) => value.status)} />
    </main>
  );
}

function TodoList({ title, empty, todos }: { title: string; empty: string; todos: [string, TodoData[string]][] }) {
  return (
    <section className="mt-8">
      <h2 className="font-medium">{title}</h2>
      {todos.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{empty}</p>}
      {todos.map(([id, value]) => (
        <TodoCard key={id} id={id} value={value} />
      ))}
    </section>
  );
}
