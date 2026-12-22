# Set up your coding agent

Bannaa UI ships one skill that teaches an agent to install the kit, choose components and check Arabic screens. Most coding agents read it from the same folder.

## 1. Install the skill

Run this in your project, or in an empty folder for a new app.

```sh
npx skills@latest add moeghashim/bannaa-ui --skill bannaa-ui -a universal claude-code -y
```

It writes `.agents/skills/bannaa-ui` and links it from `.claude/skills` for Claude Code. Commit both, so teammates, cloud agents and new worktrees get them too. Add `-g` to install it for all your projects instead.

## 2. Ask for a screen

Start your agent in that folder and paste this.

```text
Use the bannaa-ui skill. Create a new Arabic app with a customers page: a table
of customers with search, filters and bulk editing, in the Terminal theme.
Build it and tell me how to open it.
```

For an existing app, say “Add to this app” instead of “Create a new Arabic app”.

## Each agent

| Agent | After step 1 |
| --- | --- |
| **Codex** | Run `codex` and paste the request. Type `$bannaa-ui` to name the skill yourself. Allow network access when asked, because the kit is downloaded. |
| **Claude Code** | Run `claude` and paste the request. `/bannaa-ui` also starts the skill. |
| **Amp** | Run `amp` and paste the request. `amp skill list` shows whether it was found. |
| **T3 Code** | Open the folder as a project, choose Codex, Claude Code or another installed agent, and paste the request. T3 Code runs that agent, so there is nothing extra to install. Commit the skill first if your threads use worktrees. |
| **Grok Build** | Run `grok` and paste the request. |
| **Grok Bot** | A separate app that does not read your project folder. See below. |
| **Cursor, GitHub Copilot, Gemini CLI, OpenCode, Windsurf** | Open the folder and paste the request. |
| **Anything else** | Paste the prompt below. |

### Grok Bot, web chats and other agents

These have no project folder to read a skill from, so give them the links.

```text
Build an Arabic RTL app with Bannaa UI. Read
https://moeghashim.github.io/bannaa-ui/llms.txt
and https://github.com/moeghashim/bannaa-ui/blob/main/skills/bannaa-ui/SKILL.md
and follow them. Create a store dashboard in the Bannaa theme.
```

Grok Bot hands app building to a Cloud Agent in Grok Build. To reuse the instructions, ask it to “save these instructions as a skill called bannaa-ui”.

## Optional: the shadcn MCP server

MCP lets an agent browse shadcn components. The skill works without it.

| Agent | Command |
| --- | --- |
| Claude Code | `npx shadcn@latest mcp init --client claude` |
| Cursor | `npx shadcn@latest mcp init --client cursor` |
| VS Code | `npx shadcn@latest mcp init --client vscode`, then start the server in the MCP panel |
| OpenCode | `npx shadcn@latest mcp init --client opencode` |
| Codex | `codex mcp add shadcn -- npx shadcn@latest mcp` |
| Amp | `amp mcp add shadcn -- npx shadcn@latest mcp` |
| Grok Build | `grok mcp add shadcn -- npx shadcn@latest mcp` |

Run these inside the app’s folder and restart the agent afterwards. The Codex and Amp commands apply to all your projects.

## What we tested

On 22 December 2026, Codex and Claude Code each built the request in step 2 from an empty folder with only the skill installed. Both apps compiled, opened in the Terminal theme without errors, found أحمد when we searched for احمد and showed the bulk editing bar when rows were selected. Amp listed the skill. The other agents follow their published documentation and have not been run with Bannaa: [Grok Build](https://docs.grok.com/build/features/skills-plugins-marketplaces), [Grok Bot](https://docs.grok.com/grok-bot/overview), [Amp](https://ampcode.com/docs/customize/skills), [Codex](https://learn.chatgpt.com/docs/build-skills), [T3 Code](https://github.com/pingdotgg/t3code).
