<div align="center">

# Bannaa UI · بنّاء

Build Arabic RTL apps with React, shadcn/ui and Vercel UI SDK. Copy a screen into your project or generate one from a structured description.

واجهات عربية جاهزة للبناء، من اليمين إلى اليسار

[**bannaa.ai/ui →**](https://www.bannaa.ai/ui) · [English](https://www.bannaa.ai/ui?lang=en) · [Install](https://www.bannaa.ai/ui?install) · [Credits](CREDITS.md)

</div>

## Four themes, one interface

Each link opens the live preview in that theme. Every theme has light and dark modes.

| [Bannaa · بنّاء](https://www.bannaa.ai/ui?dashboard#bannaa) | [Terminal · طرفية](https://www.bannaa.ai/ui?dashboard#terminal) |
| --- | --- |
| [![Arabic store dashboard in the warm cream and green Bannaa theme](.github/assets/bannaa.png)](https://www.bannaa.ai/ui?dashboard#bannaa) | [![The same dashboard in the monospace Terminal theme](.github/assets/terminal.png)](https://www.bannaa.ai/ui?dashboard#terminal) |
| [**Diwan · ديوان**](https://www.bannaa.ai/ui?dashboard#diwan) | [**Zellij · زليج**](https://www.bannaa.ai/ui?dashboard#zellij) |
| [![The same dashboard in the ruled black and red Diwan theme](.github/assets/diwan.png)](https://www.bannaa.ai/ui?dashboard#diwan) | [![The same dashboard in the cobalt and saffron Zellij theme](.github/assets/zellij.png)](https://www.bannaa.ai/ui?dashboard#zellij) |

## Start with one command

**New project.** This creates a Vite app in `demo` with the dashboard, Arabic helpers, local fonts and all four themes.

```sh
npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo moeghashim/bannaa-ui/dashboard
```

Then [paste the entry point](docs/guide.md#run-the-dashboard) and run `npm run dev`.

**Existing project** using shadcn, UI SDK, RTL and Tailwind CSS 4

```sh
npx shadcn@latest add moeghashim/bannaa-ui/start
```

Set `<html lang="ar" dir="rtl">` and wrap your app in `BannaaProvider` from `@/components/bannaa`. UI SDK is in beta. [Tested versions and Next.js notes](docs/guide.md#run-the-dashboard).

## What’s inside

| Try it | Use it |
| --- | --- |
| [Arabic search, dates, digits and plurals](https://www.bannaa.ai/ui) | [Arabic helpers](docs/guide.md#arabic-helpers-and-charts) |
| [Components, charts and date picker](https://www.bannaa.ai/ui?components) | [Umm al-Qura coverage](docs/guide.md#hijri-dates) · [Component checks and limits](docs/component-status.md) |
| [Store dashboard](https://www.bannaa.ai/ui?dashboard) with orders, products, customers, invoices, reports and settings | [Pages and links](docs/guide.md#dashboard-pages) · [Data table with filters and bulk editing](docs/guide.md#data-table) |
| [Assistant that answers with charts, tables and forms](https://www.bannaa.ai/ui?dashboard=assistant) | [Connect your model](docs/guide.md#interactive-assistant) |
| [Login, settings, invoice, chat and states](https://www.bannaa.ai/ui?blocks) | [Block APIs](docs/guide.md#arabic-screens) |

## For coding agents

Works with Codex, Claude Code, Amp, T3 Code, Grok, Cursor, Copilot, Gemini CLI, OpenCode and others. Run this in your project or an empty folder.

```sh
npx skills@latest add moeghashim/bannaa-ui --skill bannaa-ui -a universal claude-code -y
```

Then ask your agent.

> Use the bannaa-ui skill. Create a new Arabic app with a customers page: a table of customers with search, filters and bulk editing, in the Terminal theme.

[Steps for each agent, Grok Bot and MCP](docs/agents.md) · [llms.txt](https://www.bannaa.ai/ui/llms.txt) · [The skill](skills/bannaa-ui/SKILL.md)

## Make a theme

[Preview and download a theme](https://www.bannaa.ai/ui?themes). After installing the JSON, import its CSS and register its name with `<BannaaProvider themes={["acme"]} defaultTheme="acme">`. A saved preference takes priority. [CLI, contrast checks and setup](docs/guide.md#make-a-theme).

## Chat that answers with UI

[![The assistant answering an Arabic question with a bar chart of sales by city](.github/assets/assistant.png)](https://www.bannaa.ai/ui?dashboard=assistant)

```sh
npx shadcn@latest add moeghashim/bannaa-ui/assistant
```

[Try it](https://www.bannaa.ai/ui?dashboard=assistant): ask about sales, late orders or stock, or add an order from the chat. The demo computes its replies from the store data on the page, with no AI model and no API key. To use your own model, replace one function, `respond`. [Server route and setup](docs/guide.md#interactive-assistant).

Add a chat box that floats above any page. It offers a question, and Tab accepts it. On the dashboard it opens the conversation in a side panel. [Try it](https://www.bannaa.ai/ui?dashboard) · [Setup](docs/guide.md#chat-box).

```sh
npx shadcn@latest add moeghashim/bannaa-ui/chat-bar
```

## Generate screens

[Edit a recorded example](https://www.bannaa.ai/ui?generate). The preview makes no model calls. Use the catalogue with your own provider, validate its JSON and pass snapshots to `GeneratedScreen`. [Renderer and server example](docs/guide.md#generate-arabic-screens).

## Credits and licence

Built on shadcn/ui and Vercel UI SDK, with Signalt’s table by Codehagen, Recharts and HijriDate. [All credits and fonts](CREDITS.md) · [MIT licence](LICENSE). The Bannaa name and logo are excluded.
