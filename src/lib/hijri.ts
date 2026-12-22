import { years } from "./hijri-data.ts"
export type HijriDate = { year: number; month: number; day: number }

export const hijriBounds = { min: "1937-03-14", max: "2077-11-16" } as const
const dayMs = 86400000
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const starts = [Date.parse(hijriBounds.min)]
for (const year of years) {
  for (let i = 0; i < 12; i++) {
    const length = 28 + ((year >>> (2 * i)) & 3)
    starts.push(starts[starts.length - 1] + length * dayMs)
  }
}

export function toHijri(date: string): HijriDate {
  const ms = Date.parse(date)
  if (
    !Number.isFinite(ms) ||
    date < hijriBounds.min ||
    date > hijriBounds.max ||
    iso(ms) !== date
  )
    throw new RangeError("Invalid or unsupported ISO date")
  let lo = 0,
    hi = starts.length - 1
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (starts[mid] <= ms) lo = mid
    else hi = mid
  }
  return {
    year: 1356 + Math.floor(lo / 12),
    month: (lo % 12) + 1,
    day: 1 + (ms - starts[lo]) / dayMs,
  }
}
function index(year: number, month: number) {
  if (
    !Number.isInteger(year) ||
    year < 1356 ||
    year > 1500 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  )
    throw new RangeError("Invalid or unsupported Hijri month")
  return (year - 1356) * 12 + month - 1
}
export function hijriMonthLength(year: number, month: number) {
  const i = index(year, month)
  return (starts[i + 1] - starts[i]) / dayMs
}
export function fromHijri({ year, month, day }: HijriDate) {
  if (!Number.isInteger(day) || day < 1 || day > hijriMonthLength(year, month))
    throw new RangeError("Invalid Hijri day")
  return iso(starts[index(year, month)] + (day - 1) * dayMs)
}
export function addHijriMonths(date: HijriDate, count: number): HijriDate {
  fromHijri(date)
  const i = index(date.year, date.month) + count
  const year = 1356 + Math.floor(i / 12),
    month = (i % 12) + 1
  return { year, month, day: Math.min(date.day, hijriMonthLength(year, month)) }
}
export function addHijriYears(date: HijriDate, count: number) {
  if (!Number.isInteger(count)) throw new RangeError("Expected whole years")
  return addHijriMonths(date, count * 12)
}
export function hijriMonthGrid(year: number, month: number, weekStartsOn = 0) {
  if (!Number.isInteger(weekStartsOn) || weekStartsOn < 0 || weekStartsOn > 6)
    throw new RangeError("Invalid weekday")
  const first = starts[index(year, month)]
  const offset = (new Date(first).getUTCDay() - weekStartsOn + 7) % 7
  const length = hijriMonthLength(year, month)
  return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, col) => {
      const d = week * 7 + col - offset
      return d < 0 || d >= length ? null : iso(first + d * dayMs)
    })
  )
}
