import { defineConfig } from "@playwright/test"
// Parallel checkouts need their own port, or they would test each other.
const port = process.env.PORT ?? "5173"
const url = `http://localhost:${port}/bannaa-ui/`
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  workers: 1,
  use: { baseURL: url, reducedMotion: "reduce" },
  webServer: {
    command: `npm run dev -- --strictPort --port ${port}`,
    url,
    reuseExistingServer: !process.env.CI,
  },
})
