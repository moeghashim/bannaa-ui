<div align="center">

# Bannaa UI · بنّاء

Build Arabic RTL apps with React, shadcn/ui and Vercel UI SDK. Copy a screen into your project or generate one from a structured description.

واجهات عربية جاهزة للبناء، من اليمين إلى اليسار

[**Live preview →**](https://moeghashim.github.io/bannaa-ui/) · [English](https://moeghashim.github.io/bannaa-ui/?lang=en) · [Install](https://moeghashim.github.io/bannaa-ui/?install) · [Credits](CREDITS.md)

</div>

## Four themes, one interface

Each link opens the live preview in that theme. Every theme has light and dark modes.

| [Bannaa · بنّاء](https://moeghashim.github.io/bannaa-ui/?dashboard#bannaa) | [Terminal · طرفية](https://moeghashim.github.io/bannaa-ui/?dashboard#terminal) |
| --- | --- |
| [![Arabic store dashboard in the warm cream and green Bannaa theme](.github/assets/bannaa.png)](https://moeghashim.github.io/bannaa-ui/?dashboard#bannaa) | [![The same dashboard in the monospace Terminal theme](.github/assets/terminal.png)](https://moeghashim.github.io/bannaa-ui/?dashboard#terminal) |
| [**Diwan · ديوان**](https://moeghashim.github.io/bannaa-ui/?dashboard#diwan) | [**Zellij · زليج**](https://moeghashim.github.io/bannaa-ui/?dashboard#zellij) |
| [![The same dashboard in the ruled black and red Diwan theme](.github/assets/diwan.png)](https://moeghashim.github.io/bannaa-ui/?dashboard#diwan) | [![The same dashboard in the cobalt and saffron Zellij theme](.github/assets/zellij.png)](https://moeghashim.github.io/bannaa-ui/?dashboard#zellij) |

## Start with one command

In a shadcn project using UI SDK, RTL and Tailwind CSS 4, install the provider, Arabic helpers, local fonts and all four themes.

```sh
npx shadcn@latest add moeghashim/bannaa-ui/start
```

Set `<html lang="ar" dir="rtl">` and wrap your app in `BannaaProvider` from `@/components/bannaa`. The CLI leaves your entry point alone. [Start a new Vite project or wire up Next.js](docs/guide.md#run-the-dashboard).

**Before publication** we tested local registry JSON and the GitHub item `theme-terminal#foundation`. Unqualified GitHub installs still need verification on main. UI SDK is in beta. [Tested versions and verification details](docs/guide.md#arabic-helpers-and-charts).

## What’s inside

| Try it | Use it |
| --- | --- |
| [Arabic search, dates, digits and plurals](https://moeghashim.github.io/bannaa-ui/) | [Arabic helpers](docs/guide.md#arabic-helpers-and-charts) |
| [Components, charts and date picker](https://moeghashim.github.io/bannaa-ui/?components) | [Umm al-Qura coverage](docs/guide.md#hijri-dates) · [Component checks and limits](docs/component-status.md) |
| [Store dashboard](https://moeghashim.github.io/bannaa-ui/?dashboard) | [Sortable, editable data table](docs/guide.md#data-table) |
| [Login, settings, invoice, chat and states](https://moeghashim.github.io/bannaa-ui/?blocks) | [Block APIs](docs/guide.md#arabic-screens) |

## For coding agents

Give your agent [llms.txt](https://moeghashim.github.io/bannaa-ui/llms.txt) and the [Bannaa skill](skills/bannaa-ui/SKILL.md), or copy the agent prompt from the home page. [Skill installation and MCP setup](docs/guide.md#generate-arabic-screens).

## Make a theme

[Preview and download a theme](https://moeghashim.github.io/bannaa-ui/?themes). After installing the JSON, import its CSS and register its name with `<BannaaProvider themes={["acme"]} defaultTheme="acme">`. A saved preference takes priority. [CLI, contrast checks and setup](docs/guide.md#make-a-theme).

## Generate screens

[Edit a recorded example](https://moeghashim.github.io/bannaa-ui/?generate). The preview makes no model calls. Use the catalogue with your own provider, validate its JSON and pass snapshots to `GeneratedScreen`. [Renderer and server example](docs/guide.md#generate-arabic-screens).

## Credits and licence

Built on shadcn/ui and Vercel UI SDK, with Signalt’s table by Codehagen, Recharts and HijriDate. [All credits and fonts](CREDITS.md) · [MIT licence](LICENSE). The Bannaa name and logo are excluded.
