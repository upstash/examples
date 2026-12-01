export const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Upstash Workflow on Railway</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 560px; margin: 48px auto; padding: 0 16px; color: #18181b; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  p { color: #52525b; line-height: 1.5; }
  form { display: flex; gap: 8px; margin: 24px 0; }
  input { flex: 1; padding: 8px 10px; border: 1px solid #d4d4d8; border-radius: 8px; font-size: 14px; }
  button { padding: 8px 14px; border: 0; border-radius: 8px; background: #10b981; color: #fff; font-size: 14px; cursor: pointer; }
  ol { padding: 0; list-style: none; }
  li { display: flex; justify-content: space-between; padding: 10px 12px; border: 1px solid #e4e4e7; border-radius: 8px; margin-bottom: 8px; font-size: 14px; }
  .muted { color: #71717a; }
  .STEP_SUCCESS { color: #059669; } .STEP_RETRY, .STEP_PROGRESS { color: #d97706; } .STEP_FAILED { color: #dc2626; }
  code { font-size: 13px; }
</style>
</head>
<body>
<h1>Upstash Workflow on Railway</h1>
<p>Start an onboarding run. It creates a user, sleeps, calls a flaky API
(the first call fails and QStash retries it), then sends a welcome email.</p>
<form id="f">
  <input id="email" type="email" placeholder="ada@example.com" required>
  <button>Start onboarding</button>
</form>
<p id="run" class="muted"></p>
<ol id="steps"></ol>
<p id="result"></p>
<script>
const $ = (id) => document.getElementById(id);
const labels = { STEP_SUCCESS: "done", STEP_PROGRESS: "running", STEP_RETRY: "retrying", STEP_FAILED: "failed", STEP_CANCELED: "canceled" };
let timer;
$("f").onsubmit = async (e) => {
  e.preventDefault();
  clearInterval(timer);
  $("steps").innerHTML = ""; $("result").textContent = "";
  const res = await fetch("/api/onboard", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: $("email").value }),
  });
  const data = await res.json();
  if (!res.ok) { $("run").textContent = data.error; return; }
  $("run").textContent = "Run " + data.workflowRunId;
  const poll = async () => {
    const rr = await fetch("/api/runs/" + data.workflowRunId);
    const r = await rr.json();
    if (!rr.ok) { $("run").textContent = r.error; return; }
    $("steps").replaceChildren(...r.steps.map((s) => {
      const li = document.createElement("li");
      const name = document.createElement("code"); name.textContent = s.name;
      const status = document.createElement("span");
      status.className = s.status;
      status.textContent = (labels[s.status] || s.status) + (s.detail ? ", " + s.detail : "");
      li.append(name, status);
      return li;
    }));
    $("run").textContent = "Run " + data.workflowRunId + ": " + r.state;
    if (r.state !== "PENDING" && r.state !== "RUN_STARTED") {
      clearInterval(timer);
      if (r.result) {
        try { $("result").textContent = JSON.parse(r.result); } catch { $("result").textContent = r.result; }
      }
    }
  };
  poll();
  timer = setInterval(poll, 1500);
};
</script>
</body>
</html>`;
