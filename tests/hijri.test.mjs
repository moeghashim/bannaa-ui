import { test } from "node:test"
import assert from "node:assert/strict"
import {
  toHijri,
  fromHijri,
  hijriBounds,
  addHijriMonths,
  addHijriYears,
  hijriMonthGrid,
  hijriMonthLength,
} from "../src/lib/hijri.ts"

test("Umm al-Qura month starts https://todaysislamicdate.com/en/umm-al-qura/", () => {
  for (const [iso, year, month] of [
    ["2023-03-23", 1444, 9],
    ["2023-04-21", 1444, 10],
    ["2023-07-19", 1445, 1],
    ["2024-03-11", 1445, 9],
    ["2024-04-10", 1445, 10],
    ["2024-06-07", 1445, 12],
  ]) {
    assert.deepEqual(toHijri(iso), { year, month, day: 1 })
  }
})
test("every day AH 1300–1600, contiguous in both directions", () => {
  let ms = Date.parse(hijriBounds.min)
  for (let year = 1300; year <= 1600; year++)
    for (let month = 1; month <= 12; month++) {
      const length = hijriMonthLength(year, month)
      assert.ok([29, 30].includes(length))
      for (let day = 1; day <= length; day++, ms += 86400000) {
        const iso = new Date(ms).toISOString().slice(0, 10)
        assert.deepEqual(toHijri(iso), { year, month, day })
        assert.equal(fromHijri({ year, month, day }), iso)
      }
    }
  assert.equal(ms, Date.parse(hijriBounds.max) + 86400000)
})
test("clamping, alignment and invalid dates", () => {
  const date = toHijri("2024-04-09")
  assert.equal(addHijriMonths(date, 1).day, 29)
  assert.equal(addHijriYears(date, 1).day, 29)
  assert.equal(hijriMonthGrid(1445, 9, 1)[0][0], "2024-03-11")
  for (const bad of ["1882-11-11", "2174-11-26", "2024-02-31", ""])
    assert.throws(() => toHijri(bad), RangeError)
  for (const date of [
    { year: 1299, month: 12, day: 1 },
    { year: 1601, month: 1, day: 1 },
    { year: 1445, month: 10, day: 30 },
  ])
    assert.throws(() => fromHijri(date), RangeError)
})
