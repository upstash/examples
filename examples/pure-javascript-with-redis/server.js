// A small server without dependencies. It serves the page, and talks to Redis for it:
// anyone can read the source of a web page, so the Redis token must stay here.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, PORT = 3000 } = process.env;

if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
  console.error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. See .env.example.");
  process.exit(1);
}

const files = {
  "/": ["index.html", "text/html"],
  "/script.js": ["script.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
};

/** Runs a Redis command with the Upstash REST API. */
async function redis(...command) {
  const response = await fetch(UPSTASH_REDIS_REST_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${UPSTASH_REDIS_REST_TOKEN}` },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5000),
  });
  const { result, error } = await response.json();
  if (error) throw new Error(error);
  return result;
}

async function readTodo(request) {
  request.setEncoding("utf8");
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 1000) return;
  }
  return body.trim();
}

async function handle(request, response) {
  const { pathname } = new URL(request.url, "http://localhost");

  if (pathname === "/api/todos") {
    if (request.method === "GET") {
      const todos = await redis("LRANGE", "todo", 0, 100);
      return response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(todos));
    }

    if (request.method === "POST" || request.method === "DELETE") {
      const todo = await readTodo(request);
      if (!todo) return response.writeHead(400).end("Send a todo of at most 1000 characters");

      if (request.method === "POST") await redis("LPUSH", "todo", todo);
      else await redis("LREM", "todo", 1, todo);
      return response.writeHead(204).end();
    }

    return response.writeHead(405).end();
  }

  if (!Object.hasOwn(files, pathname)) return response.writeHead(404).end("Not found");

  const [name, type] = files[pathname];
  const file = await readFile(new URL(`public/${name}`, import.meta.url));
  response.writeHead(200, { "Content-Type": type }).end(file);
}

const server = createServer((request, response) => {
  handle(request, response).catch((error) => {
    console.error(error);
    response.writeHead(500).end("Something went wrong");
  });
});

server.listen(PORT, () => console.log(`http://localhost:${PORT}`));

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close());
}
