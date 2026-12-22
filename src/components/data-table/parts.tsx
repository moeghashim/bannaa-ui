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
"use client"

import { parseNumber } from "@/lib/arabic"
import { useLabels } from "./labels"

/* Small parts of DataTable: icon, default cell, checkbox and cell editing. */

import { XIcon, CheckIcon } from "lucide-react"

import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox"
import { Input } from "@ui-sdk/react/input"
import { useEffect, useRef, useState } from "react"

import { prefersTouch, quietInput } from "./hooks"

import { DomainChip, PersonChip, TagPill } from "./cells"
import { cx, inputPropsFor, isEmpty } from "./logic"
import type { IconT, InputKind, RecordColumn } from "./types"

export function Icon({
  icon: Glyph,
  size = 14,
  className,
}: {
  icon: IconT
  size?: number
  className?: string
}) {
  return (
    <Glyph
      size={size}
      strokeWidth={1.6}
      className={className}
      aria-hidden="true"
    />
  )
}

export function DefaultCell<T>({
  row,
  col,
  text: s,
}: {
  row: T
  col: RecordColumn<T>
  text: string
}) {
  if (col.cell) return <>{col.cell(row)}</>
  const v = col.accessor(row)
  if (col.type === "boolean")
    return (
      <span className="rec-bool">
        <Icon icon={v ? CheckIcon : XIcon} />
        {s}
      </span>
    )
  if (isEmpty(v)) return null
  switch (col.type) {
    case "domain":
      return <DomainChip>{s}</DomainChip>
    case "person":
      return <PersonChip name={s} />
    case "tag":
      return (
        <TagPill tone={col.options?.find((o) => o.value === v)?.tone}>
          {s}
        </TagPill>
      )
    case "number":
    case "currency":
      return <span className="rec-trunc rec-num">{s}</span>
    default:
      return <bdi className="rec-trunc">{s}</bdi>
  }
}

export function RowCheck({
  checked,
  onChange,
  label,
}: {
  checked: boolean | "indeterminate"
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <Checkbox
      className="rec-check"
      checked={checked}
      onCheckedChange={(v) => onChange(v === true)}
      aria-label={label}
    >
      <CheckboxIndicator className="rec-check-ind">
        {checked === "indeterminate" ? (
          <span className="rec-check-dash" />
        ) : (
          <svg
            viewBox="0 0 12 12"
            width="10"
            height="10"
            className="rec-check-tick"
            aria-hidden="true"
          >
            <path d="M2.4 6.3 4.9 8.7 9.6 3.5" pathLength={1} />
          </svg>
        )}
      </CheckboxIndicator>
    </Checkbox>
  )
}

export function TextEditor({
  initial,
  kind,
  label,
  onDone,
}: {
  initial: string
  kind: InputKind
  label: string
  onDone: (value: string | null, move?: 1 | -1 | "blur") => void
}) {
  const l = useLabels()
  const [v, setV] = useState(initial)
  const ref = useRef<HTMLInputElement>(null)
  const done = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersTouch()) return
    el.focus()
    if (el.selectionStart !== null)
      el.setSelectionRange(el.value.length, el.value.length)
  }, [])
  const finish = (val: string | null, move?: 1 | -1 | "blur") => {
    if (done.current) return
    if (numeric && val?.trim()) {
      const n = parseNumber(val)
      if (!Number.isFinite(n)) {
        ref.current?.setCustomValidity(l.invalid)
        ref.current?.reportValidity()
        return
      }
      val = String(n)
    }
    done.current = true
    onDone(val, move)
  }
  const numeric = kind === "decimal" || kind === "numeric"
  return (
    <form
      className="rec-editor"
      onSubmit={(e) => {
        e.preventDefault()
        finish(v)
      }}
    >
      <Input
        ref={ref}
        value={v}
        {...inputPropsFor(kind)}
        {...quietInput}
        enterKeyHint="done"
        aria-label={label}
        className={cx("rec-editor-input", numeric && "rec-num")}
        onChange={(e) => {
          e.target.setCustomValidity("")
          setV(e.target.value)
        }}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === "Escape") {
            e.preventDefault()
            finish(null)
          } else if (e.key === "Tab") {
            e.preventDefault()
            finish(v, e.shiftKey ? -1 : 1)
          }
        }}
        onBlur={() => finish(v, "blur")}
      />
    </form>
  )
}
