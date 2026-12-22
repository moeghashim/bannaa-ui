import { clampChroma, formatHex, oklch, wcagLuminance } from "culori"
import { renderTheme } from "./theme-css.ts"

export const choices = {
  warmth: ["neutral", "warm", "cool"],
  corners: ["soft", "square", "round"],
  font: ["baloo", "plex", "naskh", "alexandria"],
  structure: ["cards", "grid", "lines", "sidebar"],
} as const
export type ThemeOptions = { name: string; brand: string; second?: string } & {
  [K in keyof typeof choices]?: (typeof choices)[K][number]
}
export type Recipe = Required<ThemeOptions>
export const defaults: Recipe = {
  name: "acme",
  brand: "#0b6e4f",
  second: "",
  warmth: "warm",
  corners: "soft",
  font: "baloo",
  structure: "cards",
}
export function validate(input: ThemeOptions): Recipe {
  const recipe = { ...defaults, ...input }
  for (const key of Object.keys(defaults) as (keyof Recipe)[]) {
    const value = recipe[key]
    if (
      typeof value !== "string" ||
      !(key === "name"
        ? /^[a-z][a-z0-9-]{0,39}$/.test(value) &&
          !["bannaa", "diwan", "terminal", "zellij"].includes(value)
        : key === "brand" || key === "second"
          ? (key === "second" && !value) || /^#[\da-f]{6}$/i.test(value)
          : (choices[key] as readonly string[]).includes(value))
    )
      throw Error("Invalid " + key)
  }
  return recipe
}
export function readTheme(search: string) {
  const params = new URLSearchParams(search)
  const recipe = { ...defaults }
  for (const key of Object.keys(recipe) as (keyof Recipe)[]) {
    const values = params.getAll(key)
    if (values.length !== 1) continue
    try {
      Object.assign(recipe, validate({ ...recipe, [key]: values[0] }))
    } catch {
      /* Ignore invalid fields independently. */
    }
  }
  return recipe
}

const tone = (l: number, c: number, h: number) =>
  formatHex(clampChroma({ mode: "oklch", l, c, h }, "oklch"))
const lum = (hex: string) => wcagLuminance(hex) + 0.05
const ratio = (a: number, b: number) => Math.max(a / b, b / a)
const ink = (bg: string) =>
  lum(bg) > Math.sqrt(0.05 * 1.05) ? "#000000" : "#ffffff"

function palette(opts: Recipe, dark: boolean) {
  const { brand, second, structure, warmth } = opts
  const hue = oklch(brand)!.h ?? 220
  const neutral = (light: number, night: number, c = 0.012) =>
    tone(
      dark ? night : light,
      warmth === "neutral" ? c * 0.28 : c,
      warmth === "warm" ? 78 : 255
    )
  const tint = (light: number, night: number, h = hue, c = 0.032) =>
    tone(dark ? night : light, c, h)
  const surfaces = {
    bg: neutral(0.977, 0.18),
    sf: neutral(0.997, 0.225, 0.004),
    pop: neutral(0.997, 0.25, 0.004),
    th: neutral(0.965, 0.255),
    hv: neutral(0.953, 0.27),
    sel: tint(0.935, 0.3),
    tr: neutral(0.93, 0.29),
    ac: tint(0.94, 0.29),
    warm: neutral(0.96, 0.24, 0.024),
    ok: tint(0.94, 0.29, 155),
    inb: tint(0.94, 0.29, 245),
    wa: tint(0.94, 0.29, 82),
    er: tint(0.94, 0.29, 24),
    gr: neutral(0.918, 0.318),
  }
  const limit = (colors: string[]) =>
    (dark ? Math.max : Math.min)(...colors.map(lum))
  const base = limit(Object.values(surfaces))
  const adjustments: {
    token: string
    from: string
    to: string
    minimum: number
    before: number
    after: number
  }[] = []
  // Search lightness toward the passing endpoint, reducing chroma only at the gamut boundary.
  function fit(hex: string, minimum = 4.5, bg = base, token = "") {
    const before = ratio(lum(hex), bg)
    if (before >= minimum) return hex
    const { l, c, h } = oklch(hex)!
    let fail = l,
      pass = dark ? 1 : 0,
      result = dark ? "#ffffff" : "#000000"
    for (let i = 0; i < 16; i++) {
      const mid = (pass + fail) / 2
      const candidate = tone(mid, c, h ?? 0)
      if (ratio(lum(candidate), bg) >= minimum) {
        pass = mid
        result = candidate
      } else fail = mid
    }
    if (token)
      adjustments.push({
        token,
        from: hex,
        to: result,
        minimum,
        before,
        after: ratio(lum(result), bg),
      })
    return result
  }
  const pr = fit(brand, 4.5, base, "pr")
  const fo = fit(brand, 3, base, "fo")
  const c1 = fit(brand, 3, base, "c1")
  const alternate = second || tone(dark ? 0.74 : 0.52, 0.1, (hue + 145) % 360)
  const c2 = fit(alternate, 3, base, "c2")
  const solid = structure === "sidebar"
  const sb = solid ? pr : tint(0.948, 0.16, hue, 0.022)
  const sbh = solid ? pr : tint(0.914, 0.26)
  const sba = solid ? surfaces.sf : tint(0.89, 0.32, hue, 0.05)
  const sideLimit = limit([sb, sbh, sba])
  const tx = neutral(0.245, 0.955, 0.019)
  const sbt = solid ? ink(sb) : fit(tx, 4.5, sideLimit)
  const status = (h: number) => fit(tint(0.43, 0.81, h, 0.125))
  const bd = neutral(0.876, 0.35)
  const tokens = {
    ...surfaces,
    tx,
    mu: fit(neutral(0.5, 0.75, 0.021)),
    bd,
    bi: fit(neutral(0.61, 0.61, 0.018), 3),
    pr,
    on: ink(pr),
    fo,
    act: pr,
    c1,
    c2,
    okt: status(153),
    int: status(249),
    wat: status(72),
    ert: status(26),
    sb,
    sbh,
    sba,
    sbt,
    sbat: solid ? pr : sbt,
    sbb: solid ? sb : bd,
    lg: solid ? sbt : fit(brand, 3, sideLimit, "lg"),
    hero: alternate,
    herot: ink(alternate),
  }
  const text = Math.min(
    ...[tx, tokens.mu, pr, tokens.okt, tokens.int, tokens.wat, tokens.ert].map(
      (x) => ratio(lum(x), base)
    ),
    ratio(lum(pr), lum(tokens.on)),
    ratio(lum(alternate), lum(tokens.herot)),
    ratio(lum(sb), lum(sbt)),
    ratio(lum(sbh), lum(sbt)),
    ratio(lum(sba), lum(tokens.sbat))
  )
  const graphics = Math.min(
    ...[tokens.bi, fo, c1, c2].map((x) => ratio(lum(x), base)),
    ratio(lum(tokens.lg), lum(sb))
  )
  if (text < 4.5 || graphics < 3) throw Error("Contrast constraint failed")
  return { tokens, adjustments, text, graphics }
}
export function createTheme(input: ThemeOptions) {
  const options = validate(input)
  const light = palette(options, false),
    dark = palette(options, true)
  const { css, dependencies } = renderTheme(options, light.tokens, dark.tokens)
  const name = "theme-" + options.name
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:theme",
    dependencies,
    registryDependencies: [],
    files: [
      {
        path: "src/components/" + name + ".css",
        target: "@components/" + name + ".css",
        type: "registry:file",
        content: css,
      },
    ],
  }
  return { css, item, light, dark, options }
}
