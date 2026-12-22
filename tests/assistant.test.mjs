import assert from "node:assert/strict"
import { test, after } from "node:test"
import { readFileSync } from "node:fs"
import { createServer } from "vite"

const example = readFileSync("docs/guide.md", "utf8")
  .split("## Interactive assistant")[1]
  .split("## Make a theme")[0]
  .split("```")
  .filter((_, i) => i % 2)
  .map((s) => s.slice(2))
  .join("\n")
const vite = await createServer({
  cacheDir: "node_modules/.vite-assistant-tests",
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  plugins: [
    {
      name: "guide",
      resolveId(id) {
        if (id === "/guide.ts") return id
      },
      load(id) {
        if (id === "/guide.ts") return example
      },
    },
  ],
})
after(() => vite.close())
const { createStoreResponder } = await vite.ssrLoadModule(
  "/src/components/store-assistant.ts"
)
const { validateScreen } = await vite.ssrLoadModule(
  "/src/components/screen-catalogue.tsx"
)
const store = {
  orders: [
    { id: 1, name: "أحمد", city: "مكة", st: "late", amt: 35 },
    { id: 2, name: "سجل", city: "أبها", st: "done", amt: 85 },
  ],
  products: [
    { name: "قلم", stock: 12 },
    { name: "ورق", stock: 80 },
  ],
  daily: [
    { date: 0, sales: 10, previous: 5 },
    { date: 86400000, sales: 30, previous: 25 },
  ],
  cities: [
    { name: "مكة", sales: 20 },
    { name: "أبها", sales: 20 },
  ],
}
const demo = createStoreResponder(() => store)
async function ask(text) {
  const result = await Array.fromAsync(
    demo([{ role: "user", text }], new AbortController().signal)
  )
  for (const part of result)
    if (part.type === "screen")
      assert.equal(validateScreen(part.spec).success, true)
  return result.at(-1).spec?.sections.flatMap((s) => s.items) ?? []
}
test("folded and English questions use the current snapshot", async (t) => {
  globalThis.matchMedia = () => ({ matches: true })
  t.after(() => delete globalThis.matchMedia)
  for (const [questions, type, action] of [
    [["كيف المبيعات", "sales"], "line", "open_orders"],
    [["المبيعات حسب المدينه", "sales by city"], "bar"],
    [["الطلبات المتاخره", "late orders"], "table", "open_late_orders"],
    [["طلبات احمد", "orders for أحمد"], "table", "open_orders"],
    [["المخزون", "low stock"], "list", "restock"],
    [["اضافه طلب", "add order"], "input", "create_order"],
  ]) {
    for (const question of questions) {
      const items = await ask(question)
      const item = items.find((i) => i.type === type)
      assert.ok(item, question)
      if (type === "table")
        assert.deepEqual(
          item.rows.map((r) => r[1]),
          ["أحمد"]
        )
      if (action) assert.ok(items.some((i) => i.action === action))
      if (type === "list")
        assert.ok(items.some((i) => i.action === "open_products"))
      if (type === "input")
        assert.deepEqual(
          items.filter((i) => i.name).map((i) => i.name),
          ["customer", "city", "amount"]
        )
    }
  }
  assert.deepEqual(await ask("weather"), [])
  assert.equal((await ask("sales"))[0].value, 40)
  store.daily[0].sales = 0
  assert.equal((await ask("sales"))[0].value, 30)
})
test("stream abort interrupts playback", async () => {
  const controller = new AbortController()
  const stream = demo([{ role: "user", text: "sales" }], controller.signal)
  assert.equal((await stream.next()).value.type, "text")
  const next = stream.next()
  controller.abort()
  await assert.rejects(next, { name: "AbortError" })
})
test("guide client and server forward split UTF-8 and cumulative screens", async (t) => {
  const { respond, assistantRoute } = await vite.ssrLoadModule("/guide.ts")
  const endpoint = assistantRoute("https://example.invalid/model", "test")
  const chunks = [
    { type: "text", text: "مرحبًا" },
    { type: "screen", spec: { sections: [] } },
  ]
  const history = [{ role: "user", text: "sales" }]
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "/api/assistant") {
      assert.equal(init.headers.Authorization, undefined)
      return endpoint(new Request("https://example.invalid" + url, init))
    }
    assert.equal(init.headers.Authorization, "Bearer test")
    assert.deepEqual(JSON.parse(init.body).history, history)
    const bytes = new TextEncoder().encode(
      chunks.map((c) => JSON.stringify(c)).join("\n")
    )
    return new Response(
      new ReadableStream({
        start(c) {
          for (const b of bytes) c.enqueue(Uint8Array.of(b))
          c.close()
        },
      })
    )
  })
  assert.deepEqual(
    await Array.fromAsync(respond(history, new AbortController().signal)),
    chunks
  )
})
