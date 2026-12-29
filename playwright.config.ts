import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4000";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run start -- --port 4000",
    url: baseURL,
    timeout: 180_000,
  },
});
