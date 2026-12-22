import type { Recipe } from "./create-theme.ts"

const fonts = {
  baloo: ["Baloo Bhaijaan 2", "DM Sans"],
  plex: ["IBM Plex Mono", "IBM Plex Sans Arabic"],
  naskh: ["Noto Sans Arabic", "Noto Naskh Arabic"],
  alexandria: ["Alexandria"],
}
const structures = {
  cards: `[data-slot=dashboard] .at-p {background:var(--warm);border-color:transparent}`,
  grid: `[data-slot=dashboard] .pn:not(.kp), [data-slot=card] {position:relative; overflow:visible; padding-block-start:1.6rem; border:1px solid var(--bi)}
 [data-slot=dashboard] .pn h2,[data-slot=card-title] {position:absolute; inset-block-start:-.8rem; inset-inline-start:1rem; padding-inline:.5rem; background:var(--bg);color:var(--pr)}
 [data-slot=dashboard] :is(td,th)+:is(td,th){border-inline-start:1px solid var(--bd)}
 [data-slot=dashboard] .main {gap:1.8rem}
 [data-slot=dashboard] .stl {display:flex;flex-wrap:wrap;gap:1rem;padding:.4rem 1rem;background:var(--pr);color:var(--on)}`,
  lines: `[data-slot=dashboard] .hd {border-block-end:3px double var(--tx);padding-block-end:1rem}
 [data-slot=dashboard] .pn,[data-slot=card] {border:0;border-block-start:1px solid var(--tx);border-radius:0;background:transparent;box-shadow:none;padding-inline:0}
 [data-slot=dashboard] .kp {border-block-start:0;border-block-end:1px solid var(--bd)}
 [data-slot=dashboard] :is(.r2,.r3){gap:2rem}`,
  sidebar: `[data-slot=dashboard] .kp {gap:.8rem;background:transparent;border:0}
 [data-slot=dashboard] .kp>div {background:var(--sf);border:none;border-radius:var(--r)}
 [data-slot=dashboard] .kp>div:first-child {background:var(--hero);color:var(--herot)}
 [data-slot=dashboard] .kp>div:first-child :is(dt,small,.dl,.dl b){color:inherit}
 [data-slot=sidebar] {background:var(--sb);color:var(--sbt)}
 [data-slot=sidebar] .nav button:hover {text-decoration:underline}
 [data-slot=sidebar] .ct {color:var(--sbt)}`,
}
const aliases = `  --background:var(--bg);
  --foreground:var(--tx);
  --card:var(--sf);
  --card-foreground:var(--tx);
  --popover:var(--pop);
  --popover-foreground:var(--tx);
  --primary:var(--pr);
  --primary-foreground:var(--on);
  --secondary:var(--tr);
  --secondary-foreground:var(--tx);
  --muted:var(--th);
  --muted-foreground:var(--mu);
  --accent:var(--ac);
  --accent-foreground:var(--act);
  --destructive:var(--ert);
  --border:var(--bd);
  --input:var(--bi);
  --ring:var(--fo);
  --chart-1:var(--c1);
  --chart-2:var(--c2);
  --chart-3:var(--okt);
  --chart-4:var(--wat);
  --chart-5:var(--ert);
  --sidebar:var(--sb);
  --sidebar-foreground:var(--sbt);
  --sidebar-primary:var(--sba);
  --sidebar-primary-foreground:var(--sbat);
  --sidebar-accent:var(--sbh);
  --sidebar-accent-foreground:var(--sbt);
  --sidebar-border:var(--sbb);
  --sidebar-ring:var(--sbt);
  --radius:var(--rs);
  --font-sans:var(--ff);
  --font-heading:var(--fh);`
type Tokens = Record<string, string | number>
const declarations = (tokens: Tokens) =>
  Object.entries(tokens)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join("\n")

export function renderTheme(
  { name, font, corners, structure }: Recipe,
  light: Tokens,
  dark: Tokens
) {
  const families = fonts[font]
  const dependencies = families.map(
    (f) => "@fontsource/" + f.toLowerCase().replaceAll(" ", "-")
  )
  const weight = font === "plex" ? 600 : 700
  const imports = dependencies
    .flatMap((pkg) => [400, weight].map((w) => `@import "${pkg}/${w}.css";`))
    .join("\n")
  const ff =
    font === "naskh"
      ? "'Noto Sans Arabic',sans-serif"
      : families.map((f) => `'${f}'`).join(",") + ",sans-serif"
  const [r, rs, rc] = {
    soft: [14, 9, 999],
    round: [22, 18, 999],
    square: [0, 0, 0],
  }[corners].map((n) => n + "px")
  const common = {
    tile: "none",
    ff,
    fh: font === "naskh" ? "'Noto Naskh Arabic',serif" : ff,
    hw: weight,
    bw: weight,
    r,
    rs,
    rc,
    sh:
      structure === "grid"
        ? "none"
        : "0 10px 30px color-mix(in srgb,var(--tx) 14%,transparent)",
  }
  const root = `[data-theme=${name}]`
  const css = `${imports}
${root}:not(.dark) {
  color-scheme: light;
${declarations(light)}
}
${root}.dark {
  color-scheme: dark;
${declarations(dark)}
}
${root} {
${declarations(common)}
${aliases}
  font-family: var(--ff);
  background: var(--bg);
  color: var(--tx);
}
@scope (${root}) to ([data-theme]) {
 body {font-family:var(--ff)}
 :focus-visible {outline:2px solid var(--ring);outline-offset:2px}
 [data-slot=sidebar] :focus-visible {outline-color:var(--sidebar-ring)}
 [data-slot=sidebar] .me span span {opacity:1}
 [role=tab] {color:var(--tx)}
 [data-slot=card-title],h1,h2 {font-family:var(--fh)}
 [data-slot=dashboard] .mt {background:var(--tr)}
 [data-slot=dashboard] .th svg {opacity:1}
 .recharts-surface text {fill:var(--mu)}
 .recharts-surface .recharts-area-area {fill-opacity:0}
 .recharts-surface .recharts-line-curve {stroke-dasharray:6 4}
 .recharts-surface .recharts-cartesian-grid line {stroke:var(--gr)}
 [data-slot=dashboard] .ck [role=checkbox]:not([data-checked]) {background:var(--sf)}
 [data-slot=dashboard] .sb :focus-visible {outline-color:var(--sidebar-ring)}
 [data-slot=dashboard] .seg button:focus-visible {outline-color:var(--fo)}
 [data-slot=dashboard] .sb .av {background:var(--sba);color:var(--sbat)}
 [data-slot=dashboard] .chip[aria-pressed=true] {border-color:var(--bi)}
 [data-slot=dashboard] .seg button[aria-pressed=true] {box-shadow:0 0 0 1px var(--bi)}
 [data-slot=dashboard] .b.p:hover,.bg-primary:hover {background:var(--pr);text-decoration:underline}
 ${structures[structure]}
}
`
  return { css, dependencies }
}
