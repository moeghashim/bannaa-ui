# Plan

Bannaa UI makes it easy for people and coding agents to build Arabic, right-to-left software. It will live at `bannaa.ai/ui`.

## Decisions

- **We extend shadcn/ui; we do not fork it.** shadcn already ships styled, right-to-left components on UI SDK (`shadcn init -b ui-sdk --rtl`). We add what is missing: Arabic text handling, themes, an RTL data table, Hijri dates, charts, blocks and generation.
- **The repo is the registry.** A root `registry.json` lets anyone run `npx shadcn@latest add moeghashim/bannaa-ui/<item>`. No package, server or account needed.
- **React only**, Tailwind CSS 4. Components are copied into the user's project and are theirs to edit.
- **Four themes**, each light and dark, each installable alone and at any later time: Bannaa, Terminal, Diwan, Zellij. `design/dashboard.html` is the visual target.
- **Charts run left to right by default**, with a `timeDirection="rtl"` option. Titles, legends, tooltips and tables remain RTL.
- **Custom themes** can be registered with the provider alongside the four built-ins.
- **Digits and calendar are settings**: `latn` or `arab`, Gregorian or Umm al-Qura. A theme never changes them.
- **Licence:** MIT for our code. Adapted code keeps its original notice. See `CREDITS.md`.

## Milestones

Each one is a pull request that also updates the README.

1. **Foundation.** Registry, `start` item, four themes, Arabic core (search, digits, dates, plurals), charts, the real dashboard as an installable block, and the live site replacing the mockup.
2. **Data table.** The Signalt table adapted for RTL, Arabic labels, Arabic search and all four themes.
3. **Hijri dates.** A date picker with a real Umm al-Qura month grid.
4. **Generation.** Describe a screen, get a working Arabic one: a component catalogue and spec renderer, a theme generator with contrast checks, an agent skill and `llms.txt`.
5. **Launch.** `bannaa.ai/ui`, bilingual docs, and submission to the shadcn registry index.
