import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Only unit tests.
    include: ["src-bookmarklet/**/*.test.ts"],
    // Fake browser for all tests (uses happy-dom package)
    environment: "happy-dom",
    // Put spied functions back to their originals before each test
    restoreMocks: true,
  },
});
