"use client"
import { useState, useRef, useLayoutEffect, type KeyboardEvent } from "react"
import { Calendar, CalendarDay } from "@ui-sdk/react/calendar"
import { Popover, PopoverTrigger, PopoverContent } from "@ui-sdk/react/popover"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { useBannaa } from "@/components/bannaa"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  fold,
  formatDate,
  formatNumber,
  type Calendar as System,
  type Digits,
} from "@/lib/arabic"
import {
  toHijri,
  fromHijri,
  hijriBounds,
  hijriMonthGrid,
  addHijriMonths,
} from "@/lib/hijri"

const defaults = {
  date: "التاريخ",
  start: "من تاريخ",
  end: "إلى تاريخ",
  open: "فتح التقويم",
  today: "اليوم",
  previous: "الشهر السابق",
  next: "الشهر التالي",
  gregory: "ميلادي",
  "islamic-umalqura": "هجري",
  invalid: "التاريخ غير صالح أو غير متاح",
  pattern: "سنة-شهر-يوم",
}
export type DateRange = [string, string]
type Selection<T> = {
  value?: T | null
  defaultValue?: T | null
  onValueChange?: (value: T) => void
}
export type DatePickerProps = (
  | ({ mode?: "single" } & Selection<string>)
  | ({ mode: "range" } & Selection<DateRange>)
) & {
  calendar?: System
  digits?: Digits
  showCalendarToggle?: boolean
  weekStartsOn?: number
  weekend?: readonly number[]
  today?: string
  min?: string
  max?: string
  disabled?: (date: string) => boolean
  labels?: Partial<typeof defaults>
  locale?: string
}
const iso = (date: Date) => date.toISOString().slice(0, 10)
function localToday() {
  const d = new Date()
  return iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
}
function gregorianGrid(cursor: string, week: number) {
  const first = new Date(cursor.slice(0, 7) + "-01")
  const offset = (first.getUTCDay() - week + 7) % 7
  const length = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)
  ).getUTCDate()
  return Array.from({ length: Math.ceil((length + offset) / 7) }, (_, row) =>
    Array.from({ length: 7 }, (_, col) => {
      const i = row * 7 + col - offset
      return i < 0 || i >= length
        ? null
        : iso(new Date(first.getTime() + i * 86400000))
    })
  )
}
function shift(date: string, amount: number, calendar: System) {
  if (calendar !== "gregory") {
    try {
      return fromHijri(addHijriMonths(toHijri(date), amount))
    } catch {
      return amount < 0 ? hijriBounds.min : hijriBounds.max
    }
  }
  const d = new Date(date)
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + amount + 1, 0)
  )
  last.setUTCDate(Math.min(last.getUTCDate(), d.getUTCDate()))
  return iso(last)
}
function parse(text: string, system: System) {
  const normalized = fold(text.trim())
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return
  try {
    if (system === "gregory") {
      toHijri(normalized)
      return normalized
    }
    const [year, month, day] = normalized.split("-").map(Number)
    return fromHijri({ year, month, day })
  } catch {
    return
  }
}
export function DatePicker(props: DatePickerProps) {
  const settings = useBannaa()
  const {
    digits = settings.digits,
    weekStartsOn = 0,
    weekend = [5, 6],
    today = localToday(),
    locale = "ar-SA",
  } = props
  const labels = { ...defaults, ...props.labels }
  const base = props.calendar ?? settings.calendar
  const [override, setOverride] = useState<{ base: System; system: System }>()
  const system =
    override?.base === base && props.showCalendarToggle !== false
      ? override.system
      : base
  const other = system === "gregory" ? "islamic-umalqura" : "gregory"
  const min = props.min ?? hijriBounds.min,
    max = props.max ?? hijriBounds.max
  toHijri(min)
  toHijri(max)
  if (
    min > max ||
    !Number.isInteger(weekStartsOn) ||
    weekStartsOn < 0 ||
    weekStartsOn > 6
  )
    throw new RangeError("Invalid calendar bounds or weekday")
  const clamp = (date: string) => (date < min ? min : date > max ? max : date)
  const blocked = (date: string) =>
    date < min || date > max || !!props.disabled?.(date)
  const [stored, setStored] = useState(props.defaultValue)
  const value = props.value === undefined ? stored : props.value
  const dates = typeof value === "string" ? [value] : (value ?? [])
  const [anchor, setAnchor] = useState<string>()
  const [anchorIndex, setAnchorIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(dates[0] ?? today)
  const cursor = clamp(position)
  const [draft, setDraft] = useState<{ index: number; text: string }>()
  const [error, setError] = useState<number>()
  const cell = useRef<HTMLTableCellElement>(null)
  const focusPending = useRef(false)
  useLayoutEffect(() => {
    if (focusPending.current) {
      cell.current?.focus()
      focusPending.current = false
    }
  }, [cursor])
  function move(date: string) {
    focusPending.current = clamp(date) !== cursor
    setPosition(clamp(date))
  }
  function display(
    date: string,
    calendar: System,
    options: Intl.DateTimeFormatOptions = { dateStyle: "full" }
  ) {
    return locale === "ar-SA"
      ? formatDate(date, digits, calendar, options)
      : new Intl.DateTimeFormat(locale, {
          ...options,
          calendar,
          timeZone: "UTC",
          numberingSystem: digits,
        }).format(new Date(date))
  }
  function numeric(date: string) {
    const { year, month, day } = toHijri(date)
    return (
      system === "gregory" ? date.split("-").map(Number) : [year, month, day]
    )
      .map((n) =>
        formatNumber(n, digits, { minimumIntegerDigits: 2, useGrouping: false })
      )
      .join("-")
  }
  function choose(date: string, index?: number) {
    if (blocked(date)) return false
    if (props.mode === "range") {
      const partner =
        index === undefined ? anchor : (anchor ?? dates[1 - index])
      if (!partner) {
        setAnchorIndex(index ?? 0)
        setAnchor(date)
        setPosition(date)
        setDraft(undefined)
        setError(undefined)
        return true
      }
      const range: DateRange =
        partner < date ? [partner, date] : [date, partner]
      if (props.disabled)
        for (
          let t = Date.parse(range[0]);
          t <= Date.parse(range[1]);
          t += 86400000
        )
          if (blocked(iso(new Date(t)))) return false
      setStored(range)
      props.onValueChange?.(range)
    } else {
      setStored(date)
      props.onValueChange?.(date)
    }
    setDraft(undefined)
    setError(undefined)
    setAnchor(undefined)
    setOpen(false)
    return true
  }
  function commit(index: number) {
    if (draft?.index !== index) return
    const date = parse(draft.text, system)
    if (!date || !choose(date, index)) setError(index)
  }
  const { year, month } = toHijri(cursor)
  const rows =
    system === "gregory"
      ? gregorianGrid(cursor, weekStartsOn)
      : hijriMonthGrid(year, month, weekStartsOn)
  const title = display(cursor, system, { month: "long", year: "numeric" })
  const adjacent = (amount: number) => clamp(shift(cursor, amount, system))
  function page(event: KeyboardEvent) {
    if (event.key !== "PageUp" && event.key !== "PageDown") return
    event.preventDefault()
    event.stopPropagation()
    move(
      adjacent((event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1))
    )
  }
  const shown = anchor ? [anchor] : dates
  // The SDK owns focus and key handling. Its multiple mode exposes selected
  // cells while our range can start and end in different Gregorian months.
  const selectedDays = rows
    .flat()
    .filter(
      (date): date is string =>
        !!date &&
        (shown.includes(date) ||
          (shown.length === 2 && date > shown[0] && date < shown[1]))
    )
  function pick(next: string | string[] | null) {
    if (!Array.isArray(next)) return
    const date =
      next.find((d) => !selectedDays.includes(d)) ??
      selectedDays.find((d) => !next.includes(d))
    if (date && !choose(date)) setError(0)
  }
  return (
    <div dir="rtl" className="grid min-w-0 gap-1">
      <div className="flex items-end gap-2">
        {(props.mode === "range"
          ? [labels.start, labels.end]
          : [labels.date]
        ).map((label, i) => {
          const inputDate = anchor
            ? i === anchorIndex
              ? anchor
              : undefined
            : dates[i]
          return (
            <label key={i} className="grid min-w-0 flex-1 gap-1 text-sm">
              <span>
                {label} ({labels[system]})
              </span>
              <Input
                dir="ltr"
                className="border-muted-foreground text-center focus-visible:outline-2 focus-visible:outline-ring"
                placeholder={labels.pattern}
                aria-invalid={error === i}
                value={
                  draft?.index === i
                    ? draft.text
                    : inputDate
                      ? numeric(inputDate)
                      : ""
                }
                onChange={(e) => {
                  setDraft({ index: i, text: e.target.value })
                  setError(undefined)
                }}
                onBlur={() => commit(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    commit(i)
                  }
                  if (e.key === "Escape") {
                    setDraft(undefined)
                    setError(undefined)
                  }
                }}
              />
            </label>
          )
        })}
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (next) setPosition(clamp(anchor ?? dates[0] ?? today))
          }}
        >
          <PopoverTrigger
            aria-label={labels.open}
            className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <CalendarDays size={17} />
          </PopoverTrigger>
          <PopoverContent
            dir="rtl"
            aria-label={labels.open}
            initialFocus={() => cell.current}
            sideOffset={6}
            collisionPadding={8}
            className="z-50 grid max-h-[85dvh] w-80 max-w-[calc(100vw-1rem)] gap-2 overflow-auto rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg"
          >
            <div className="flex items-center justify-between">
              {[-1, 1].map((n) => (
                <Button
                  key={n}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={n < 0 ? labels.previous : labels.next}
                  className={n > 0 ? "order-last" : ""}
                  disabled={rows.flat().includes(adjacent(n))}
                  onClick={() => setPosition(adjacent(n))}
                >
                  {n < 0 ? <ChevronRight /> : <ChevronLeft />}
                </Button>
              ))}
              <strong aria-live="polite">{title}</strong>
            </div>
            <Calendar
              dir="rtl"
              locale={locale}
              month={cursor.slice(0, 7)}
              weekStartsOn={weekStartsOn}
              min={min}
              max={max}
              today={today}
              unavailable={props.disabled}
              mode="multiple"
              value={selectedDays}
              onFocusedChange={move}
              onValueChange={pick}
            >
              <table
                role="grid"
                aria-label={title}
                aria-multiselectable={props.mode === "range"}
                className="w-full table-fixed text-center text-sm"
                onKeyDownCapture={page}
              >
                <thead>
                  <tr>
                    {rows[0].map((_, i) => {
                      const date = rows[2][i]!
                      return (
                        <th
                          key={i}
                          scope="col"
                          aria-label={display(date, system, {
                            weekday: "long",
                          })}
                          className="h-8 font-normal text-muted-foreground"
                        >
                          {display(date, system, { weekday: "narrow" })}
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((date, i) => {
                        if (
                          !date ||
                          date < hijriBounds.min ||
                          date > hijriBounds.max
                        )
                          return <td key={i} />
                        const selected = shown.includes(date)
                        const middle =
                          shown.length === 2 &&
                          date > shown[0] &&
                          date < shown[1]
                        const weekendDay = weekend.includes(
                          (weekStartsOn + i) % 7
                        )
                        return (
                          <CalendarDay
                            key={date}
                            value={date}
                            ref={date === cursor ? cell : null}
                            tabIndex={date === cursor ? 0 : -1}
                            aria-selected={selected || middle}
                            aria-label={
                              display(date, system) +
                              "، " +
                              display(date, other)
                            }
                            className={`h-10 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current aria-disabled:cursor-default aria-disabled:opacity-45 ${date === today ? "underline underline-offset-4" : ""} ${selected ? "bg-primary font-bold text-primary-foreground" : middle ? "bg-accent text-accent-foreground" : weekendDay ? "bg-muted font-bold hover:bg-accent" : "hover:bg-accent"}`}
                          >
                            {formatNumber(
                              system === "gregory"
                                ? new Date(date).getUTCDate()
                                : toHijri(date).day,
                              digits
                            )}
                          </CalendarDay>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Calendar>
            <div className="flex items-center justify-between border-t pt-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={blocked(today)}
                onClick={() => {
                  if (!choose(today)) setError(0)
                }}
              >
                {labels.today}
              </Button>
              <span className="text-xs">
                {display(cursor, other, { dateStyle: "long" })}
              </span>
              {props.showCalendarToggle !== false && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setOverride({ base, system: other })
                    setDraft(undefined)
                    setError(undefined)
                  }}
                >
                  {labels[other]}
                </Button>
              )}
            </div>
            {error !== undefined && <span role="alert">{labels.invalid}</span>}
          </PopoverContent>
        </Popover>
      </div>
      <span className="text-sm text-muted-foreground" aria-live="polite">
        {shown.map((d) => display(d, other, { dateStyle: "long" })).join(" – ")}
      </span>
      {!open && error !== undefined && (
        <span role="alert">{labels.invalid}</span>
      )}
    </div>
  )
}
