import Head from "next/head";
import { useState } from "react";

export default function Home() {
  const [response, setResponse] = useState<string>();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function callApi() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/hello");
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setResponse(await res.text());
    } catch (error) {
      console.error(error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <Head>
        <title>Next.js API with Upstash Redis</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>Next.js API with Upstash Redis</h1>
      <p className="muted">An API route counts its requests per country in Redis.</p>

      <div className="card">
        <button onClick={callApi} disabled={loading}>
          Call the API
        </button>
        <p role="status">{response ?? "The response shows up here."}</p>
        {error && (
          <p role="alert" className="error">
            The request failed. Check the environment variables.
          </p>
        )}
      </div>
    </main>
  );
}
