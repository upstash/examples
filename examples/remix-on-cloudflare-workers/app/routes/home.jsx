import { Form, redirect, useNavigation } from "react-router";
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
  const navigation = useNavigation();

  return (
    <main>
      <h1>Record speeds with Remix on Cloudflare and Upstash Redis</h1>
      <p className="description">A click counter on Cloudflare Workers, stored in Upstash Redis.</p>

      <p className="count">{count}</p>
      <p className="label">clicks so far</p>
      <Form method="post">
        <button type="submit" disabled={navigation.state !== "idle"}>Click me!</button>
      </Form>
      <p className="latency">
        It took <b>{loadingTime} ms</b> to read the number of button clicks from{" "}
        <a href="https://upstash.com/redis">Upstash Redis</a>{" "}
        <a href="https://upstash.com/docs/redis/features/globaldatabase">Global Database</a>.
      </p>
    </main>
  );
}
