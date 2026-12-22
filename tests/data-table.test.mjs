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
