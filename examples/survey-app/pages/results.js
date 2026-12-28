import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Results() {
  const [surveyData, setSurveyData] = useState();
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/results")
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with ${res.status}`);
        return res.json();
      })
      .then((response) => setSurveyData(response.data))
      .catch((error) => {
        console.error(error);
        setError(true);
      });
  }, []);

  return (
    <main>
      <Head>
        <title>Survey Results</title>
      </Head>

      <h1>Survey Results</h1>
      <p className="muted">
        <Link href="/">Back to the survey</Link>
      </p>

      {error && (
        <p role="alert" className="error">
          We could not load the results.
        </p>
      )}
      {!surveyData && !error && <p>Loading...</p>}
      {surveyData?.length === 0 && <p>No answers yet.</p>}
      {surveyData?.map((data, index) => (
        <dl className="card" key={index}>
          <dt>Rating</dt>
          <dd>{data.rating}</dd>
          <dt>Recommendation</dt>
          <dd>{String(data.recommendation) === "true" ? "Yes" : "No"}</dd>
          <dt>Comment</dt>
          <dd>{data.comment || "None"}</dd>
        </dl>
      ))}
    </main>
  );
}
