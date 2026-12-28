import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  // jsdom has no matchMedia
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

test("shows the latest notification, and asks for newer ones after it", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ message: "Hello", version: 3 })));

  render(<App />);

  expect(await screen.findByText("Hello")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/notification?version=0", expect.anything());
  expect(localStorage.getItem("notification-version")).toBe("4");
});

test("shows nothing when there is no notification", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(null)));

  render(<App />);

  expect(await screen.findByRole("heading", { name: "Serverless Notification API" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
