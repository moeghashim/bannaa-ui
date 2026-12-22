/*
MIT License

Copyright (c) 2026 Signalt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { fold, parseNumber, formatNumber, type Digits } from "@/lib/arabic"
export { parseNumber }
export const collator = new Intl.Collator("ar", {
  numeric: true,
  sensitivity: "base",
})
/* Pure logic for DataTable: filters, sums, input and small helpers. */

import type {
  Aggregate,
  CellValue,
  ColumnFilter,
  ColumnType,
  FilterOperator,
  InputKind,
  RecordColumn,
} from "./types"

export function inputPropsFor(kind: InputKind) {
  switch (kind) {
    case "email":
      return { type: "email", inputMode: "email" } as const
    case "tel":
      return { type: "tel", inputMode: "tel" } as const
    case "url":
      return { type: "text", inputMode: "url" } as const
    case "numeric":
      return { type: "text", inputMode: "numeric" } as const
    case "decimal":
      return { type: "text", inputMode: "decimal" } as const
    default:
      return { type: "text" } as const
  }
}

export const kindOf = (c: {
  type: ColumnType
  inputType?: InputKind
}): InputKind =>
  c.inputType ??
  (c.type === "domain"
    ? "url"
    : c.type === "number" || c.type === "currency"
      ? "decimal"
      : "text")

export function normalizedNumber(value: string) {
  const n = parseNumber(value)
  // String() writes 1e-7 for tiny and huge numbers, which parseNumber rejects.
  return Number.isFinite(n)
    ? n.toLocaleString("en-US", {
        useGrouping: false,
        maximumSignificantDigits: 17,
      })
    : null
}

export function operatorsFor(t: ColumnType): FilterOperator[] {
  if (t === "date") return ["on", "before", "after", "empty", "notEmpty"]
  if (t === "boolean") return ["isTrue", "isFalse"]
  if (t === "number" || t === "currency")
    return ["gt", "lt", "eq", "empty", "notEmpty"]
  if (t === "tag" || t === "person") return ["is", "isNot", "empty", "notEmpty"]
  return ["contains", "notContains", "empty", "notEmpty"]
}
export const valueless = new Set<FilterOperator>([
  "empty",
  "notEmpty",
  "isTrue",
  "isFalse",
])

export function matches<T>(
  row: T,
  col: { type: ColumnType; accessor: (row: T) => CellValue },
  f: ColumnFilter
) {
  const v = col.accessor(row)
  const blank = v === null || v === undefined || v === ""
  switch (f.operator) {
    case "empty":
      return blank
    case "notEmpty":
      return !blank
    case "isTrue":
      return v === true
    case "isFalse":
      return v !== true
  }
  if (
    f.operator === "on" ||
    f.operator === "before" ||
    f.operator === "after"
  ) {
    // ISO dates retain their written day. Numeric timestamps use the same UTC day as formatDate.
    const day =
      typeof v === "number" && Number.isFinite(new Date(v).getTime())
        ? new Date(v).toISOString().slice(0, 10)
        : typeof v === "string"
          ? v.slice(0, 10)
          : ""
    if (!Number.isFinite(Date.parse(day))) return false
    return f.operator === "on"
      ? day === f.value
      : f.operator === "before"
        ? day < f.value
        : day > f.value
  }
  const q = fold(f.value.trim())
  if (!q) return true
  if (f.operator === "gt" || f.operator === "lt" || f.operator === "eq") {
    const n = parseNumber(q)
    if (Number.isNaN(n)) return true
    if (typeof v !== "number") return false
    return f.operator === "gt" ? v > n : f.operator === "lt" ? v < n : v === n
  }
  const s = blank ? "" : fold(String(v))
  if (f.operator === "is") return s === q
  if (f.operator === "isNot") return s !== q
  const hit = s.includes(q)
  return f.operator === "notContains" ? !hit : hit
}

/* ───────────── helpers ───────────── */

export const cx = (...c: (string | false | undefined | null)[]) =>
  c.filter(Boolean).join(" ")

export const isNum = (t: ColumnType) => t === "number" || t === "currency"
export const isEmpty = (v: CellValue) =>
  v === null || v === undefined || v === ""
export const textEditable = (t: ColumnType) =>
  t === "text" ||
  t === "number" ||
  t === "currency" ||
  t === "domain" ||
  t === "date"

export function aggregate<T>(
  kind: Aggregate,
  col: RecordColumn<T>,
  rows: T[],
  digits: Digits
): string | null {
  if (kind === "none") return null
  const nfmt = (n: number) => formatNumber(n, digits)
  if (kind === "count") return nfmt(rows.length)
  const vals = rows.map(col.accessor)
  const blanks = vals.filter(isEmpty).length
  const fmt = (n: number) => (col.format ? col.format(n) : nfmt(n))
  const nums = vals.filter((v): v is number => typeof v === "number")
  const agg = (f: (a: number[]) => number) => (nums.length ? fmt(f(nums)) : "—")
  switch (kind) {
    case "empty":
      return nfmt(blanks)
    case "filled":
      return nfmt(rows.length - blanks)
    case "percentFilled":
      return formatNumber(
        rows.length ? (rows.length - blanks) / rows.length : 0,
        digits,
        { style: "percent" }
      )
    case "sum":
      return agg((a) => a.reduce((s, x) => s + x, 0))
    case "avg":
      return agg((a) => a.reduce((s, x) => s + x, 0) / a.length)
    case "min":
      return agg((a) => a.reduce((x, y) => Math.min(x, y)))
    case "max":
      return agg((a) => a.reduce((x, y) => Math.max(x, y)))
  }
}
