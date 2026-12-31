import { defineConfig } from "vitest/config";

import packageJson from "./package.json" with { type: "json" };
import { resolve } from "path";

const releaseId = `${packageJson.name}@${packageJson.version}`;

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(releaseId),
  },
  test: {
    environment: "jsdom",
    maxWorkers: 2,
    globals: false,
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
});
