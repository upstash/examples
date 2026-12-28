import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

/** Runs the function in api/ on the Vite server, so you don't need another tool for local development. */
function serverlessFunction() {
  const middleware = async (req, res, next) => {
    try {
      const { GET } = await import("./api/notification.js");
      const response = await GET(new Request(new URL(req.originalUrl, "http://localhost")));
      res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text());
    } catch (error) {
      next(error);
    }
  };
  const configure = (server) => void server.middlewares.use("/api/notification", middleware);

  return { name: "serverless-function", configureServer: configure, configurePreviewServer: configure };
}

export default defineConfig(({ mode }) => {
  // Makes .env available to the function. Vite doesn't send these variables to the browser.
  Object.assign(process.env, loadEnv(mode, process.cwd(), "UPSTASH_"));

  return {
    plugins: [react(), serverlessFunction()],
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/setupTests.js",
    },
  };
});
