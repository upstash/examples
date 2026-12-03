export const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>QStash background jobs</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; color: #18181b; }
  form { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
  input, select, button { font: inherit; padding: 6px 10px; border: 1px solid #d4d4d8; border-radius: 8px; }
  input[name=input] { flex: 1; min-width: 160px; }
  button { background: #10b981; color: white; border: none; cursor: pointer; }
  button.secondary { background: #e4e4e7; color: #18181b; }
  ul { list-style: none; padding: 0; }
  li { padding: 10px 12px; border: 1px solid #e4e4e7; border-radius: 8px; margin-bottom: 8px; }
  .queued { color: #b45309; } .done { color: #047857; }
  small { color: #71717a; }
</style>
</head>
<body>
<h1>QStash background jobs</h1>
<p>Enqueue a job. QStash delivers it to <code>/api/jobs/process</code>, which verifies the signature and runs it.</p>
<form id="f">
  <select name="type">
    <option value="welcome-email">Send welcome email</option>
    <option value="resize-image">Resize image</option>
  </select>
  <input name="input" placeholder="ada@example.com or photo.jpg" required maxlength="200">
  <input name="delay" type="number" min="0" max="3600" value="0" title="Delay in seconds" style="width:80px">
  <button>Enqueue</button>
</form>
<p><button class="secondary" id="schedule">Create hourly cleanup schedule</button> <small id="msg"></small></p>
<ul id="jobs"></ul>
<script>
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  async function refresh() {
    const { jobs, lastCleanup } = await fetch("/api/jobs").then((r) => r.json());
    $("jobs").innerHTML = jobs.map((j) =>
      '<li><b>' + esc(j.type) + '</b> ' + esc(j.input) + ' <span class="' + j.status + '">' + j.status + '</span>' +
      (j.result ? '<br>' + esc(j.result) : '') +
      '<br><small>' + esc(j.id) + ' &middot; attempts: ' + j.attempts + '</small></li>').join("") || "<li><small>No jobs yet.</small></li>";
    if (lastCleanup) $("msg").textContent = "Last cleanup: " + new Date(lastCleanup).toLocaleTimeString();
  }
  $("f").onsubmit = async (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: d.get("type"), input: d.get("input"), delay: Number(d.get("delay")) }),
    });
    if (!res.ok) alert((await res.json()).error);
    refresh();
  };
  $("schedule").onclick = async () => {
    const res = await fetch("/api/schedules", { method: "POST" }).then((r) => r.json());
    $("msg").textContent = res.scheduleId ? "Schedule " + res.scheduleId + " runs " + res.cron : res.error;
  };
  refresh();
  setInterval(refresh, 1000);
</script>
</body>
</html>
`;
