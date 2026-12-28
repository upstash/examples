"use client"
import { useState } from 'react';

export default function Home() {
  const [status, setStatus] = useState({
    success: true,
    count: 0,
    lastCalled: 'Never',
  });
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('');

  const handleClick = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/increment');
      const data = await res.json();

      if (data.success) {
        setStatus(data);
        setMessage('');
      } else {
        setMessage(data.message || 'Error fetching data.');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setStatus({
        success: false,
        count: 0,
        lastCalled: 'Unknown',
      });
      setMessage('Error fetching data. Please check the environment variables.');
    } finally {
      setLoading(false)
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Get Started with Upstash Redis</h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        A counter stored in Redis. See the{" "}
        <a className="underline" href="https://upstash.com/docs/redis/overall/getstarted">
          docs
        </a>{" "}
        and the{" "}
        <a className="underline" href="https://github.com/upstash/examples/tree/main/examples/nextjs-with-redis">
          source
        </a>
        .
      </p>

      <div className="mt-6 rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
          <dt className="text-neutral-600 dark:text-neutral-400">Count</dt>
          <dd className="font-medium tabular-nums">{status.count}</dd>
          <dt className="text-neutral-600 dark:text-neutral-400">Last called</dt>
          <dd>{status.lastCalled}</dd>
        </dl>
        <button
          disabled={loading}
          className="mt-5 rounded-md bg-[#00C98D] px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-[#00b57f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C98D]"
          onClick={handleClick}
        >
          Increment
        </button>
        {message && (
          <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
            Something went wrong: {message}
          </p>
        )}
      </div>
    </main>
  );
}
