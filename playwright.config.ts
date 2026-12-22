import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  workers: 1,
  use: { baseURL: "http://localhost:5173/bannaa-ui/", reducedMotion: "reduce" },
  webServer: {
    command: "npm run dev -- --strictPort",
    url: "http://localhost:5173/bannaa-ui/",
    reuseExistingServer: !process.env.CI,
  },
})
