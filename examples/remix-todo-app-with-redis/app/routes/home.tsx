import type { Route } from "./+types/home";
import { Form, redirect, useNavigation } from "react-router";
import TodoItem from "~/components/todo-item";
import { fetchData, insertOrUpdateData } from "~/utils/database.server";
import { useEffect, useRef } from "react";

export async function loader() {
  return { todos: await fetchData() };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();

  if (request.method === "POST") {
    const text = form.get("text");
    if (typeof text !== "string" || !text.trim()) return redirect("/");

    const id = Date.now().toString();
    await insertOrUpdateData(id, { text, status: false });
  }

  if (request.method === "PUT") {
    const todo = form.get("todo");
    const { id, text, status } = JSON.parse(todo as string);
    await insertOrUpdateData(id, {
      text,
      status: !status,
    });
  }

  return redirect("/");
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const { todos } = loaderData;

  const isCreating = navigation.formMethod === "POST";
  const isAdding = navigation.state === "submitting" && isCreating;

  const uncheckedTodos = todos.filter((todo) => !todo.status);
  const checkedTodos = todos.filter((todo) => todo.status);

  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAdding) return;
    formRef.current?.reset();
    inputRef.current?.focus();
  }, [isAdding]);

  return (
    <main>
      <h1>Todos</h1>
      <p className="description">A todo list built with Remix, and stored in Upstash Redis.</p>

      <Form ref={formRef} method="post">
        <input
          ref={inputRef}
          type="text"
          name="text"
          autoComplete="off"
          aria-label="Add todo"
          placeholder="What needs to be done?"
          disabled={isCreating}
        />
        <button type="submit" disabled={isCreating}>
          Add
        </button>
      </Form>

      {todos.length === 0 && <p className="empty">No todos yet. Add the first one above.</p>}

      {uncheckedTodos.length > 0 && (
        <div className="todos">
          {uncheckedTodos.map((todo) => (
            <TodoItem key={todo.id} {...todo} />
          ))}
        </div>
      )}

      {checkedTodos.length > 0 && (
        <div className="todos todos-done">
          {checkedTodos.map((todo) => (
            <TodoItem key={todo.id} {...todo} />
          ))}
        </div>
      )}
    </main>
  );
}
