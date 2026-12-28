import useSWR from "swr";

type CovidData = {
  data: { country: string; cases: number; deaths: number }[];
  type: "redis" | "api";
  latency: number;
};

async function fetcher(url: string): Promise<CovidData> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  return res.json();
}

export default function Home() {
  const { data, error, isValidating, mutate } = useSWR("/api/data", fetcher, { revalidateOnFocus: false });

  return (
    <div className="mt-6 rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          {error && "An error has occurred."}
          {!error && !data && "Loading..."}
          {!error && data && (
            <>
              Loaded from <b>{data.type === "redis" ? "Redis" : "the API"}</b> in <b>{data.latency}</b> milliseconds.
            </>
          )}
        </p>
        <button
          className="rounded-md bg-[#00C98D] px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-[#00b57f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C98D]"
          disabled={isValidating}
          onClick={() => mutate()}
        >
          Reload
        </button>
      </div>

      {data && (
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-neutral-600 dark:text-neutral-400">
            <tr>
              <th className="py-2 font-medium">Country</th>
              <th className="py-2 text-right font-medium">Cases</th>
              <th className="py-2 text-right font-medium">Deaths</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((item) => (
              <tr key={item.country} className="border-t border-neutral-200 dark:border-neutral-800">
                <td className="py-2">{item.country}</td>
                <td className="py-2 text-right tabular-nums">{item.cases.toLocaleString("en-US")}</td>
                <td className="py-2 text-right tabular-nums">{item.deaths.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
