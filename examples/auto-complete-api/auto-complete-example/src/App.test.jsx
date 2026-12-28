import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the input and a link to the tutorial", () => {
  render(<App />);
  expect(screen.getByPlaceholderText("Type a country")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /the blog post/i })).toBeInTheDocument();
});
