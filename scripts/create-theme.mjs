import { lstat, writeFile } from "node:fs/promises"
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
const files = {
  [name + ".css"]: theme.css,
  [name + ".json"]: JSON.stringify(theme.item, null, 2) + "\n",
}
// Writing through a link would change a file outside this folder.
for (const file of Object.keys(files))
  if ((await lstat(file).catch(() => null))?.isSymbolicLink())
    throw Error(file + " is a symbolic link. Remove it and try again.")
for (const [file, text] of Object.entries(files)) await writeFile(file, text)
for (const mode of ["light", "dark"]) {
  const { text, graphics, adjustments } = theme[mode]
  console.log(mode, { text, graphics, adjustments })
}
console.log("npx shadcn@latest add ./" + name + ".json")
