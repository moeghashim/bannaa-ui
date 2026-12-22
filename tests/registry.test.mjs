import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path/posix"

const { items } = JSON.parse(readFileSync("registry.json", "utf8"))
const own = "moeghashim/bannaa-ui/"
const byName = new Map(items.map((item) => [item.name, item]))

function closure(name, seen = new Set()) {
  if (seen.has(name)) return seen
  seen.add(name)
  for (const dep of byName.get(name).registryDependencies ?? [])
    if (dep.startsWith(own)) {
      assert(byName.has(dep.slice(own.length)), `${name} needs unknown ${dep}`)
      closure(dep.slice(own.length), seen)
    }
  return seen
}

// Installing one item must bring every file and package that it imports.
for (const { name } of items)
  test(`${name} installs everything it imports`, () => {
    const all = [...closure(name)].map((n) => byName.get(n))
    const files = new Set(all.flatMap((i) => i.files.map((f) => f.path)))
    const upstream = new Set(all.flatMap((i) => i.registryDependencies ?? []))
    const packages = all
      .flatMap((i) => i.dependencies ?? [])
      .map((d) => d.replace(/(.)@.*$/, "$1"))
    // The upstream chart item installs Recharts itself.
    if (upstream.has("chart")) packages.push("recharts")
    const missing = []
    for (const file of files) {
      if (!/\.(tsx?|css)$/.test(file)) continue
      const source = readFileSync(file, "utf8")
      const imports = source.matchAll(
        /(?:^|\n)\s*(?:import|export)?[^\n;]*?(?:from|import)\s*\(?["']([^"'\n]+)["']/g
      )
      for (const [, from] of imports) {
        const ui = from.match(/^@\/components\/ui\/([\w-]+)$/)?.[1]
        if (ui) {
          if (!upstream.has(ui)) missing.push(`${file}: ui/${ui}`)
        } else if (/^(@\/|\.)/.test(from)) {
          const base = from.startsWith("@/")
            ? "src/" + from.slice(2)
            : join(dirname(file), from)
          if (from !== "@/lib/utils")
            if (
              !["", ".ts", ".tsx", "/index.tsx"].some((e) =>
                files.has(base + e)
              )
            )
              missing.push(`${file}: ${from}`)
        } else {
          const pkg = from
            .split("/")
            .slice(0, from[0] === "@" ? 2 : 1)
            .join("/")
          if (!["react", "react-dom", ...packages].includes(pkg))
            missing.push(`${file}: package ${pkg}`)
        }
      }
    }
    assert.deepEqual([...new Set(missing)], [])
  })
