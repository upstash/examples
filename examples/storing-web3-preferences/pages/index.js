import Head from "next/head";
import { useEffect, useState } from "react";
import detectEthereumProvider from "@metamask/detect-provider";

import Showcase from "../components/sampleComponent";

export default function Home() {
  const [accountAddress, setAccountAddress] = useState(null);
  const [userSettings, setUserSettings] = useState(null);
  const [error, setError] = useState("");

  const themePreference = userSettings?.themePreference ?? "light";
  const greetingMessage = userSettings?.greetingMessage ?? "Anonymous Person";

  // eth_accounts returns the account if the user connected before, eth_requestAccounts asks the user
  async function loadAccount(method) {
    setError("");
    const provider = await detectEthereumProvider({ silent: true });
    if (!provider) return setError("MetaMask was not found. Please install it to connect.");

    try {
      const [address] = await provider.request({ method });
      if (!address) return;
      setUserSettings(await getPreferences(address));
      setAccountAddress(address);
    } catch (error) {
      console.error(error);
      setError("Could not connect the account.");
    }
  }

  async function getPreferences(address) {
    const res = await fetch(`/api/${address}`);
    if (!res.ok) throw new Error(`Request failed with ${res.status}`);
    const data = await res.json();
    return data.result;
  }

  async function setPreferences(preferences) {
    setError("");
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountID: accountAddress, themePreference, greetingMessage, ...preferences }),
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setUserSettings(await getPreferences(accountAddress));
    } catch (error) {
      console.error(error);
      setError("Could not store the preferences.");
    }
  }

  function saveGreeting(e) {
    e.preventDefault();
    setPreferences({ greetingMessage: e.target.greeting.value });
    e.target.reset();
  }

  useEffect(() => {
    loadAccount("eth_accounts");
  }, []);

  return (
    <main>
      <Head>
        <title>Web3 Preferences Holder</title>
      </Head>

      <h1>Web3 Preferences Holder</h1>
      <p className="muted">Keeps the preferences of a user across websites, with the wallet address as the key.</p>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <div className="card">
        {accountAddress ? (
          <>
            <p className="muted address">Connected as {accountAddress}</p>
            <form onSubmit={saveGreeting}>
              <input type="text" name="greeting" aria-label="Call me" placeholder="Call me..." required />
              <button>Save</button>
            </form>
            <button
              className="secondary"
              onClick={() => setPreferences({ themePreference: themePreference === "light" ? "dark" : "light" })}
            >
              Use the {themePreference === "light" ? "dark" : "light"} theme
            </button>
          </>
        ) : (
          <button onClick={() => loadAccount("eth_requestAccounts")}>Connect MetaMask</button>
        )}
      </div>

      <Showcase userSettings={userSettings} />
    </main>
  );
}
