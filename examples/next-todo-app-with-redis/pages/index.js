import Todo from "components/todo";
import Head from "next/head";
import { useEffect, useState } from "react";

async function request(url, method, body) {
  const response = await fetch(url, {
    method,
    body: body && JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response;
}

const Index = () => {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState();
  const [error, setError] = useState(false);

  // Run the change, if there is one, then load the todos again
  const update = async (...change) => {
    setError(false);
    try {
      if (change.length > 0) await request(...change);
      const response = await request("/api/todo", "GET");
      setTodos(await response.json());
      return true;
    } catch (error) {
      console.error(error);
      setError(true);
      return false;
    }
  };

  const createTodo = async () => {
    if (await update("/api/todo", "POST", { text })) setText("");
  };
  const updateTodo = (todo) => update(`/api/todo/${todo.id}`, "PUT", todo);
  const deleteTodo = (id) => update(`/api/todo/${id}`, "DELETE");

  useEffect(() => {
    update();
  }, []);

  // Completed todos go last
  const sortedTodos = todos?.toSorted((a, b) => Number(a.status) - Number(b.status));

  return (
    <main>
      <Head>
        <title>Next.js Todo App with Redis</title>
      </Head>

      <h1>Next.js Todo App with Redis</h1>
      <p className="muted">
        The todos are stored in Upstash Redis.{" "}
        <a href="https://github.com/upstash/examples/tree/main/examples/next-todo-app-with-redis">
          View source on GitHub
        </a>
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createTodo();
        }}
      >
        <input
          type="text"
          name="text"
          aria-label="New todo"
          placeholder="What needs to be done?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button>Add</button>
      </form>

      {error && (
        <p role="alert" className="error">
          The request failed. Please try again.
        </p>
      )}

      <ul>
        {sortedTodos?.map((todo) => (
          <Todo key={todo.id} todo={todo} updateTodo={updateTodo} deleteTodo={deleteTodo} />
        ))}
      </ul>
      {!todos && !error && <p className="muted">Loading...</p>}
      {todos?.length === 0 && <p className="muted">No todos yet.</p>}
    </main>
  );
};

export default Index;
