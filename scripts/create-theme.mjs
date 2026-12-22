import { writeFile } from "node:fs/promises"
import { parseArgs } from "node:util"
import { createTheme, defaults } from "../src/lib/create-theme.ts"

const { values } = parseArgs({
  options: Object.fromEntries(
    Object.keys(defaults).map((key) => [key, { type: "string" }])
  ),
})
if (!values.brand || !values.name)
  throw Error('Provide --name acme --brand "#0B6E4F"')
const theme = createTheme(values)
const { name } = theme.item
await writeFile(name + ".css", theme.css)
await writeFile(name + ".json", JSON.stringify(theme.item, null, 2) + "\n")
for (const mode of ["light", "dark"]) {
  const { text, graphics, adjustments } = theme[mode]
  console.log(mode, { text, graphics, adjustments })
}
console.log("npx shadcn@latest add ./" + name + ".json")
