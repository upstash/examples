import Head from "next/head";
import Link from "next/link";
import { useState } from "react";

const Option = ({ name, value, label }) => (
  <label>
    <input type="radio" name={name} value={value} required /> {label}
  </label>
);

export default function Home() {
  const [status, setStatus] = useState("idle");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;

    const data = {
      rating: form.rating.value,
      recommendation: form.recommendation.value,
      comment: form.comment.value,
    };

    // send data to backend
    setStatus("sending");
    try {
      const res = await fetch("/api/submit", {
        body: JSON.stringify(data),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      form.reset();
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  return (
    <main>
      <Head>
        <title>Survey App</title>
      </Head>

      <h1>Survey App</h1>
      <p className="muted">
        The answers are stored in Upstash Redis. <Link href="/results">See the results</Link>
      </p>

      <form className="card" onSubmit={handleSubmit}>
        <fieldset>
          <legend>How do you feel about our products/services?</legend>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
            <Option key={value} name="rating" value={value} label={value} />
          ))}
        </fieldset>

        <fieldset>
          <legend>Would you recommend us to your colleagues?</legend>
          <Option name="recommendation" value="true" label="Yes" />
          <Option name="recommendation" value="false" label="No" />
        </fieldset>

        <label>
          Please share your thoughts (optional)
          <textarea name="comment" placeholder="This is what I liked most/this is what you can improve..." />
        </label>

        <button disabled={status === "sending"}>Submit</button>
        {status === "sent" && (
          <p role="status" className="muted">
            Thank you for your feedback!
          </p>
        )}
        {status === "failed" && (
          <p role="alert" className="error">
            We could not save your answers. Please try again.
          </p>
        )}
      </form>
    </main>
  );
}
