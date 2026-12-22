import assert from "node:assert/strict"
import { test, after } from "node:test"
import { createServer } from "vite"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

const vite = await createServer({
  cacheDir: "node_modules/.vite-generate-tests",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { GeneratedScreen } = await vite.ssrLoadModule(
  "/src/components/generate.tsx"
)
const { systemPrompt, screenJSONSchema, catalogue, validateScreen } =
  await vite.ssrLoadModule("/src/components/screen-catalogue.tsx")
const { recordings } = await vite.ssrLoadModule("/src/recordings.ts")
const screen = (...items) => ({ sections: [{ layout: "stack", items }] })
const render = (spec, streaming = false) =>
  renderToStaticMarkup(createElement(GeneratedScreen, { spec, streaming }))

test("prompt, schema and catalogue agree", () => {
  assert.deepEqual(
    JSON.parse(systemPrompt.split("\n").at(-1)),
    screenJSONSchema
  )
  const variants =
    screenJSONSchema.properties.sections.items.properties.items.items.oneOf
  assert.deepEqual(
    variants.map((v) => v.properties.type.const),
    catalogue.map((c) => c.shape.type.value)
  )
  for (const { sections } of recordings)
    assert.equal(validateScreen({ sections }).success, true)
})
test("streamed snapshots and incomplete items render safely", () => {
  for (const { sections } of recordings)
    for (const { items } of sections) {
      const done = []
      for (const item of items) {
        const partial = {}
        for (const [key, value] of Object.entries(item)) {
          render(screen(...done, partial), true)
          partial[key] = value
        }
        done.push(item)
      }
    }
  for (const value of [
    undefined,
    null,
    {},
    [],
    { sections: [null, {}, false] },
  ])
    render(value, true)
})
test("limits, bad links and unknown elements fail safely", () => {
  let deep = {}
  for (let i = 0; i < 20000; i++) deep = { child: deep }
  for (const bad of [
    deep,
    { type: "constructor" },
    { type: "list", items: Array(100000).fill("x") },
    { type: "text", text: "x".repeat(100000) },
    ...[
      "javascript:alert(0)",
      "data:text/html,hi",
      "//host",
      "/\\host",
      "java\nscript:hi",
      "\u0000javascript:hi",
    ].map((href) => ({ type: "link", href, label: "x" })),
  ]) {
    const spec = screen({ type: "text", text: "<script>" }, bad)
    assert.equal(validateScreen(spec).success, false)
    const html = render(spec)
    assert.match(html, /&lt;script&gt;/)
    assert.doesNotMatch(html, /<script|href=/)
    assert.match(html, /role="status"/)
  }
  for (const href of [
    "https://example.org/path",
    "http://example.org",
    "./test",
    "#section",
    "/path",
  ])
    assert.equal(
      validateScreen(screen({ type: "link", href, label: "x" })).success,
      true
    )
})

test("field names are unique across sections and field types", () => {
  const input = { type: "input", name: "a", label: "First" }
  const spec = {
    sections: [
      ...screen(input).sections,
      ...screen({ ...input, type: "switch" }).sections,
    ],
  }
  assert.equal(validateScreen(spec).success, false)
  assert.match(systemPrompt, /unique across all sections/)
  for (const streaming of [true, false]) {
    const html = render(spec, streaming)
    assert.equal(html.match(/name="field-a"/g)?.length, 1)
    assert.match(html, /role="status"/)
  }
})
