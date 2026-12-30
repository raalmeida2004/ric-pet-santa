import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    // Starting the in-memory database can take a few seconds.
    hookTimeout: 60_000,
    testTimeout: 20_000,
  },
});
