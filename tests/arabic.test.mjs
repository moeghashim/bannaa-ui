import { test } from "node:test"
import assert from "node:assert/strict"
import {
  fold,
  arabicFilter,
  matchRanges,
  formatDate,
  formatCurrency,
  formatNumber,
  parseNumber,
  plural,
} from "../src/lib/arabic.ts"
test("phone keyboards and whitespace use the same search and highlight rules", () => {
  const label = "كِتابي"
  const query = "  کتابی "
  assert.ok(arabicFilter({ label }, query))
  assert.deepEqual(matchRanges(label, query), [[0, label.length]])
  assert.equal(fold("کی"), "كي")
})
test("search", () => {
  assert.equal(
    fold("أَحْمـد إآٱ مؤمن ئ مدرسة هدى ١۲"),
    "احمد ااا مومن ي مدرسه هدي 12"
  )
  assert.ok(arabicFilter({ label: "بيت", keywords: ["مكة"] }, "مكه"))
  const s = "🙂أَحْمـدُ أحمد"
  assert.deepEqual(
    matchRanges(s, "احمد").map((r) => s.slice(...r)),
    ["أَحْمـدُ", "أحمد"]
  )
  assert.deepEqual(matchRanges(s, "ـ"), [])
})
test("numbers", () => {
  assert.equal(parseNumber("۱٬٢٣٤٫٥"), 1234.5)
  for (const s of ["", "١٬٢", "1e5", "2.3.4"])
    assert.ok(Number.isNaN(parseNumber(s)))
  for (const d of ["latn", "arab"])
    assert.equal(parseNumber(formatNumber(-1234.5, d)), -1234.5)
  assert.match(formatCurrency(42, "USD", "arab"), /٤٢/)
})
test("UTC dates", () => {
  const day = "2026-12-22"
  assert.match(formatDate(day), /22/)
  assert.equal(formatDate(day), formatDate(day + "T23:59:59Z"))
  assert.match(formatDate(day, "arab", "islamic-umalqura"), /١٤٤٨/)
})
test("all six categories", () => {
  const forms = ["zero", "one", "two", "few", "many", "other"]
  const map = Object.fromEntries(forms.map((k) => [k, k]))
  assert.deepEqual(
    [0, 1, 2, 3, 11, 100].map((n) => plural(n, map)),
    forms
  )
})
