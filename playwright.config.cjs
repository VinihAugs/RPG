const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  expect: { timeout: 10000 },
  testDir: "./tests",
  testMatch: "**/*.spec.cjs",
  workers: 1,
  timeout: 120000,
  use: {
    baseURL: "http://127.0.0.1:4180",
    channel: process.env.PW_CHANNEL || undefined,
    reducedMotion: "reduce",
  },
  projects: ["pt-BR", "en", "ja"].flatMap((locale) => [
    {
      name: locale + "-desktop",
      use: { locale, viewport: { width: 1366, height: 860 } },
    },
    {
      name: locale + "-mobile",
      use: {
        locale,
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ]),
  webServer: [
    {
      command: "node tests/start.cjs",
      url: "http://127.0.0.1:3180/api/health",
      timeout: 180000,
    },
    {
      command: "npm run dev -w apps/frontend -- --port 4180",
      url: "http://127.0.0.1:4180",
      env: {
        VITE_API_URL: "http://127.0.0.1:3180/api",
        VITE_GOOGLE_CLIENT_ID: "",
      },
    },
  ],
});
