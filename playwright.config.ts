import { defineConfig, devices } from "@playwright/test";

/* Tests for the paths that make money.
   - "unit": pure logic (WhatsApp message builder), no browser needed
   - "mobile": the real site in a phone-sized Chromium
   Run `npm run build` first; the preview server starts automatically. */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  timeout: 45_000,
  use: {
    baseURL: "http://localhost:4173",
    trace: "retain-on-failure",
    locale: "ar-SY",
  },
  webServer: {
    command: "npm run preview",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: "unit", testMatch: /unit\/.*\.spec\.ts/ },
    {
      name: "mobile",
      testMatch: /e2e\/.*\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
  ],
});
