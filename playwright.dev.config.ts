import { defineConfig, devices } from "@playwright/test";
import { appServer, stubBackendServer } from "./e2e/support/servers";

export default defineConfig({
  testDir: "./e2e/dev",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: appServer.url },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [stubBackendServer, { ...appServer, command: "npm run dev -- --port 4000" }],
});
