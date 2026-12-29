import { defineConfig } from "@playwright/test";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const baseHost = new URL(baseURL).hostname;
const launchArgs = ["--no-sandbox", "--disable-gpu"];
if (baseHost !== "127.0.0.1" && baseHost !== "localhost") {
  launchArgs.push(`--host-resolver-rules=MAP ${baseHost} 127.0.0.1`);
}

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL,
    channel: "chrome",
    ignoreHTTPSErrors: baseURL.startsWith("https://"),
    launchOptions: { args: launchArgs },
    trace: "retain-on-failure",
  },
});
