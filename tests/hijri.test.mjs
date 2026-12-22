import { formatDate, dateInputValue } from "../src/lib/arabic.ts"
import { reference } from "./hijri-dotnet.mjs"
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

test("Umm al-Qura month starts from HijriDate and .NET", () => {
  for (const [iso, year, month] of [
    ["1988-08-13", 1409, 1],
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
test("every day AH 1356–1500, contiguous in both directions", () => {
  let ms = Date.parse(hijriBounds.min)
  for (let year = 1356; year <= 1500; year++)
    for (let month = 1; month <= 12; month++) {
      const length = hijriMonthLength(year, month)
      if (year === 1364 && month === 8) assert.equal(length, 28)
      else assert.ok([29, 30].includes(length))
      const grid = hijriMonthGrid(year, month).flat().filter(Boolean)
      for (let day = 1; day <= length; day++, ms += 86400000) {
        const iso = new Date(ms).toISOString().slice(0, 10)
        assert.deepEqual(toHijri(iso), { year, month, day })
        assert.equal(fromHijri({ year, month, day }), iso)
        assert.equal(grid[day - 1], iso)
        const system = "islamic-umalqura"
        const label = formatDate(iso, "latn", system, {
          year: "numeric",
          month: "numeric",
          day: "numeric",
        })
        assert.deepEqual(label.match(/\d+/g).map(Number), [day, month, year])
        assert.deepEqual(
          dateInputValue(iso, "latn", system).split("-").map(Number),
          [year, month, day]
        )
      }
    }
  assert.equal(ms, Date.parse(hijriBounds.max) + 86400000)
})
test("clamping, alignment and invalid dates", () => {
  const date = toHijri("2024-04-09")
  assert.equal(addHijriMonths(date, 1).day, 29)
  assert.equal(addHijriYears(date, 1).day, 29)
  assert.equal(hijriMonthGrid(1445, 9, 1)[0][0], "2024-03-11")
  for (const bad of ["1937-03-13", "2077-11-17", "2024-02-31", ""])
    assert.throws(() => toHijri(bad), RangeError)
  for (const date of [
    { year: 1355, month: 12, day: 1 },
    { year: 1501, month: 1, day: 1 },
    { year: 1445, month: 10, day: 30 },
  ])
    assert.throws(() => fromHijri(date), RangeError)
})

test("all .NET month starts from Safar 1401 through 1500", () => {
  assert.equal(reference.length, 100)
  for (const [offset, [start, bits]] of reference.entries()) {
    let ms = Date.parse(start)
    for (let month = 1; month <= 12; month++) {
      const iso = new Date(ms).toISOString().slice(0, 10)
      const actual = fromHijri({ year: 1401 + offset, month, day: 1 })
      if (offset === 0 && month === 1) assert.notEqual(actual, iso)
      else assert.equal(actual, iso)
      ms += (29 + ((bits >>> (month - 1)) & 1)) * 86400000
    }
  }
})
test("localized names, digits and bounds", () => {
  const calendar = "islamic-umalqura"
  assert.match(formatDate("1988-08-13", "arab", calendar), /١ محرم ١٤٠٩/)
  assert.match(
    formatDate("1988-08-13", "latn", calendar, { dateStyle: "full" }, "en-US"),
    /Saturday, Muharram 1, 1409/
  )
  for (const iso of ["1937-03-13", "2077-11-17"])
    assert.equal(formatDate(iso, "arab", calendar), "—")
})
