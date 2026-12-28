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
    <main>
      <h1>Serverless Notification API</h1>
      <p className="description">
        This page asks the API for the latest notification in Upstash Redis when it loads, and shows each one
        once.
      </p>
      <p className="description">Add a notification with a higher version, then reload the page to see it.</p>
      <ToastContainer theme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"} />
    </main>
  );
}

export default App;
