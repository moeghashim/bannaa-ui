# Using Bannaa UI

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

## Dashboard pages

`<Dashboard />` works without a router. It has eight pages: `home`, `assistant`, `orders`, `products`, `customers`, `invoices`, `reports` and `settings`. They share one in-memory demo store in `dashboard-store.ts`, so replace that hook with your own data.

Orders, products and invoices have quick filters with counts. Select rows to update order status or city, customer city across all their orders, product price or stock, or invoice payment status. Stock is a whole number from 0 to 100. Restocking adds 20 up to that limit. Undo restores the previous values until the next data change. Reports are read-only.

To give each page its own address, pass three props. Menu items become real links that open in new tabs.

```tsx
<Dashboard
  page={page}
  onPageChange={(page) => navigate("/store/" + page)}
  href={(page) => "/store/" + page}
/>
```

If your app has its own header above the dashboard, set `--page-header` to its height on `:root`, so the sidebar and chat fit the remaining space.

A chat box floats above every page except the assistant. It opens the conversation beside the page, which stays usable, or over the whole screen where both do not fit. Esc or the close button returns to the box, and the conversation is kept. Pass `chatBar={false}` to remove it.

## Add a theme later

```sh
npx shadcn@latest add moeghashim/bannaa-ui/theme-terminal
```

Set `data-theme="terminal"` on the root or a section. Add `class="dark"` to the same element for dark mode. The CLI imports the CSS automatically for the standard Vite and Next.js layouts. If your global CSS is deeper, adjust the relative path to the project’s `styles` folder.

With the provider, call `const { update } = useBannaa()` in your component. In an event handler, call `update({ theme: "terminal", digits: "arab", calendar: "islamic-umalqura" })`. Preferences persist independently. The other choices are `latn` and `gregory`.

For a custom theme, import its CSS and register the name alongside the built-ins with `<BannaaProvider themes={["acme"]} defaultTheme="acme">`. Use letters A–Z, digits, hyphens and underscores. A saved theme takes priority if still registered. Otherwise the provider uses the default, or Bannaa if the default is unknown.

## Arabic component guide

Open the [component guide](https://www.bannaa.ai/ui?components) to search in Arabic or English, try the live examples and copy install commands. The shadcn examples also include TSX. Examples assume an RTL UI SDK Nova project with Bannaa set up. [Component status](component-status.md) lists the checks and remaining issues, including the native form fallback and English mobile sidebar labels.

## Arabic helpers and charts

- Pass `arabicFilter` from `@/lib/arabic` to UI SDK list filters. Searching for احمد finds أحمد. Persian ی and ک match Arabic ي and ك. Filters and highlights ignore surrounding spaces. Use `matchRanges` for original string offsets.
- Format ISO dates in UTC with `formatDate`. Use `formatNumber`, `formatCurrency`, `parseNumber` and `plural` for numbers and Arabic copy.
- Give `ChartLine` or `ChartBar` ordered data as `{ label, current, previous? }[]`. Pass a descriptive `title` for the plot and table. Time starts on the left. Use `timeDirection="rtl"` to put the first item on the right. Legends, tooltips and tables stay RTL.
- In this repo, run `npm ci`, `npx playwright install chromium`, `npm run lint`, `npm test`, `npm run build`, `npm run e2e` and `bash tests/install.sh`. Set `BASE_PATH` to change the site path from `/bannaa-ui/`.

**Verified installs.** On 22 December 2026 we ran the new Vite project command above, added `theme-terminal` and built the app, all from GitHub with no local files. `tests/install.sh` and `tests/install-next.sh` install every registry item from a checkout into clean Vite and Next.js projects and build them.

## Data table

The `data-table` registry item exports `DataTable`, `RecordColumn<T>` and `TableLabels` from `@/components/data-table`. Inside `BannaaProvider`, pass `data`, `getRowId` (a stable string ID) and `columns`. Each column needs `id`, `header`, `type` and `accessor`. The first column stays pinned at the start. Set `query` for Arabic-aware search and `labels` for partial text overrides.

The filter button lists columns alongside any `DataTable.Toolbar` content. Use `filterable: false` to exclude a column or `filterBar={false}` to hide the button. Active filters remain editable. Date filters use the provider’s calendar and digits. They compare the written day of an ISO string or the UTC day of a millisecond timestamp.

Set `bulkEditable: true` independently of inline editing. Handle `onBulkEdit(rowIds, columnId, value)` for selected rows matching the current search and filters. Values are strings (normalized numbers or ISO dates where applicable) or booleans. Return an error message from `validateBulk(value)` to reject a value. Use `bulkActions(rowIds, clear)` for custom actions. Call `clear()` after the action.

Use the column menu to sort, filter or hide a column. Drag its handle or press Space, use the arrows and press Space again. Select rows by dragging across checkboxes. Choose a calculation in the footer. For editing, set `editable` on a column and update your data in `onCellCommit(rowId, columnId, value)`. Numeric edits return normalized decimal strings. Boolean edits return booleans.

The `orders-table` item accepts the dashboard’s existing order data and callbacks. Pass the optional `onBulkEdit` to edit status and city. The `complete` action works independently.

## Arabic screens

Open [the blocks gallery](https://www.bannaa.ai/ui?blocks) for working examples and install commands. Each block includes `start`. Render it inside `BannaaProvider` and pass your own data and handlers.

| Registry item | React API |
| --- | --- |
| `login` | `Login` calls `onRequest(destination)` then `onVerify(destination, code)`. Return an error string to stay on the current step. Codes are six digits. Verify phone numbers and codes on your server. |
| `settings` | `Settings` uses Bannaa for theme, mode, calendar and digits. Your app controls `name`, `language` and `notifications` and handles `onSave`, `onLanguageChange`, `onNotificationsChange` and `onDelete`. |
| `invoice` | `Invoice` takes `number`, `seller`, `customer`, ISO `date`, `items` and `vatBasisPoints`. Supply names, codes, whole quantities and integer `unitHalalas`. VAT rounds once on the subtotal. Print from a dedicated page or pass `onPrint`. This SAR example makes no tax compliance claim. |
| `assistant` | [Interactive replies](#interactive-assistant) with charts, tables, forms and actions. |
| `chat-bar` | [A floating chat box](#chat-box) with a suggested question. |
| `chat` | `Chat` renders `messages` with an ID, role and text. Update text as it streams, pass `streaming` and optional `suggestions`, and handle `onSend` and `onStop`. Bring your own provider. |
| `states` | `States` accepts `state` (`empty`, `noResults`, `error`, `forbidden`, `offline` or `loading`) and optional `onAction`. |

Override Arabic copy with `labels`, or with `title`, `description` and `action` on `States`.

## Chat box

`ChatBar` stays at the bottom of the window while the page scrolls. Make it the last child of the area it covers.

```tsx
<ChatBar
  suggestion="ما الطلبات المتأخرة؟"
  suggestions={["كيف المبيعات هذا الشهر؟", "المبيعات حسب المدينة"]}
  onSend={(text) => ask({ id: Date.now(), text })}
  onExpand={openChat}
/>
```

The empty field shows `suggestion`, and Tab accepts it. The plus button lists `suggestions`. Leave out `suggestions` or `onExpand` to hide its button. To answer in an `Assistant`, pass it `question={{ id, text }}`. Each new `id` is sent once.

## Interactive assistant

Install `assistant` and render `<Assistant respond={respond} onAction={handleAction} />` inside `BannaaProvider`. For a local demo use `createStoreResponder(() => ({ orders, products, cities, daily }), { digits, calendar })` from `@/components/store-assistant`. Supply the current snapshot on each request. The demo marks stock below 15% as low. Catalogue limits cap the display at 30 orders, 20 product choices and 40 chart points.

To connect a model, replace only `respond`. This example assumes a model gateway that accepts a system instruction and history, and streams newline-delimited JSON. Each line is either `{"type":"text","text":"…"}` (append) or `{"type":"screen","spec":{…}}` (replace the current screen). Adapt the server to your provider's event format. Keep the key and gateway URL in server configuration. Authenticate requests, cap request sizes and remove sensitive data before forwarding history.

```ts
// Server route for POST /api/assistant
import { screenJSONSchema } from "@/components/screen-catalogue"

export function assistantRoute(url: string, key: string) {
  return async function POST(request: Request) {
    const history: unknown = await request.json()
    if (!Array.isArray(history)) return new Response(null, { status: 400 })
    const upstream = await fetch(url, {
      method: "POST",
      signal: request.signal,
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        history,
        system: "Answer in Arabic. Emit NDJSON lines of {type:'text',text:string} or {type:'screen',spec:Screen}. Use cumulative screens. Screen schema " + JSON.stringify(screenJSONSchema),
      }),
    })
    if (!upstream.ok || !upstream.body) return new Response(null, { status: 502 })
    return new Response(upstream.body, {
      headers: { "Content-Type": "application/x-ndjson" },
    })
  }
}
```

```ts
// Client
import { streamAssistant } from "@/components/assistant-stream"

export const respond = streamAssistant("/api/assistant")
```

The assistant validates completed screens and offers retry on errors. Allowlist action names, validate values and authorize changes on your server. Return a string from `onAction` to show a confirmation. The demo uses `open_orders`, `open_late_orders`, `open_products`, `restock` (product) and `create_order` (customer, city, amount). The route and client were tested with a fake stream only.

## Make a theme

Open [the theme maker](https://www.bannaa.ai/ui?themes) to preview the dashboard, share a palette or download a shadcn theme. Everything runs in your browser.

From a checkout with dependencies installed and Node 22.18 or newer, run

```sh
node scripts/create-theme.mjs --name acme --brand "#0B6E4F"
```

The script writes `theme-acme.css` and `theme-acme.json` in the current directory. Copy the JSON to a shadcn project and run

```sh
npx shadcn@latest add ./theme-acme.json
```

Import the installed CSS and register the theme with the provider.

```tsx
import "@/components/theme-acme.css"
import { BannaaProvider } from "@/components/bannaa"

export function Root() {
  return <BannaaProvider themes={["acme"]} defaultTheme="acme"><App /></BannaaProvider>
}
```

A saved theme takes priority. Call `update({ theme: "acme" })` from `useBannaa()` to switch explicitly.

The CLI and `createTheme(options)` in [the generator](../src/lib/create-theme.ts) accept the same fields. Use a lowercase slug starting with a letter and six-digit hex colours. Optional flags are `--second`, `--warmth` (warm, neutral, cool), `--corners` (soft, square, round), `--font` (baloo, plex, naskh, alexandria) and `--structure` (cards, grid, lines, sidebar).

The result includes `css`, the registry `item`, normalized `options` and `light` and `dark` reports. Each report lists tokens, adjustments and minimum contrast ratios for text (4.5:1) and controls, focus and charts (3:1). Each role keeps the input colour when it passes across its surfaces. Otherwise the generator searches OKLCH lightness at the original hue, reducing chroma at the sRGB boundary.

## Generate Arabic screens

Open [the playground](https://www.bannaa.ai/ui?generate) to replay four recorded examples, edit JSON live, or copy a prompt for your agent. The site makes no model calls.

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

Pass `streaming` while replacing the spec with successive partial objects. Incomplete parts stay hidden and actions stay disabled until the stream ends and the whole screen validates. Give each request its own `generationId` and keep it stable through the final snapshot, so answers survive streaming but never carry over to the next screen. Field names must be unique across the screen. Override messages with `labels`. Actions receive named form strings using browser form semantics, so unchecked switches are omitted. Validate permissions and values on the server. Keep untrusted screens separate from sensitive forms.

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

See [setup for each coding agent](agents.md), including MCP. Dev and production builds generate [llms.txt](https://www.bannaa.ai/ui/llms.txt) and [llms-full.txt](https://www.bannaa.ai/ui/llms-full.txt) from the registry.

## Hijri dates

The `date-picker` item includes `hijri`. Use `<DatePicker onValueChange={save} />` for one ISO date or `<DatePicker mode="range" onValueChange={saveRange} />` for a sorted pair. Pass `value` for controlled use or `defaultValue` for an initial selection. Type YYYY-MM-DD in the displayed calendar with either digit set.

The picker follows Bannaa settings. Override `calendar`, `digits`, `locale`, `labels` or `showCalendarToggle`. Set ISO `min`, `max` and `today`, or pass a `disabled(date)` predicate. Weeks start on Sunday (`weekStartsOn={0}`) and `weekend` defaults to Friday and Saturday ([5, 6]). Use Page Up and Page Down for months, with Shift for years.

The standalone `hijri` item covers AH 1356–1500 (1937-03-14 through 2077-11-16). Conversion throws `RangeError` outside this interval. `formatDate` displays an em dash (—) for unsupported Hijri dates. The picker limits its Hijri calendar to this interval, while its Gregorian calendar supports years 0001–9999, including birth dates before 1937. A supplied value that is not a real date or falls outside `min` and `max` shows an error the user can correct.

We use [HijriDate’s published sources](https://hijridate.readthedocs.io/en/stable/benchmarking.html), checked against [R.H. van Gent’s calendar](https://webspace.science.uu.nl/~gent0113/islam/ummalqura_converter.htm). These are the KFUPM comparison table for AH 1356–1411, official comparative calendars for 1412–1450 and KACST data for 1451–1500. Published sources differ before AH 1401 and for Muharram 1401. We follow HijriDate and van Gent, including the recorded 28 days of Shaʿban 1364.

`toHijri(iso)` returns { year, month, day } and `fromHijri(date)` reverses it. `addHijriMonths(date, n)` and `addHijriYears(date, n)` clamp the day. `hijriMonthLength(year, month)` counts days and `hijriMonthGrid(year, month, weekStartsOn)` returns weeks of ISO dates padded with nulls.
