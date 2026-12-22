import { readFileSync, mkdirSync, writeFileSync } from "node:fs"
const read = (path) => readFileSync(path, "utf8")
const { items, homepage } = JSON.parse(read("registry.json"))
const guide = [
  "# Bannaa UI",
  "> Arabic RTL components for React, Tailwind 4 and shadcn UI SDK.",
  read("skills/bannaa-ui/references/setup.md"),
  "## Registry",
  items
    .map(
      (item) =>
        `- [${item.name}](https://github.com/moeghashim/bannaa-ui/blob/main/${item.files[0].path}) — ${item.description || item.type}`
    )
    .join("\n"),
  `[Full guide](${homepage}/llms-full.txt)`,
].join("\n\n")
const full = [
  guide,
  read("skills/bannaa-ui/references/quality.md"),
  ...items.map((item) =>
    [
      "## " + item.name,
      "Registry dependencies — " +
        (item.registryDependencies?.join(", ") || "none"),
      "Packages — " + (item.dependencies?.join(", ") || "none"),
      ...item.files.map((file) =>
        [
          "### " + (file.target || file.path),
          "~~~" + file.path.split(".").pop(),
          read(file.path),
          "~~~",
        ].join("\n")
      ),
    ].join("\n\n")
  ),
].join("\n\n")
mkdirSync("public", { recursive: true })
for (const [name, content] of Object.entries({
  "llms.txt": guide,
  "llms-full.txt": full,
}))
  writeFileSync("public/" + name, content + "\n")
