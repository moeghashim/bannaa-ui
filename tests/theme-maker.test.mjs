import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
  choices,
  createTheme,
  readTheme,
  defaults,
} from "../src/lib/create-theme.ts"

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const c = parseInt(channel, 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
  return 0.05 + 0.2126 * r + 0.7152 * g + 0.0722 * b
}
test("exported sRGB values across extreme and random themes", () => {
  let seed = 42
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const color = () =>
    "#" +
    Math.floor(random() * 2 ** 24)
      .toString(16)
      .padStart(6, "0")
  const brands = [
    "#000000",
    "#ffffff",
    "#010101",
    "#fefefe",
    "#ffff00",
    "#808080",
    "#00ff00",
    "#00ffff",
    "#ff00ff",
    "#ff0000",
    "#0000ff",
    ...Array.from({ length: 2000 }, color),
  ]
  const ranges = { text: [Infinity, 0], graphics: [Infinity, 0] }
  for (const brand of brands) {
    const opts = Object.fromEntries(
      Object.entries(choices).map(([key, list]) => [
        key,
        list[Math.floor(random() * list.length)],
      ])
    )
    const result = createTheme({
      ...opts,
      name: "sample",
      brand,
      second: random() < 0.5 ? color() : "",
    })
    for (const mode of ["light", "dark"]) {
      const { tokens, adjustments } = result[mode]
      const lum = Object.fromEntries(
        Object.entries(tokens).map(([k, v]) => [k, luminance(v)])
      )
      const check = (key, surface, min) => {
        const value =
          Math.max(lum[key], lum[surface]) / Math.min(lum[key], lum[surface])
        assert.ok(value >= min, [brand, mode, key, surface, value].join(" "))
      }
      for (const bg of [
        "bg",
        "sf",
        "pop",
        "th",
        "hv",
        "sel",
        "ac",
        "tr",
        "warm",
        "ok",
        "inb",
        "wa",
        "er",
        "gr",
      ]) {
        for (const text of [
          "tx",
          "mu",
          "pr",
          "act",
          "okt",
          "int",
          "wat",
          "ert",
        ])
          check(text, bg, 4.5)
        for (const graphic of ["bi", "fo", "c1", "c2"]) check(graphic, bg, 3)
      }
      for (const [text, bg] of [
        ["on", "pr"],
        ["sbt", "sb"],
        ["sbt", "sbh"],
        ["sbat", "sba"],
        ["herot", "hero"],
      ])
        check(text, bg, 4.5)
      check("lg", "sb", 3)
      for (const a of adjustments)
        assert.ok(
          a.before < a.minimum &&
            a.after >= a.minimum &&
            tokens[a.token] === a.to
        )
      for (const [key, range] of Object.entries(ranges)) {
        range[0] = Math.min(range[0], result[mode][key])
        range[1] = Math.max(range[1], result[mode][key])
      }
    }
  }
  console.log(brands.length, ranges)
})
test("every foundation variable is present", () => {
  const { css } = createTheme(defaults)
  for (const name of ["bannaa", "terminal", "diwan", "zellij"]) {
    const source = readFileSync("src/components/theme-" + name + ".css", "utf8")
    for (const [, key] of source.matchAll(/--([\w-]+)\s*:/g))
      assert.ok(css.includes("--" + key + ":"), key)
  }
})
test("URL fields are allowlisted and never become arbitrary CSS", () => {
  for (const value of [
    "x]{}",
    "\n",
    "</style>",
    "url(https://example.org)",
    "__proto__",
    "../test",
    "bannaa",
    "a".repeat(41),
  ]) {
    for (const key of Object.keys(defaults)) {
      const query = new URLSearchParams({ [key]: value })
      assert.deepEqual(readTheme(query.toString()), defaults)
      assert.throws(() => createTheme({ ...defaults, [key]: value }))
    }
  }
  assert.deepEqual(readTheme("?name=foo&name=bar&unknown=1"), defaults)
  assert.equal(readTheme("?brand=%23ffff00&structure=bad").brand, "#ffff00")
  assert.equal(
    createTheme({ ...defaults, brand: "#000000" }).light.tokens.pr,
    "#000000"
  )
})
