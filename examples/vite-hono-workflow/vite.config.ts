import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // In development, Vite serves the app and forwards API calls to the server.
    proxy: { "/api": "http://localhost:3001" },
  },
});
