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
export function formatDate(
  value: string | number | Date,
  digits: Digits = "latn",
  calendar: Calendar = "gregory",
  options: Intl.DateTimeFormatOptions = { dateStyle: "long" }
) {
  return new Intl.DateTimeFormat("ar-SA", {
    ...options,
    numberingSystem: digits,
    calendar,
    timeZone: "UTC",
  }).format(typeof value === "string" ? Date.parse(value) : value)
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
