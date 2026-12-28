import { useEffect, useState } from "react";

type Poll = {
  question: string;
  options: { id: string; label: string; votes: number }[];
};

// The browser only talks to our own API. The Redis token stays on the server.
async function request(path: string, init?: RequestInit): Promise<Poll> {
  const res = await fetch(path, init);
  if (res.status === 429) {
    throw new Error(`Too many votes. Try again in ${res.headers.get("Retry-After")} seconds.`);
  }
  if (!res.ok) throw new Error("Something went wrong. Please try again.");
  return res.json();
}

export default function App() {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState("");

  async function update(path: string, init?: RequestInit) {
    try {
      setPoll(await request(path, init));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  useEffect(() => {
    update("/api/poll");
  }, []);

  async function vote(option: string) {
    setVoting(true);
    await update("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ option }),
    });
    setVoting(false);
  }

  const total = poll?.options.reduce((sum, option) => sum + option.votes, 0) ?? 0;

  return (
    <main>
      <h1>{poll?.question ?? "Live poll"}</h1>
      <p className="muted">Votes are counted in Upstash Redis, five per minute at most.</p>

      {poll && (
        <>
          <ul className="list">
            {poll.options.map(({ id, label, votes }) => (
              <li key={id}>
                <div className="option">
                  <div>
                    <span>{label}</span>
                    <span className="muted">{votes}</span>
                  </div>
                  <progress value={votes} max={total || 1} aria-label={`Share of ${label}`} />
                </div>
                <button onClick={() => vote(id)} disabled={voting} aria-label={`Vote for ${label}`}>
                  Vote
                </button>
              </li>
            ))}
          </ul>
          <p className="muted">{total === 0 ? "No votes yet. Cast the first one." : `${total} ${total === 1 ? "vote" : "votes"}`}</p>
        </>
      )}
      {!poll && !error && <p className="muted">Loading...</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}
