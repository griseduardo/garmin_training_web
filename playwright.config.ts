import { defineConfig, devices } from "@playwright/test";
import { appServer, stubBackendServer } from "./e2e/support/servers";

export default defineConfig({
  testDir: "./e2e",
  testIgnore: "**/dev/**",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: appServer.url },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    stubBackendServer,
    { ...appServer, command: "npm run build && npm run start -- --port 4000" },
  ],
});
