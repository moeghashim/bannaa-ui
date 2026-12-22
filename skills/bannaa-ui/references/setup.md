# Setup

Use a React project with Tailwind 4, shadcn UI SDK and RTL enabled.
For a clean Vite project, run `npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo`.
Work inside the new project. After the registry reaches main, install the requested item with
`npx shadcn@latest add moeghashim/bannaa-ui/generate`. Substitute an item from the current registry when needed.

Wrap the app in BannaaProvider from @/components/bannaa. Set lang="ar" and dir="rtl" on html.
Use start for settings, arabic for standalone formatting, chart-line for trends and chart-bar for comparisons.
Use existing shadcn components for individual controls. Check llms.txt for additional registry items.

Choose bannaa for a warm default, terminal for dense tools, diwan for editorial pages or zellij for a vivid interface.
Use useBannaa().update to change theme, mode, digits and calendar independently.

For VS Code, run `npx shadcn@latest mcp init --client vscode` in the app, review the generated workspace configuration and start the server in the MCP panel. Ask the agent to inspect available shadcn components before adding one. Use the explicit GitHub item path for Bannaa.
