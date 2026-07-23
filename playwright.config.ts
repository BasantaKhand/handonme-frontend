import { defineConfig, devices } from "@playwright/test";

/**
 * E2E config for HandOnMe.
 *
 * Runs against the Next.js app on http://localhost:3000. The frontend and
 * backend dev servers are started automatically (or reused if already up).
 * The backend must be able to reach MongoDB and the database should be seeded
 * (npm run seed in HandOnMe-Backend) so demo logins like basanta@example.com work.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "playwright-report/results.json" }],
  ],

  use: {
    baseURL: "http://localhost:3000",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // Start both servers automatically; reuse them if already running locally.
  webServer: [
    {
      command: "npm run dev",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: "npm --prefix ../HandOnMe-Backend run dev",
      url: "http://localhost:5000",
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
