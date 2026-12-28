import { Form, redirect } from "react-router";
import redis from "../utils/redis.server.js";

export const loader = async () => {
  const start = Date.now();
  const count = await redis.get("counter");
  return { count: count ?? 0, loadingTime: Date.now() - start };
};

export const action = async () => {
  await redis.incr("counter");
  return redirect("/");
};

export default function Home({ loaderData }) {
  const { count, loadingTime } = loaderData;

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", lineHeight: "1.4" }}>
      <h1>Record speeds with Remix on Cloudflare and Upstash Redis</h1>
      <p>The button below was clicked {count} times already.</p>
      <Form method="post">
        <button type="submit">Click me!</button>
      </Form>
      <p>
        It took <b>{loadingTime} ms</b> to read the number of button clicks from{" "}
        <a href="https://upstash.com/redis">Upstash Redis</a>{" "}
        <a href="https://upstash.com/docs/redis/features/globaldatabase">Global Database</a>.
      </p>
    </div>
  );
}
