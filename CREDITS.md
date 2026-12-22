# Credits

Bannaa UI stands on other people's work. Every dependency, adapted source file and font belongs on this page before it is merged.

## Built on

| Project | What we use it for | Licence |
| --- | --- | --- |
| [UI SDK](https://ui-sdk.dev) by Vercel ([source](https://github.com/vercel-labs/ui)) | Keyboard, focus, popup and accessibility behaviour | Apache 2.0 |
| [shadcn/ui](https://ui.shadcn.com) | Styled components on UI SDK, the registry format and the install command | MIT |
| React and React DOM | Rendering | MIT |
| Recharts | Chart geometry and interaction | MIT |
| Tailwind CSS, @tailwindcss/vite and tw-animate-css | Styles | MIT |
| cn | Class names | MIT |
| class-variance-authority | Variants | Apache 2.0 |
| Lucide React | Icons | ISC and MIT for Feather-derived icons |

The Vite starter, UI components under `src/components/ui`, base stylesheet and utilities come from shadcn/ui. The dashboard, fixtures and theme rules adapt this project's [design reference](design/dashboard.html). UI SDK includes both `@ui-sdk/core` and `@ui-sdk/react`.

## Development tools

Licences checked against installed package metadata.

- MIT — Vite, @vitejs/plugin-react, ESLint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, Prettier, prettier-plugin-tailwindcss, @types/node, @types/react and @types/react-dom.
- Apache 2.0 — TypeScript and Playwright Test.
- MPL 2.0 — @axe-core/playwright.
- MIT — GitHub Actions checkout, setup-node, configure-pages, upload-pages-artifact and deploy-pages.

## Component gallery

- [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT) supplies the unmodified RTL UI SDK Nova files under `src/components/ui`, the mobile and highlighted code hooks and the highlighter helper.
- [@shadcn/react](https://www.npmjs.com/package/@shadcn/react) (MIT) powers the questionnaire and message scroller.
- [Shiki](https://shiki.style/) (MIT) supplies syntax highlighting for the code block helpers.

## Fonts

All under the [SIL Open Font License 1.1](https://openfontlicense.org), packaged by [Fontsource](https://fontsource.org).

| Font | Theme |
| --- | --- |
| [Baloo Bhaijaan 2](https://fonts.google.com/specimen/Baloo+Bhaijaan+2) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) | Bannaa |
| [IBM Plex Sans Arabic](https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | Terminal |
| [Noto Naskh Arabic](https://fonts.google.com/noto/specimen/Noto+Naskh+Arabic) and [Noto Sans Arabic](https://fonts.google.com/noto/specimen/Noto+Sans+Arabic) | Diwan |
| Geist Variable | shadcn starter |
| [Alexandria](https://fonts.google.com/specimen/Alexandria) | Zellij |

The Bannaa name and logo belong to [Bannaa](https://www.bannaa.ai/ar/brand) and are not covered by this repository's licence.

## shadcn/ui licence

MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Lucide licence

ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis
## Data table

The files under `src/components/data-table` except `labels.ts` adapt [Signalt’s record-table](https://github.com/Codehagen/Table/tree/12a58460d7e92ca4d24a2838cd3c47f9ff9297b6/registry/record-table). The entry point is renamed to `index.tsx`. Icons come from [Lucide](https://lucide.dev/license) (ISC and MIT).

MIT License

Copyright (c) 2026 Signalt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
The login, invoice, chat and state blocks use [Lucide](https://lucide.dev/) icons through `lucide-react` ([ISC and MIT licences](https://github.com/lucide-icons/lucide/blob/main/LICENSE)).
## Theme maker

[Culori](https://github.com/Evercoder/culori) and [its TypeScript definitions](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/culori) provide OKLCH conversion, gamut mapping and luminance calculations (MIT). Generated themes reuse the Fontsource families above.
## Screen generation

- [Zod](https://zod.dev) (MIT) provides runtime validation, type inference and JSON Schema export.
- The Empty component comes from the shadcn/ui registry (MIT).
- [json-render](https://json-render.dev/docs) informed the catalogue design. The optional server example uses the [AI SDK](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data) API. Neither is a runtime dependency.

## Hijri dates

The picker uses [Lucide](https://lucide.dev/license) icons (ISC).

- The embedded month lengths come from [HijriDate 2.3.0](https://github.com/dralshehri/hijridate/blob/v2.3.0/src/hijridate/ummalqura.py) by Mohammed Alshehri (MIT). Its [source notes](https://hijridate.readthedocs.io/en/stable/benchmarking.html) cover KFUPM, the comparative calendar books and [KACST](https://www.ummulqura.org.sa/en).
- The generator verifies every month boundary against [R.H. van Gent’s Utrecht University converter](https://webspace.science.uu.nl/~gent0113/islam/ummalqura_converter.htm).
- The test reference comes from [.NET 10 UmAlQuraCalendar](https://github.com/dotnet/runtime/blob/v10.0.0/src/libraries/System.Private.CoreLib/src/System/Globalization/UmAlQuraCalendar.cs) (MIT, .NET Foundation and Contributors). Both generated files include their licence notices.
