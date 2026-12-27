import { defineConfig } from "@playwright/test";

/**
 * E2E runs against a vite preview of the built dist/.
 * - E2E_PREFIX=/streamlit-mastery  → preview serves with the matching
 *   VITE_BASE (tests the GitHub Pages layout).
 * - default (no prefix)            → plain "/" build.
 */
const prefix = process.env.E2E_PREFIX ?? "";

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:4173${prefix}/`,
    trace: "off",
  },
  webServer: {
    command: `npx vite preview --port 4173 --strictPort --host 127.0.0.1`,
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 30_000,
    env: {
      VITE_BASE: `${prefix}/`,
    },
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
});
