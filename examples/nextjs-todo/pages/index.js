import Head from "next/head";
import { useEffect, useState } from "react";

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  return res.json();
}

export default function Home() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [todo, setTodo] = useState("");

  // Run the change, if there is one, then load the list again
  const update = async (url) => {
    setLoading(true);
    setError(false);
    try {
      if (url) await request(url, { method: "POST" });
      setData(await request("/api/list"));
      return true;
    } catch (error) {
      console.error(error);
      setError(true);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (event) => {
    event.preventDefault();
    if (await update(`/api/add?todo=${encodeURIComponent(todo)}`)) setTodo("");
  };

  const removeTodo = (item) => update(`/api/remove?todo=${encodeURIComponent(item)}`);

  useEffect(() => {
    update();
  }, []);

  return (
    <main>
      <Head>
        <title>Next.js Todo App</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>Todo App with Next.js</h1>
      <p className="muted">
        The todos are a Redis list. Read <a href="https://upstash.com/blog/nextjs-todo">the blog post</a>.
      </p>

      <form onSubmit={addTodo}>
        <input
          type="text"
          aria-label="New todo"
          placeholder="What needs to be done?"
          value={todo}
          onChange={(event) => setTodo(event.target.value)}
          required
        />
        <button disabled={loading}>Add</button>
      </form>

      {error && (
        <p role="alert" className="error">
          The request failed. Please try again.
        </p>
      )}

      <ul>
        {data.map((item, index) => (
          <li key={index}>
            <span>{item}</span>
            <button className="secondary" disabled={loading} onClick={() => removeTodo(item)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      {data.length === 0 && !error && <p className="muted">{loading ? "Loading..." : "No todos yet."}</p>}
    </main>
  );
}
