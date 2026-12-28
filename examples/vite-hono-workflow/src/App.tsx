import { type FormEvent, useEffect, useState } from "react";

type Job = {
  state: "RUN_STARTED" | "RUN_SUCCESS" | "RUN_FAILED" | "RUN_CANCELED";
  steps: { name: string; state: string }[];
  result?: string;
};

const labels: Record<string, string> = {
  "collect-data": "Collect the data",
  "wait-for-export": "Wait for the export",
  analyze: "Analyze it",
  "write-report": "Write the report",
};

// The browser only talks to our own API. The QStash token stays on the server.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}

export default function App() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const running = jobId !== null && (job === null || job.state === "RUN_STARTED");

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const topic = new FormData(event.currentTarget).get("topic");
    setError("");
    setJobId(null);
    setJob(null);
    setStarting(true);
    try {
      const { id } = await request<{ id: string }>("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      setJobId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setStarting(false);
    }
  }

  // Ask for the progress every second until the job is done.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(async () => {
      try {
        setJob(await request<Job>(`/api/jobs/${jobId}`));
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [jobId, running]);

  // The steps run one after another, so the first unfinished one is active.
  const active = job?.steps.findIndex((step) => step.state !== "STEP_SUCCESS");
  const activeLabel = job?.state === "RUN_STARTED" ? "Running" : "Stopped";

  return (
    <main>
      <h1>Create a report</h1>
      <p className="muted">
        Upstash Workflow runs the job in the background. This page only shows its progress.
      </p>

      <form onSubmit={start}>
        <label htmlFor="topic">Topic</label>
        <input id="topic" name="topic" defaultValue="weekly signups" maxLength={100} required />
        <button disabled={starting || running}>{starting || running ? "Working..." : "Start"}</button>
      </form>

      {job && (
        <ol className="list" aria-live="polite">
          {job.steps.map((step, i) => (
            <li key={step.name} className="step">
              <span>{labels[step.name] ?? step.name}</span>
              <span className={i === active ? "" : "muted"}>
                {step.state === "STEP_SUCCESS" ? "Done" : i === active ? activeLabel : "Waiting"}
              </span>
            </li>
          ))}
        </ol>
      )}
      {(starting || running) && !job && !error && <p className="muted">Starting the job...</p>}
      {(job?.state === "RUN_FAILED" || job?.state === "RUN_CANCELED") && (
        <p className="error">The job stopped before it was done. Please start it again.</p>
      )}
      {job?.result && <p>{job.result}</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}
