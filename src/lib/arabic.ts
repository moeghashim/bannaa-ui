import { fromHijri, hijriBounds, toHijri } from "./hijri"
export type Digits = "arab" | "latn"
export type Calendar = "gregory" | "islamic-umalqura"
function latin(s: string) {
  return s.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
}
export function fold(s: string) {
  return latin(s.normalize("NFD").toLowerCase())
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/ٱ/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/ک/g, "ك")
    .replace(/ة/g, "ه")
}
export function arabicFilter(
  item: { label: string; keywords?: string[] },
  query: string
) {
  const q = fold(query.trim())
  return [item.label, ...(item.keywords ?? [])].some((x) => fold(x).includes(q))
}
// Half-open UTF-16 offsets for String.slice, including trailing vowel marks.
export function matchRanges(text: string, query: string) {
  const q = fold(query.trim()),
    ranges: [number, number][] = []
  if (!q) return ranges
  let normalized = ""
  const starts: number[] = [],
    ends: number[] = []
  for (const { segment, index } of new Intl.Segmenter("ar").segment(text)) {
    const value = fold(segment)
    normalized += value
    for (let i = 0; i < value.length; i++) {
      starts.push(index)
      ends.push(index + segment.length)
    }
  }
  for (
    let i = normalized.indexOf(q);
    i >= 0;
    i = normalized.indexOf(q, i + q.length)
  )
    ranges.push([starts[i], ends[i + q.length - 1]])
  return ranges
}
export function formatNumber(
  value: number,
  digits: Digits = "latn",
  options: Intl.NumberFormatOptions = {}
) {
  return new Intl.NumberFormat("ar", {
    ...options,
    numberingSystem: digits,
  }).format(value)
}
export function formatCurrency(
  value: number,
  currency = "SAR",
  digits: Digits = "latn"
) {
  return formatNumber(value, digits, { style: "currency", currency })
}

// Sample a single-digit day in a year where the published and Intl month
// starts agree. Only names, field widths and punctuation come from Intl.
const samples = Array.from({ length: 12 }, (_, i) =>
  Date.parse(fromHijri({ year: 1445, month: i + 1, day: 5 }))
)
const dateNumbers = new Map<string, Intl.NumberFormat>()
function dateNumber(n: number, digits: Digits, width: number) {
  const key = digits + width
  let formatter = dateNumbers.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat("ar", {
      numberingSystem: digits,
      minimumIntegerDigits: width,
      useGrouping: false,
    })
    dateNumbers.set(key, formatter)
  }
  return formatter.format(n)
}
const formatters = new Map<string, Intl.DateTimeFormat>()
export function formatDate(
  value: string | number | Date,
  digits: Digits = "latn",
  calendar: Calendar = "gregory",
  options: Intl.DateTimeFormatOptions = { dateStyle: "long" },
  locale = "ar-SA"
) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return "—"
  const key = JSON.stringify([locale, digits, calendar, options])
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      ...options,
      numberingSystem: digits,
      calendar,
      timeZone: "UTC",
    })
    if (formatters.size >= 64) formatters.clear()
    formatters.set(key, formatter)
  }
  if (calendar === "gregory") return formatter.format(date)
  if (formatter.resolvedOptions().calendar !== calendar) return "—"
  const iso = date.toISOString().slice(0, 10)
  if (iso < hijriBounds.min || iso > hijriBounds.max) return "—"
  const { year, month, day } = toHijri(iso)
  const sample = formatter.formatToParts(samples[month - 1])
  return formatter
    .formatToParts(date)
    .map((part) => {
      if (part.type !== "year" && part.type !== "month" && part.type !== "day")
        return part.value
      const pattern = sample.find((p) => p.type === part.type)!.value
      if (part.type === "year")
        return dateNumber(
          pattern.length === 2 ? year % 100 : year,
          digits,
          pattern.length
        )
      if (part.type === "day") return dateNumber(day, digits, pattern.length)
      if (/^\p{Nd}+$/u.test(pattern))
        return dateNumber(month, digits, pattern.length)
      return pattern
    })
    .join("")
}
export function dateInputValue(
  date: string,
  digits: Digits,
  calendar: Calendar
) {
  if (calendar === "gregory")
    return date
      .split("-")
      .map((field, i) => dateNumber(Number(field), digits, i === 0 ? 4 : 2))
      .join("-")
  const { year, month, day } = toHijri(date)
  return [year, month, day].map((n) => dateNumber(n, digits, 2)).join("-")
}
export function parseNumber(text: string) {
  const s = latin(text)
    .replace(/[\u061c\u200f\u200e]/g, "")
    .trim()
    .replace(/٫/g, ".")
    .replace(/٬/g, ",")
  return /^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(s)
    ? Number(s.replaceAll(",", ""))
    : NaN
}
const rules = new Intl.PluralRules("ar")
export function plural(
  n: number,
  forms: Record<Intl.LDMLPluralRule, string>,
  digits: Digits = "latn"
) {
  return forms[rules.select(n)].replaceAll("#", formatNumber(n, digits))
}
