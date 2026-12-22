<div align="center">

# Bannaa UI · بنّاء

**Build Arabic, right-to-left software that feels native. For people and coding agents.**

واجهات عربية جاهزة للبناء، من اليمين إلى اليسار

[**Live preview →**](https://moeghashim.github.io/bannaa-ui/) · [Plan](PLAN.md) · [Credits](CREDITS.md)

</div>

## Four themes, one interface

Each link opens the live preview in that theme. Every theme has light and dark modes.

| [Bannaa · بنّاء](https://moeghashim.github.io/bannaa-ui/#bannaa) | [Terminal · طرفية](https://moeghashim.github.io/bannaa-ui/#terminal) |
| --- | --- |
| [![Arabic store dashboard in the warm cream and green Bannaa theme](.github/assets/bannaa.png)](https://moeghashim.github.io/bannaa-ui/#bannaa) | [![The same dashboard in the monospace Terminal theme](.github/assets/terminal.png)](https://moeghashim.github.io/bannaa-ui/#terminal) |
| [**Diwan · ديوان**](https://moeghashim.github.io/bannaa-ui/#diwan) | [**Zellij · زليج**](https://moeghashim.github.io/bannaa-ui/#zellij) |
| [![The same dashboard in the ruled black and red Diwan theme](.github/assets/diwan.png)](https://moeghashim.github.io/bannaa-ui/#diwan) | [![The same dashboard in the cobalt and saffron Zellij theme](.github/assets/zellij.png)](https://moeghashim.github.io/bannaa-ui/#zellij) |

## Run the dashboard

Use Node 24 and npm. Tested with React 19, Tailwind 4, shadcn 4.24.1 and UI SDK **0.1.0-beta.26** (Nova, RTL). UI SDK is in beta. Check its list filters and keyboard behaviour when upgrading.

**New Vite project**

```sh
npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo moeghashim/bannaa-ui/dashboard
```

**Existing shadcn project** with UI SDK, RTL and Tailwind 4

```sh
npx shadcn@latest add moeghashim/bannaa-ui/dashboard
```

The dashboard includes `start`, which installs the Arabic helpers, settings, four themes and local fonts. Use `start` instead of `dashboard` for an empty app. The CLI leaves your entry point alone. In the Vite project, replace `src/main.tsx` with this and run `npm run dev`.

```tsx
import "./index.css"
import { createRoot } from "react-dom/client"
import { BannaaProvider } from "@/components/bannaa"
import { Dashboard } from "@/components/dashboard"

createRoot(document.getElementById("root")!).render(
  <BannaaProvider><Dashboard /></BannaaProvider>
)
```

Set `<html lang="ar" dir="rtl">` in the document for the first paint. In Next.js, add `suppressHydrationWarning` to that element and put the provider first inside the body. Replace any existing theme provider so only one controls dark mode. For a strict content security policy, pass the script nonce via `nonce`.

## Add a theme later

```sh
npx shadcn@latest add moeghashim/bannaa-ui/theme-terminal
```

Set `data-theme="terminal"` on the root or a section. Add `class="dark"` to the same element for dark mode. The CLI imports the CSS automatically for the standard Vite and Next.js layouts. If your global CSS is deeper, adjust the relative path to the project’s `styles` folder.

With the provider, call `const { update } = useBannaa()` in your component. In an event handler, call `update({ theme: "terminal", digits: "arab", calendar: "islamic-umalqura" })`. Preferences persist independently. The other choices are `latn` and `gregory`.

For a custom theme, import its CSS and register the name alongside the built-ins with `<BannaaProvider themes={["acme"]} defaultTheme="acme">`. Use letters A–Z, digits, hyphens and underscores. A saved theme takes priority if still registered. Otherwise the provider uses the default, or Bannaa if the default is unknown.

## For coding agents

Run the matching install command above. Keep the shadcn components and use the installed files directly.
## Arabic component guide

Open the [component guide](https://moeghashim.github.io/bannaa-ui/?components) to search in Arabic or English, try each example and copy its install command and TSX. Examples assume an RTL UI SDK Nova project with Bannaa set up. [Component status](docs/component-status.md) lists the checks and remaining issues, including the native form fallback and English mobile sidebar labels.

## Built on

- Pass `arabicFilter` from `@/lib/arabic` to UI SDK list filters. Searching for احمد finds أحمد. Persian ی and ک match Arabic ي and ك. Filters and highlights ignore surrounding spaces. Use `matchRanges` for original string offsets.
- Format ISO dates in UTC with `formatDate`. Use `formatNumber`, `formatCurrency`, `parseNumber` and `plural` for numbers and Arabic copy.
- Give `ChartLine` or `ChartBar` ordered data as `{ label, current, previous? }[]`. Pass a descriptive `title` for the plot and table. Time starts on the left. Use `timeDirection="rtl"` to put the first item on the right. Legends, tooltips and tables stay RTL.
- In this repo, run `npm ci`, `npx playwright install chromium`, `npm run lint`, `npm test`, `npm run build`, `npm run e2e` and `bash tests/install.sh`. Set `BASE_PATH` to change the site path from `/bannaa-ui/`.

**Pre-merge verification.** GitHub item names above resolve from main after merge. We ran the install commands with local registry JSON in place of those names. We also installed `theme-terminal#foundation` from GitHub. The unqualified GitHub installs have not been verified yet.

## Credits and licence

Built on [shadcn/ui](https://ui.shadcn.com) and [UI SDK](https://ui-sdk.dev). See [credits](CREDITS.md) and the [MIT licence](LICENSE). The Bannaa name and logo are excluded.
[MIT](LICENSE). The Bannaa name and logo are not included.

## Data table

The `data-table` registry item exports `DataTable`, `RecordColumn<T>` and `TableLabels` from `@/components/data-table`. Inside `BannaaProvider`, pass `data`, `getRowId` (a stable string ID) and `columns`. Each column needs `id`, `header`, `type` and `accessor`. The first column stays pinned at the start. Set `query` for Arabic-aware search and `labels` for partial text overrides.

Use the column menu to sort, filter or hide a column. Drag its handle or press Space, use the arrows and press Space again. Select rows by dragging across checkboxes. Choose a calculation in the footer. For editing, set `editable` on a column and update your data in `onCellCommit(rowId, columnId, value)`. Numeric edits return normalized decimal strings. Boolean edits return booleans.

The `orders-table` item accepts the dashboard’s existing order data and callbacks. In the dashboard, change the import source from `./orders` to `./orders-table` to use virtual scrolling in place of pagination.
## Arabic screens

Open [the blocks gallery](https://moeghashim.github.io/bannaa-ui/?blocks) for working examples and install commands. Each block includes `start`. Render it inside `BannaaProvider` and pass your own data and handlers.

| Registry item | React API |
| --- | --- |
| `login` | `Login` calls `onRequest(destination)` then `onVerify(destination, code)`. Return an error string to stay on the current step. Codes are six digits. Verify phone numbers and codes on your server. |
| `settings` | `Settings` uses Bannaa for theme, mode, calendar and digits. Your app controls `name`, `language` and `notifications` and handles `onSave`, `onLanguageChange`, `onNotificationsChange` and `onDelete`. |
| `invoice` | `Invoice` takes `number`, `seller`, `customer`, ISO `date`, `items` and `vatBasisPoints`. Supply names, codes, whole quantities and integer `unitHalalas`. VAT rounds once on the subtotal. Print from a dedicated page or pass `onPrint`. This SAR example makes no tax compliance claim. |
| `chat` | `Chat` renders `messages` with an ID, role and text. Update text as it streams, pass `streaming` and optional `suggestions`, and handle `onSend` and `onStop`. Bring your own provider. |
| `states` | `States` accepts `state` (`empty`, `noResults`, `error`, `forbidden`, `offline` or `loading`) and optional `onAction`. |

Override Arabic copy with `labels`, or with `title`, `description` and `action` on `States`.
## Make a theme

Open [the theme maker](https://moeghashim.github.io/bannaa-ui/?themes) to preview the dashboard, share a palette or download a shadcn theme. Everything runs in your browser.

From a checkout with dependencies installed and Node 22.18 or newer, run

```sh
node scripts/create-theme.mjs --name acme --brand "#0B6E4F"
```

The script writes `theme-acme.css` and `theme-acme.json` in the current directory. Copy the JSON to a shadcn project and run

```sh
npx shadcn@latest add ./theme-acme.json
```

Import `@/components/theme-acme.css` and set `data-theme="acme"` on a wrapper around your components. Toggle the `dark` class on that same wrapper. The built-in provider still manages the four bundled themes.

The CLI and `createTheme(options)` in [the generator](src/lib/create-theme.ts) accept the same fields. Use a lowercase slug starting with a letter and six-digit hex colours. Optional flags are `--second`, `--warmth` (warm, neutral, cool), `--corners` (soft, square, round), `--font` (baloo, plex, naskh, alexandria) and `--structure` (cards, grid, lines, sidebar).

The result includes `css`, the registry `item`, normalized `options` and `light` and `dark` reports. Each report lists tokens, adjustments and minimum contrast ratios for text (4.5:1) and controls, focus and charts (3:1). Each role keeps the input colour when it passes across its surfaces. Otherwise the generator searches OKLCH lightness at the original hue, reducing chroma at the sRGB boundary.
## Generate Arabic screens

Open [the playground](https://moeghashim.github.io/bannaa-ui/?generate) to replay four recorded examples, edit JSON live, or copy a prompt for your agent. The site makes no model calls.

After these files reach main, run either command in your project. Both were tested with local sources before publication.

```sh
npx shadcn@latest add moeghashim/bannaa-ui/generate
npx skills@latest add moeghashim/bannaa-ui --skill bannaa-ui
```

Under BannaaProvider, render a snapshot from any provider.

```tsx
import { GeneratedScreen } from "@/components/generate"

<GeneratedScreen
  spec={{ sections: [{ layout: "stack", items: [
    { type: "input", name: "role", label: "المسمّى الوظيفي" },
    { type: "button", action: "apply", label: "تقديم الطلب" }
  ] }] }}
  onAction={(action, values) => {
    if (action === "apply") submitApplication(values.role)
  }}
/>
```

Pass `streaming` while replacing the spec with successive partial objects. Incomplete parts stay hidden until the stream ends. Override messages with `labels`. Actions receive named form strings using browser form semantics, so unchecked switches are omitted. Validate permissions and values on the server. Keep untrusted screens separate from sensitive forms.

The screen-catalogue module exports `ScreenSpec`, `catalogue`, `screenSchema`, `screenJSONSchema`, `validateScreen` and `systemPrompt`. Add a schema and its matching render case there. Use validateScreen for untrusted JSON. It checks resource limits before schema validation. Limit request sizes before parsing.

### Optional server example

In a Vite SSR server with [AI SDK](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data) and its OpenAI provider installed, keep the key in the server environment. JSON mode lets Bannaa check the full schema locally.

```ts
import { generateText, Output } from "ai"
import { createOpenAI } from "@ai-sdk/openai"
import { systemPrompt, validateScreen } from "@/components/screen-catalogue"

export async function generateScreen(prompt: string) {
  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const { output } = await generateText({
    model: openai("gpt-4.1-mini"),
    system: systemPrompt,
    prompt,
    output: Output.json(),
  })
  const result = validateScreen(output)
  if (!result.success) throw new Error("Invalid screen")
  return result.data
}
```

For VS Code, run `npx shadcn@latest mcp init --client vscode` and start the server in the MCP panel. See [agent setup](skills/bannaa-ui/references/setup.md). Dev and production builds generate [llms.txt](https://moeghashim.github.io/bannaa-ui/llms.txt) and [llms-full.txt](https://moeghashim.github.io/bannaa-ui/llms-full.txt) from the registry.

## Hijri dates

The `date-picker` item includes `hijri`. Use `<DatePicker onValueChange={save} />` for one ISO date or `<DatePicker mode="range" onValueChange={saveRange} />` for a sorted pair. Pass `value` for controlled use or `defaultValue` for an initial selection. Type YYYY-MM-DD in the displayed calendar with either digit set.

The picker follows Bannaa settings. Override `calendar`, `digits`, `locale`, `labels` or `showCalendarToggle`. Set ISO `min`, `max` and `today`, or pass a `disabled(date)` predicate. Weeks start on Sunday (`weekStartsOn={0}`) and `weekend` defaults to Friday and Saturday ([5, 6]). Use Page Up and Page Down for months, with Shift for years.

The standalone `hijri` item covers AH 1356–1500 (1937-03-14 through 2077-11-16). Conversion throws `RangeError` outside this interval. The picker limits navigation to it and `formatDate` displays an em dash (—) for unsupported Hijri dates.

We use [HijriDate’s published sources](https://hijridate.readthedocs.io/en/stable/benchmarking.html), checked against [R.H. van Gent’s calendar](https://webspace.science.uu.nl/~gent0113/islam/ummalqura_converter.htm). These are the KFUPM comparison table for AH 1356–1411, official comparative calendars for 1412–1450 and KACST data for 1451–1500. Published sources differ before AH 1401 and for Muharram 1401. We follow HijriDate and van Gent, including the recorded 28 days of Shaʿban 1364.

 `toHijri(iso)` returns { year, month, day } and `fromHijri(date)` reverses it. `addHijriMonths(date, n)` and `addHijriYears(date, n)` clamp the day. `hijriMonthLength(year, month)` counts days and `hijriMonthGrid(year, month, weekStartsOn)` returns weeks of ISO dates padded with nulls.
