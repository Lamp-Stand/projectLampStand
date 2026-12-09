import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Matches the "@/*" path alias in tsconfig.json.
    alias: { "@": path.resolve(import.meta.dirname) },
  },
  test: {
    environment: "edge-runtime",
  },
});
