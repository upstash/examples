"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Ping } from "../libs/healthcheck";
import { schedules } from "../libs/schedules";
import { button, card, input, muted, secondaryButton } from "../styles";
import { Chart } from "./Chart";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed with ${res.status}`);
  return data;
}

export function Dashboard({ healthcheck }: { healthcheck: { url: string; schedule: string } | null }) {
  const router = useRouter();
  const [pings, setPings] = useState<Ping[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const url = healthcheck?.url;

  const loadPings = useCallback(async () => {
    setPings(url ? await api<Ping[]>("/api/ping") : []);
  }, [url]);

  // Poll for the results of the scheduled pings
  useEffect(() => {
    const load = () => loadPings().catch((error) => setError(error.message));
    load();
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
  }, [loadPings]);

  async function run(action: () => Promise<unknown>) {
    setPending(true);
    setError("");
    try {
      await action();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setPending(false);
    }
  }

  const saveSchedule = (data: FormData) =>
    run(async () => {
      await api("/api/updateSchedule", {
        method: "POST",
        body: JSON.stringify({ url: data.get("url"), schedule: data.get("schedule") }),
      });
      router.refresh();
    });

  return (
    <>
      <form
        key={url}
        // Not a form action: React resets the inputs after an action, also when it failed
        onSubmit={(event) => { event.preventDefault(); saveSchedule(new FormData(event.currentTarget)); }}
        className={`flex flex-col gap-3 sm:flex-row sm:items-end ${card}`}
      >
        <label className="flex-1 space-y-1 text-sm">
          <span>URL</span>
          <input name="url" type="url" required defaultValue={url} placeholder="https://example.com" className={input} />
        </label>
        <label className="space-y-1 text-sm">
          <span>Schedule</span>
          <select name="schedule" defaultValue={healthcheck?.schedule} className={input}>
            {Object.entries(schedules).map(([cron, title]) => (
              <option key={cron} value={cron}>{title}</option>
            ))}
          </select>
        </label>
        <button disabled={pending} className={button}>{healthcheck ? "Update" : "Create schedule"}</button>
      </form>

      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}

      {healthcheck && (
        <section className={`space-y-4 ${card}`}>
          <p className={muted}>
            Checking <b className="break-all">{healthcheck.url}</b> {schedules[healthcheck.schedule]}
          </p>
          {pings.length > 0 ? (
            <Chart pings={pings} />
          ) : (
            <p className={`py-24 text-center ${muted}`}>No results yet. Send a ping, or wait for the schedule.</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              disabled={pending}
              className={secondaryButton}
              onClick={() => run(async () => { await api("/api/ping", { method: "POST" }); await loadPings(); })}
            >
              Send ping
            </button>
            <button
              disabled={pending}
              className={secondaryButton}
              onClick={() => run(async () => { await api("/api/ping", { method: "DELETE" }); await loadPings(); })}
            >
              Reset results
            </button>
            <button
              disabled={pending}
              className={secondaryButton}
              onClick={() => run(async () => { await api("/api/updateSchedule", { method: "DELETE" }); router.refresh(); })}
            >
              Delete schedule
            </button>
          </div>
        </section>
      )}
    </>
  );
}
