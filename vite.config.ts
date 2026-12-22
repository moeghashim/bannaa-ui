import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  base: process.env.BASE_PATH ?? "/bannaa-ui/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Defer Recharts in the site catalogue without changing installed files.
      "@/components/chart-line": resolve(
        import.meta.dirname,
        "./src/site-charts.tsx"
      ),
      "@/components/chart-bar": resolve(
        import.meta.dirname,
        "./src/site-charts.tsx"
      ),
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
})
