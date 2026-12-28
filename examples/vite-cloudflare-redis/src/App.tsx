import { useEffect, useState } from "react";

type Visits = {
  country: string;
  countries: { country: string; visitors: number }[];
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string) {
  // Cloudflare sends XX for an unknown country and T1 for the Tor network.
  if (code === "XX") return "Unknown";
  if (code === "T1") return "Tor network";
  return regionNames.of(code) ?? code;
}

export default function App() {
  const [visits, setVisits] = useState<Visits | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Calls our own Worker. The Redis token never reaches the browser.
    fetch("/api/visit", { method: "POST" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(setVisits)
      .catch(() => setError(true));
  }, []);

  return (
    <main>
      <h1>Visitors by country</h1>
      <p className="muted">
        A Cloudflare Worker reads your country and counts it in Upstash Redis, once a day per visitor.
      </p>

      {visits && (
        <>
          <ol className="list">
            {visits.countries.map(({ country, visitors }) => (
              <li key={country} className="country">
                <span>{countryName(country)}</span>
                <span className="muted">{visitors}</span>
              </li>
            ))}
          </ol>
          <p className="muted">Your country: {countryName(visits.country)}</p>
        </>
      )}
      {!visits && !error && <p className="muted">Loading...</p>}
      {error && (
        <p className="error" role="alert">
          Could not load the visitors. Please reload the page.
        </p>
      )}
    </main>
  );
}
