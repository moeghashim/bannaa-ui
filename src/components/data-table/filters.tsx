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

import {
  ListFilterIcon,
  PencilIcon,
  ChevronDownIcon,
  XIcon,
  CheckIcon,
} from "lucide-react"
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
import { parseNumber } from "@/lib/arabic"
import { DatePicker } from "@/components/date-picker"
import { Menu, MenuTrigger, MenuContent, MenuItem } from "@ui-sdk/react/menu"
import { useRef, useState } from "react"

import { quietInput } from "./hooks"

import { PersonChip, TagPill } from "./cells"
import { OptionPicker } from "./option-picker"
import {
  inputPropsFor,
  kindOf,
  operatorsFor,
  normalizedNumber,
  isNum,
  valueless,
} from "./logic"
import { Icon } from "./parts"
import type { ColumnFilter, FilterOperator, RecordColumn } from "./types"

export function FilterEditor<T>({
  column,
  initial,
  onApply,
  title,
  titleId,
  submitLabel,
  bulk = false,
}: {
  column: RecordColumn<T>
  initial?: Pick<ColumnFilter, "operator" | "value">
  onApply: (op: FilterOperator, value: string) => void
  titleId?: string
  /** The heading. Default: the column name. */
  title?: string
  submitLabel?: string
  bulk?: boolean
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
  const numericOp = isNum(column.type)
  const normalized = numericOp ? normalizedNumber(value) : value
  const boolean = column.type === "boolean"
  const valueLabel = bulk ? column.header : column.header + " " + l[op]
  const missing =
    needsValue && (column.options || column.type === "date") && !value
  const problem =
    normalized === null
      ? l.invalid
      : bulk
        ? column.validateBulk?.(normalized)
        : undefined
  const invalid = needsValue && !!problem
  const showError = checked && invalid
  return (
    <form
      className="rec-filter-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setChecked(true)
        if (
          invalid ||
          missing ||
          (e.currentTarget.querySelector("[aria-invalid=true]") &&
            column.type === "date")
        )
          return
        onApply(op, normalized ?? "")
      }}
    >
      <span id={titleId} className="rec-label">
        {title ?? column.header}
      </span>
      {(!bulk || boolean) && (
        <Select
          value={op}
          onValueChange={(v) => v && setOp(v as FilterOperator)}
        >
          <SelectTrigger
            aria-label={
              bulk ? column.header : `${l[op]} · ${l.operator} ${column.header}`
            }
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
      )}
      {needsValue && column.type === "date" ? (
        <DatePicker
          value={value || null}
          onValueChange={setValue}
          labels={{
            date: column.header,
            open: l.dateOpen,
            today: l.dateToday,
            previous: l.datePrevious,
            next: l.dateNext,
            gregory: l.dateGregorian,
            "islamic-umalqura": l.dateHijri,
            invalid: l.dateInvalid,
            pattern: l.datePattern,
          }}
        />
      ) : (
        needsValue &&
        (column.options ? (
          <span className="rec-filter-pick">
            <button
              type="button"
              className="rec-select"
              data-autofocus=""
              aria-label={`${l.value} ${valueLabel}`}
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
                aria-label={`${l.value} ${valueLabel}`}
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
            <FieldLabel className="sr-only">{valueLabel}</FieldLabel>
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
                {problem}
              </FieldError>
            )}
          </Field>
        ))
      )}
      <button type="submit" disabled={!!missing} className="rec-filter-apply">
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
  display,
  onRemove,
  onClear,
}: {
  filters: ColumnFilter[]
  columns: RecordColumn<T>[]
  display: (c: RecordColumn<T>, v: string | number) => string
  onEdit: (filter: ColumnFilter, anchor: HTMLElement) => void
  onRemove: (id: string) => void
  onClear: () => void
}) {
  const l = useLabels()
  if (!filters.length) return null
  return (
    <fieldset className="rec-active">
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
                  {display(c, isNum(c.type) ? parseNumber(f.value) : f.value)}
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

export function ColumnMenu<T>({
  columns,
  bulk = false,
  onPick,
}: {
  columns: RecordColumn<T>[]
  bulk?: boolean
  onPick: (column: string, anchor: HTMLButtonElement) => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const l = useLabels()
  if (!columns.length) return null
  return (
    <Menu
      onAction={(id) => {
        if (ref.current) onPick(id, ref.current)
      }}
    >
      <MenuTrigger ref={ref} className="rec-tool">
        <Icon icon={bulk ? PencilIcon : ListFilterIcon} />
        {bulk ? l.edit : l.filter}
      </MenuTrigger>
      <MenuContent className="rec-pop" align="start">
        {columns.map((c) => (
          <MenuItem key={c.id} value={c.id} className="rec-item">
            {c.header}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}
