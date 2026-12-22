export type HijriDate = { year: number; month: number; day: number }

// Beyond ICU's Umm al-Qura table, Intl silently uses arithmetic dates.
export const hijriBounds = { min: "1882-11-12", max: "2174-11-25" } as const
const dayMs = 86400000
const formatter = new Intl.DateTimeFormat("en-US", {
  calendar: "islamic-umalqura",
  timeZone: "UTC",
  numberingSystem: "latn",
  year: "numeric",
  month: "numeric",
  day: "numeric",
})
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

function read(ms: number): HijriDate {
  if (formatter.resolvedOptions().calendar !== "islamic-umalqura")
    throw new RangeError("Umm al-Qura unavailable")
  const parts = formatter.formatToParts(ms)
  const field = (name: string) =>
    Number(parts.find((p) => p.type === name)?.value)
  return { year: field("year"), month: field("month"), day: field("day") }
}
export function toHijri(date: string) {
  const ms = Date.parse(date)
  if (
    !Number.isFinite(ms) ||
    date < hijriBounds.min ||
    date > hijriBounds.max ||
    iso(ms) !== date
  )
    throw new RangeError("Invalid or unsupported ISO date")
  return read(ms)
}
function index(year: number, month: number) {
  if (
    !Number.isInteger(year) ||
    year < 1300 ||
    year > 1600 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  )
    throw new RangeError("Invalid or unsupported Hijri month")
  return (year - 1300) * 12 + month - 1
}
const starts = new Map<number, number>()
function start(i: number) {
  if (i === 301 * 12) return Date.parse(hijriBounds.max) + dayMs
  const cached = starts.get(i)
  if (cached !== undefined) return cached
  // Binary search once per month. A cached boundary costs one lookup thereafter.
  let lo = Date.parse(hijriBounds.min) / dayMs,
    hi = Date.parse(hijriBounds.max) / dayMs
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const { year, month } = read(mid * dayMs)
    if (index(year, month) < i) lo = mid + 1
    else hi = mid
  }
  const ms = lo * dayMs
  const { year, month, day } = read(ms)
  if (index(year, month) !== i || day !== 1)
    throw new RangeError("Unsupported Umm al-Qura data")
  starts.set(i, ms)
  return ms
}
export function hijriMonthLength(year: number, month: number) {
  const i = index(year, month)
  return (start(i + 1) - start(i)) / dayMs
}
export function fromHijri({ year, month, day }: HijriDate) {
  if (!Number.isInteger(day) || day < 1 || day > hijriMonthLength(year, month))
    throw new RangeError("Invalid Hijri day")
  return iso(start(index(year, month)) + (day - 1) * dayMs)
}
export function addHijriMonths(date: HijriDate, count: number): HijriDate {
  fromHijri(date)
  const i = index(date.year, date.month) + count
  const year = 1300 + Math.floor(i / 12),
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
  const first = start(index(year, month))
  const offset = (new Date(first).getUTCDay() - weekStartsOn + 7) % 7
  const length = hijriMonthLength(year, month)
  return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, col) => {
      const d = week * 7 + col - offset
      return d < 0 || d >= length ? null : iso(first + d * dayMs)
    })
  )
}
