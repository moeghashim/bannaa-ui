# Setup

Use Node 24 and npm.

## New app

In an empty folder, or beside existing projects, create a Vite app in `demo` with the store dashboard included.

```sh
npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo moeghashim/bannaa-ui/dashboard
```

Work inside `demo`. The command leaves the entry point alone, so replace `src/main.tsx` with this. For a different screen, render your own component inside `BannaaProvider`.

```tsx
import "./index.css"
import { createRoot } from "react-dom/client"
import { BannaaProvider } from "@/components/bannaa"
import { Dashboard } from "@/components/dashboard"

createRoot(document.getElementById("root")!).render(
  <BannaaProvider><Dashboard /></BannaaProvider>
)
```

Set `<html lang="ar" dir="rtl">` in `index.html`. Run `npm run build` to check types, then `npm run dev`.

## Existing app

Needs React, Tailwind CSS 4 and shadcn with UI SDK and RTL. Run `npx shadcn@latest add moeghashim/bannaa-ui/start`, set `<html lang="ar" dir="rtl">` and wrap the app in `BannaaProvider` from `@/components/bannaa`. Replace any existing theme provider so only one controls dark mode. In Next.js, add `suppressHydrationWarning` to the html element.

## Choose items

Add an item with `npx shadcn@latest add moeghashim/bannaa-ui/<item>`, always with this full path. The current items are listed in https://moeghashim.github.io/bannaa-ui/llms.txt.
Use start for settings, arabic for standalone formatting, chart-line for trends, chart-bar for comparisons and data-table for tables with filters and bulk editing.
Use existing shadcn components for individual controls.

Choose bannaa for a warm default, terminal for dense tools, diwan for editorial pages or zellij for a vivid interface.
Use useBannaa().update to change theme, mode, digits and calendar independently.

## Agents and MCP

Setup for each coding agent is in https://github.com/moeghashim/bannaa-ui/blob/main/docs/agents.md. The shadcn MCP server is optional. The commands above work without it.
