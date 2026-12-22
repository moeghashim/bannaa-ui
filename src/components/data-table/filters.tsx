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
import { useLabels } from "./labels"

/* Filter editing for one column. */

import { ChevronDownIcon, XIcon, CheckIcon } from "lucide-react"
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { useState } from "react"

import { quietInput } from "./hooks"

import { PersonChip, TagPill } from "./cells"
import { OptionPicker } from "./option-picker"
import {
  inputPropsFor,
  kindOf,
  operatorsFor,
  parseNumber,
  valueless,
} from "./logic"
import { Icon } from "./parts"
import type { ColumnFilter, FilterOperator, RecordColumn } from "./types"

export function FilterEditor<T>({
  column,
  initial,
  onApply,
  title,
  submitLabel,
}: {
  column: RecordColumn<T>
  initial?: Pick<ColumnFilter, "operator" | "value">
  onApply: (op: FilterOperator, value: string) => void
  /** The heading. Default: the column name. */
  title?: string
  submitLabel?: string
}) {
  const l = useLabels()
  const ops = operatorsFor(column.type)
  const [op, setOp] = useState<FilterOperator>(
    initial?.operator ?? ops[0] ?? "contains"
  )
  const [value, setValue] = useState(initial?.value ?? "")
  const [picking, setPicking] = useState(false)
  // Validate late: first on blur/submit, then continuously once the error has shown.
  const [checked, setChecked] = useState(false)
  const needsValue = !valueless.has(op)
  const numericOp = op === "gt" || op === "lt" || op === "eq"
  const invalid =
    needsValue &&
    numericOp &&
    (value.trim() === "" || Number.isNaN(parseNumber(value)))
  const showError = checked && invalid
  return (
    <form
      className="rec-filter-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setChecked(true)
        if (invalid) return
        onApply(op, value)
      }}
    >
      <span className="rec-label">{title ?? column.header}</span>
      <Select value={op} onValueChange={(v) => v && setOp(v as FilterOperator)}>
        <SelectTrigger
          aria-label={`${l[op]} · ${l.operator} ${column.header}`}
          className="rec-select"
          data-autofocus={needsValue ? undefined : ""}
        >
          <SelectValue>{l[op]}</SelectValue>
          <Icon icon={ChevronDownIcon} size={12} />
        </SelectTrigger>
        <SelectContent className="rec-pop" sideOffset={2}>
          {ops.map((o) => (
            <SelectItem key={o} value={o} className="rec-item">
              {l[o]}
              <SelectItemIndicator className="rec-item-ind">
                <Icon icon={CheckIcon} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {needsValue &&
        (column.options ? (
          <span className="rec-filter-pick">
            <button
              type="button"
              className="rec-select"
              data-autofocus=""
              aria-label={`${l.value} ${column.header} ${l[op]}`}
              onClick={() => setPicking(true)}
            >
              {value ? (
                column.type === "person" ? (
                  <PersonChip
                    name={
                      column.options.find((o) => o.value === value)?.label ??
                      value
                    }
                  />
                ) : (
                  <TagPill
                    tone={column.options.find((o) => o.value === value)?.tone}
                  >
                    {column.options.find((o) => o.value === value)?.label ??
                      value}
                  </TagPill>
                )
              ) : (
                <span className="rec-muted">{l.choose}</span>
              )}
            </button>
            {picking && (
              <OptionPicker
                options={column.options}
                value={value}
                variant={column.type === "person" ? "person" : "tag"}
                aria-label={`${l.value} ${column.header} ${l[op]}`}
                onValueChange={(v) => {
                  setValue(v)
                  setPicking(false)
                }}
                onDismiss={() => setPicking(false)}
              />
            )}
          </span>
        ) : (
          <Field invalid={showError} className="rec-filter-field">
            <FieldLabel className="sr-only">
              {column.header} {l[op]}
            </FieldLabel>
            <Input
              data-autofocus=""
              value={value}
              {...inputPropsFor(numericOp ? "decimal" : kindOf(column))}
              {...quietInput}
              enterKeyHint="done"
              placeholder={l.value}
              className="rec-filter-input"
              onChange={(e) => setValue(e.target.value)}
              onBlur={() => {
                if (value.trim()) setChecked(true)
              }}
            />
            {showError && (
              <FieldError match className="rec-field-error">
                {l.invalid}
              </FieldError>
            )}
          </Field>
        ))}
      <button type="submit" className="rec-filter-apply">
        {submitLabel ?? l.apply}
      </button>
    </form>
  )
}

/** Active filters as chips above the table. Click edits, × removes. */
export function FilterBar<T>({
  filters,
  columns,
  onEdit,
  onRemove,
  onClear,
}: {
  filters: ColumnFilter[]
  columns: RecordColumn<T>[]
  onEdit: (filter: ColumnFilter, anchor: HTMLElement) => void
  onRemove: (id: string) => void
  onClear: () => void
}) {
  const l = useLabels()
  if (!filters.length) return null
  return (
    <fieldset className="rec-filterbar">
      <legend className="sr-only">{l.active}</legend>
      {filters.map((f) => {
        const c = columns.find((x) => x.id === f.columnId)
        if (!c) return null
        return (
          <span key={f.id} className="rec-filter-chip">
            <button
              type="button"
              className="rec-filter-edit"
              onClick={(e) => onEdit(f, e.currentTarget)}
            >
              {c.icon && <Icon icon={c.icon} size={13} />}
              <span className="rec-filter-col">{c.header}</span>
              <span>{l[f.operator]}</span>
              {!valueless.has(f.operator) && (
                <span className="rec-filter-val">
                  {c.options?.find((o) => o.value === f.value)?.label ??
                    (f.value || "…")}
                </span>
              )}
            </button>
            <button
              type="button"
              className="rec-filter-x"
              aria-label={`${l.remove} ${c.header}`}
              onClick={() => onRemove(f.id)}
            >
              <Icon icon={XIcon} size={11} />
            </button>
          </span>
        )
      })}
      <button type="button" className="rec-filter-clear" onClick={onClear}>
        {l.reset}
      </button>
    </fieldset>
  )
}
