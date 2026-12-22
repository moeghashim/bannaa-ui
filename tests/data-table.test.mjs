import { test } from "node:test"
import assert from "node:assert/strict"
import { registerHooks } from "node:module"

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@/lib/arabic")
      return next(
        new URL("../src/lib/arabic.ts", import.meta.url).href,
        context
      )
    return next(specifier, context)
  },
})
const { matches, aggregate, collator } =
  await import("../src/components/data-table/logic.ts")
hooks.deregister()
const column = { accessor: (x) => x, type: "number" }
test("Arabic text and numeric filters", () => {
  const match = (row, operator, value) =>
    matches(row, column, { operator, value })
  assert.ok(match("أَحْمَد", "contains", "احمد"))
  assert.ok(match("مكّة", "is", "مكه"))
  assert.ok(match(1200.5, "eq", "١٬٢٠٠٫٥"))
  assert.ok(!match(12, "gt", "۱۳"))
  assert.ok(!match(null, "lt", "٤"))
  assert.ok(collator.compare("سجل ٢", "سجل ١٠") < 0)
})
test("summaries skip blanks and respect numbering system", () => {
  const rows = [2, 4, null]
  assert.equal(aggregate("avg", column, rows, "arab"), "٣")
  assert.equal(aggregate("sum", column, rows, "latn"), "6")
  assert.equal(aggregate("filled", column, rows, "arab"), "٢")
  assert.equal(aggregate("empty", column, rows, "arab"), "١")
})
for (const kind of ["min", "max"])
  test(kind + " handles 200k rows", () => {
    const rows = Array.from({ length: 200000 }, (_, i) => i % 100)
    assert.equal(
      aggregate(kind, column, rows, "latn"),
      kind === "min" ? "0" : "99"
    )
  })
test("date filters preserve the written day and compare UTC timestamps", () => {
  const date = { ...column, type: "date" }
  const match = (row, operator) =>
    matches(row, date, { operator, value: "2026-12-22" })
  assert.ok(match("2026-12-22T00:15:00+03:00", "on"))
  assert.ok(match(Date.UTC(2026, 11, 22, 23), "on"))
  assert.ok(match("2026-12-21", "before"))
  assert.ok(match(Date.UTC(2026, 11, 23), "after"))
  assert.ok(!match(null, "before"))
})
