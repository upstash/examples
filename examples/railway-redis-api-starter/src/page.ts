export const homePage = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redis API starter</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 16px; color: #18181b; line-height: 1.5; }
  section { border: 1px solid #e4e4e7; border-radius: 12px; padding: 16px; margin: 16px 0; }
  h1 { font-size: 24px; margin-bottom: 4px; }
  h2 { font-size: 18px; margin: 0 0 4px; }
  p { margin: 0 0 12px; color: #52525b; }
  button, input { font: inherit; padding: 6px 12px; border-radius: 8px; border: 1px solid #d4d4d8; }
  button { background: #f4f4f5; cursor: pointer; }
  pre { background: #f4f4f5; padding: 12px; border-radius: 8px; overflow: auto; font-size: 13px; min-height: 20px; margin: 12px 0 0; }
</style>
</head>
<body>
<h1>Redis API starter</h1>
<p>Three everyday Redis patterns on Upstash Redis. Click a button to call the API and see the response headers.</p>

<section>
  <h2>1. Cache-aside</h2>
  <p>The first request waits for a slow upstream (1 second) and caches the result for 60 seconds. Repeats are served from Redis.</p>
  <input id="item" value="42" size="8" aria-label="Item id">
  <button onclick="call('cache', 'GET', '/api/data/' + item())">Fetch</button>
  <button onclick="call('cache', 'DELETE', '/api/data/' + item())">Invalidate</button>
  <pre id="cache"></pre>
</section>

<section>
  <h2>2. Sessions</h2>
  <p>The session id lives in an httpOnly cookie. The data lives in Redis and expires after 24 hours without use.</p>
  <input id="name" value="Ada" size="12" aria-label="Name">
  <button onclick="call('session', 'POST', '/api/session', { name: document.getElementById('name').value })">Set name</button>
  <button onclick="call('session', 'GET', '/api/session')">Read</button>
  <button onclick="call('session', 'DELETE', '/api/session')">Log out</button>
  <pre id="session"></pre>
</section>

<section>
  <h2>3. Rate limiting</h2>
  <p>All <code>/api</code> routes share a limit of 10 requests per 10 seconds per IP.</p>
  <button onclick="burst()">Send 12 requests</button>
  <pre id="ratelimit"></pre>
</section>

<script>
  const HEADERS = ["x-cache", "x-response-time", "x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset", "retry-after"];
  const item = () => encodeURIComponent(document.getElementById("item").value);

  async function call(out, method, path, body) {
    const res = await fetch(path, {
      method,
      headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const headers = HEADERS.filter((h) => res.headers.has(h)).map((h) => h + ": " + res.headers.get(h));
    let text = await res.text();
    try { text = JSON.stringify(JSON.parse(text), null, 2); } catch {}
    document.getElementById(out).textContent = [method + " " + path + "  ->  " + res.status, ...headers, "", text].join("\\n");
  }

  async function burst() {
    const out = document.getElementById("ratelimit");
    const lines = [];
    for (let i = 1; i <= 12; i++) {
      const res = await fetch("/api/ping");
      lines.push("#" + i + "  " + res.status + "  remaining: " + res.headers.get("x-ratelimit-remaining"));
      out.textContent = lines.join("\\n");
    }
  }
</script>
</body>
</html>
`;
