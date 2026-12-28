import logo from "./logo.svg";
import "./App.css";
import { ToastContainer, toast } from "react-toastify";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        const version = localStorage.getItem("notification-version") ?? 0;
        const response = await fetch(`/api/notification?version=${version}`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`The notification API returned ${response.status}`);
        }
        const notification = await response.json();
        if (notification) {
          localStorage.setItem("notification-version", notification.version + 1);
          toast(notification.message);
        }
      } catch (e) {
        if (!controller.signal.aborted) {
          console.error(e);
        }
      }
    }
    fetchData();

    return () => controller.abort();
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.jsx</code> and save to reload.
        </p>
        <a className="App-link" href="https://react.dev" target="_blank" rel="noopener noreferrer">
          Learn React
        </a>
      </header>
      <ToastContainer />
    </div>
  );
}

export default App;
