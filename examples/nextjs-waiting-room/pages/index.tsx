import Head from "next/head";

export default function Home() {
  return (
    <main>
      <Head>
        <title>Waiting Room Demo</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>Waiting Room Demo</h1>
      <p className="muted">You are in. Your place is free again when you do not visit for 30 seconds.</p>

      <div className="card">
        Visit this site from a different browser. You see the waiting room when the capacity is full. Check{" "}
        <a href="https://github.com/upstash/examples/tree/main/examples/nextjs-waiting-room">this project</a> to set up a
        waiting room for your website.
      </div>
    </main>
  );
}
