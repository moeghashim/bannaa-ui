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
import { useBannaa } from "@/components/bannaa"
import { plural, fold, formatDate, formatNumber } from "@/lib/arabic"
import { TableLocale, arabicLabels, useLabels } from "./labels"

/*
 * DataTable: table for records (companies, spreadsheet rows).
 *
 *   <DataTable data={rows} getRowId={(r) => r.id} columns={columns} onRowOpen={open}>
 *     <DataTable.Toolbar>…</DataTable.Toolbar>
 *     <DataTable.HeaderExtra>{(columnId) => <Coverage … />}</DataTable.HeaderExtra>
 *     <DataTable.Footer>+ Add rows</DataTable.Footer>
 *   </DataTable>
 *
 * Columns are data. The first column is the record's title and stays fixed; the others can
 * be dragged, moved from the menu or with the keyboard (reorder.ts). Order, hidden
 * columns, sorting and filters are the table's state, controlled or uncontrolled.
 * Rows are virtualized (virtual.ts) inside a real <table role="grid">.
 */

import { ChevronDownIcon, PencilIcon } from "lucide-react"
import {
  createPopoverController,
  Popover,
  PopoverContent,
} from "@ui-sdk/react/popover"
import { Menu, MenuContent, MenuContextTrigger } from "@ui-sdk/react/menu"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import {
  Children,
  isValidElement,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react"

import { prefersTouch, useControllableState } from "./hooks"

import { OptionPicker } from "./option-picker"

export type { TableLabels } from "./labels"
import "./record-table.css"
import { useDragSelect } from "./drag-select"
import { ColumnMenu, FilterBar, FilterEditor } from "./filters"
import { AggregateRow } from "./footer"
import { HeaderCell, HiddenColumnsMenu, type HeaderAction } from "./header"
import {
  collator,
  cx,
  isEmpty,
  isNum,
  kindOf,
  matches,
  textEditable,
  valueless,
} from "./logic"
import { DefaultCell, Icon, RowCheck, TextEditor } from "./parts"
import { useColumnReorder } from "./reorder"
import type {
  CellValue,
  Aggregate,
  CellRef,
  ColumnFilter,
  RecordColumn,
  DataTableProps,
  RowMenuTarget,
  SortState,
} from "./types"
import { useRowVirtualizer, VirtualRows } from "./virtual"

export type * from "./types"
export { inputPropsFor } from "./logic"

/* ───────────── slots ───────────── */

function Toolbar({ children }: { children: ReactNode }) {
  return <>{children}</>
}
/** Extra row under the column headers; children receives the column id and returns the cell content. */
const HeaderExtra: (props: {
  children: (columnId: string) => ReactNode
}) => null = () => null
function Footer({ children }: { children: ReactNode }) {
  return <>{children}</>
}

/* ───────────── root ───────────── */

type Editing = { rowId: string; columnId: string; initial: string }

function DataTableRoot<T>({
  data,
  getRowId,
  columns: allColumns,
  columnOrder: orderProp,
  defaultColumnOrder,
  onColumnOrderChange,
  hiddenColumns: hiddenProp,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  filterBar = true,
  onBulkEdit,
  bulkActions,
  filters: filtersProp,
  defaultFilters = [],
  onFiltersChange,
  selection: selectionProp,
  defaultSelection = [],
  onSelectionChange,
  activeCell: activeProp,
  defaultActiveCell = null,
  onActiveCellChange,
  onCellCommit,
  onRowOpen,
  onCellOpen,
  openRowId,
  rowMenu,
  empty,
  onColumnFilter,
  cellStatus,
  addColumn,
  className,
  "aria-label": ariaLabel,
  query = "",
  children,
}: DataTableProps<T>) {
  const l = useLabels(),
    { digits, calendar } = useBannaa()
  const number = (n: number) => formatNumber(n, digits)
  function display(col: RecordColumn<T>, v: CellValue) {
    if (isEmpty(v)) return l.blank
    if (typeof v === "boolean") return v ? l.yes : l.no
    if (
      col.type === "date" &&
      ((typeof v === "number" && Number.isFinite(v)) ||
        (typeof v === "string" && Number.isFinite(Date.parse(v))))
    )
      return formatDate(
        typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)
          ? v.slice(0, 10)
          : v,
        digits,
        calendar
      )
    if (typeof v === "number") return col.format?.(v) ?? number(v)
    return col.options?.find((o) => o.value === v)?.label ?? String(v)
  }
  const [committedSelection, setSelection] = useControllableState({
    value: selectionProp,
    defaultValue: defaultSelection,
    onChange: onSelectionChange,
  })
  // While dragging to select, the selection is shown only here in the table. The parent
  // gets the final selection on release, so it does not re-render
  // for every row the pointer passes.
  const [dragSelection, setDragSelection] = useState<string[] | null>(null)
  const selection = dragSelection ?? committedSelection
  const [active, setActive] = useControllableState<CellRef | null>({
    value: activeProp,
    defaultValue: defaultActiveCell,
    onChange: onActiveCellChange,
  })
  const [order, setOrder] = useControllableState<string[]>({
    value: orderProp,
    defaultValue: defaultColumnOrder ?? allColumns.map((c) => c.id),
    onChange: onColumnOrderChange,
  })
  const [hidden, setHidden] = useControllableState<string[]>({
    value: hiddenProp,
    defaultValue: defaultHiddenColumns,
    onChange: onHiddenColumnsChange,
  })
  const [sort, setSort] = useControllableState<SortState>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
  })
  const [filters, setFilters] = useControllableState<ColumnFilter[]>({
    value: filtersProp,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  })
  const [editing, setEditing] = useState<Editing | null>(null)
  const [aggs, setAggs] = useState<Record<string, Aggregate>>({})
  const [filterPop] = useState(() =>
    createPopoverController<{
      columnId: string
      filterId?: string
      bulk?: boolean
    }>()
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const instructionsId = useId()

  /* ── columns ── */

  const pinned = allColumns[0]
  const fullOrder = [
    ...order.filter((id) => allColumns.some((c) => c.id === id)),
    ...allColumns.map((c) => c.id).filter((id) => !order.includes(id)),
  ].filter((id) => id !== pinned?.id)
  const movable = fullOrder.filter((id) => !hidden.includes(id))
  const byId = (id: string) => allColumns.find((c) => c.id === id)

  // New order for the visible ones; hidden ones keep their place.
  const commitVisible = (next: string[]) => {
    const queue = [...next]
    setOrder(
      fullOrder.map((id) => (hidden.includes(id) ? id : (queue.shift() ?? id)))
    )
  }
  const labels = Object.fromEntries(allColumns.map((c) => [c.id, c.header]))
  const {
    state: dragState,
    order: draftOrder,
    reorder,
  } = useColumnReorder({
    value: movable,
    labels,
    offset: pinned ? 1 : 0,
    onCommit: commitVisible,
  })
  const bindHeader = useCallback(
    (el: HTMLTableCellElement, key: string) =>
      reorder.bind(el, { key, props: {} }),
    [reorder]
  )
  const columns = [
    ...(pinned ? [pinned] : []),
    ...draftOrder.map(byId).filter((c): c is RecordColumn<T> => !!c),
  ]
  const hiddenCols = allColumns.filter(
    (c) => c !== pinned && hidden.includes(c.id)
  )

  const openFilter = (
    columnId: string,
    anchor: Element | null,
    filterId?: string,
    bulk = false
  ) => {
    requestAnimationFrame(() => {
      void filterPop.open({
        payload: { columnId, filterId, bulk },
        anchor: anchor ?? undefined,
      })
    })
  }

  const onHeaderAction = (c: RecordColumn<T>, action: HeaderAction) => {
    const i = movable.indexOf(c.id)
    if (action === "asc" || action === "desc")
      setSort({ columnId: c.id, direction: action })
    else if (action === "clear-sort") setSort(null)
    else if (action === "filter") {
      if (onColumnFilter?.(c.id)) return
      openFilter(
        c.id,
        rootRef.current?.querySelector(`[data-th="${c.id}"]`) ?? null
      )
    } else if (action === "hide") setHidden([...hidden, c.id])
    else if (action === "previous" && i > 0) reorder.move(c.id, i - 1)
    else if (action === "next" && i >= 0 && i < movable.length - 1)
      reorder.move(c.id, i + 1)
  }

  /* ── slots ── */

  const slots = Children.toArray(children).filter(
    isValidElement
  ) as ReactElement<{
    children: ReactNode | ((id: string) => ReactNode)
  }>[]
  const toolbar = slots.find((s) => s.type === Toolbar)
  const headerExtra = slots.find((s) => s.type === HeaderExtra)?.props
    .children as ((id: string) => ReactNode) | undefined
  const footer = slots.find((s) => s.type === Footer)

  /* ── rows ── */

  const rows = useMemo(() => {
    const live = filters.filter(
      (f) => valueless.has(f.operator) || f.value.trim()
    )
    const q = fold(query.trim())
    const searched = q
      ? data.filter((row) =>
          allColumns.some((col) => {
            const v = col.accessor(row)
            return fold(
              String(col.options?.find((o) => o.value === v)?.label ?? v ?? "")
            ).includes(q)
          })
        )
      : data
    const filtered = live.length
      ? searched.filter((r) =>
          live.every((f) => {
            const c = allColumns.find((x) => x.id === f.columnId)
            return c ? matches(r, c, f) : true
          })
        )
      : searched
    if (!sort) return filtered
    const col = allColumns.find((c) => c.id === sort.columnId)
    if (!col) return filtered
    const sign = sort.direction === "asc" ? 1 : -1
    const sortText = (value: CellValue) =>
      fold(col.options?.find((o) => o.value === value)?.label ?? String(value))
    return [...filtered].sort((a, b) => {
      const va = col.accessor(a)
      const vb = col.accessor(b)
      if (isEmpty(va) && isEmpty(vb)) return 0
      if (isEmpty(va)) return 1
      if (isEmpty(vb)) return -1
      if (typeof va === "number" && typeof vb === "number")
        return (va - vb) * sign
      return collator.compare(sortText(va), sortText(vb)) * sign
    })
  }, [data, allColumns, sort, filters, query])

  const ids = useMemo(() => rows.map(getRowId), [rows, getRowId])
  const rowIndex = useMemo(() => new Map(ids.map((id, i) => [id, i])), [ids])
  useLayoutEffect(() => {
    const current = committedSelection.filter((id) => rowIndex.has(id))
    if (current.length !== committedSelection.length) setSelection(current)
  }, [committedSelection, rowIndex, setSelection])
  const selSet = new Set(selection.filter((id) => rowIndex.has(id)))
  const bulkIds = [...selSet]
  const hasBulk = !!(bulkActions || onBulkEdit)
  const selecting = hasBulk && bulkIds.length > 0
  const count = plural(
    bulkIds.length,
    {
      zero: l.rowsZero,
      one: l.rowsOne,
      two: l.rowsTwo,
      few: l.rowsFew,
      many: l.rowsMany,
      other: l.rowsOther,
    },
    digits
  )
  const editorTitle = useId()
  const toolsId = useId()
  function focusTools() {
    requestAnimationFrame(() =>
      document
        .getElementById(toolsId)
        ?.querySelector<HTMLElement>(
          ".rec-tools:not([inert]) .rec-tool, .rec-filter-edit, .rec-th-btn"
        )
        ?.focus()
    )
  }
  function clearSelection() {
    setSelection([])
    focusTools()
  }
  function clearFilters() {
    setFilters([])
    focusTools()
  }
  const allOn =
    rows.length > 0 &&
    selection.length >= rows.length &&
    ids.every((id) => selSet.has(id))
  const someOn = selection.length > 0 && ids.some((id) => selSet.has(id))

  /* ── drag to select, right-click menu ── */

  const dragSelect = useDragSelect({
    ids: () => ids,
    selection: () => selection,
    setSelection,
    preview: setDragSelection,
    viewport: () => rootRef.current?.querySelector(".rec-viewport") ?? null,
  })

  const [menuTarget, setMenuTarget] = useState<RowMenuTarget | null>(null)
  const targetFor = (rowId: string, columnId: string | null) => ({
    rowId,
    columnId,
    rowIds: selSet.has(rowId) ? ids.filter((id) => selSet.has(id)) : [rowId],
  })
  // Find the row under the pointer before the menu opens. Outside the rows (header row,
  // empty area) the browser keeps its own menu.
  const onContextMenuCapture = (e: ReactMouseEvent) => {
    const el = e.target instanceof Element ? e.target : null
    const tr = el?.closest<HTMLElement>("tr[data-row-id]")
    if (!tr?.dataset.rowId || el?.closest("input, textarea")) {
      e.stopPropagation()
      return
    }
    const col = el?.closest<HTMLElement>("[data-col]")?.dataset.col ?? null
    setMenuTarget(targetFor(tr.dataset.rowId, col))
  }
  // Shift+F10 and the menu key: the menu for the focused cell.
  const onKeyDownCapture = (e: KeyboardEvent) => {
    if (!((e.shiftKey && e.key === "F10") || e.key === "ContextMenu")) return
    if (!active) {
      e.stopPropagation()
      return
    }
    setMenuTarget(targetFor(active.rowId, active.columnId))
  }
  const aIdx = active
    ? {
        r: rowIndex.get(active.rowId) ?? -1,
        c: columns.findIndex((c) => c.id === active.columnId),
      }
    : null

  const { virtual, connect, visible } = useRowVirtualizer({
    count: rows.length,
    keepIndex: aIdx && aIdx.r >= 0 ? aIdx.r : null,
  })

  // Resolve the destination after the parent applies the edit and sorting runs.
  const pendingFocus = useRef<CellRef | null>(null)
  const focusCell = (r: number, c: number) => {
    const rowId = ids[Math.max(0, Math.min(r, ids.length - 1))]
    const col = columns[Math.max(0, Math.min(c, columns.length - 1))]
    if (rowId === undefined || !col) return
    const target = { rowId, columnId: col.id }
    pendingFocus.current = target
    setActive(target)
  }
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target || editing) return
    const r = rowIndex.get(target.rowId)
    const c = columns.findIndex((col) => col.id === target.columnId)
    if (r === undefined || c < 0) {
      pendingFocus.current = null
      return
    }
    virtual.scrollToIndex(r)
    const frame = requestAnimationFrame(() => {
      pendingFocus.current = null
      const cell = rootRef.current?.querySelector<HTMLElement>(
        `[data-cell="${r}:${c}"]`
      )
      cell?.focus({ preventScroll: true })
      cell?.scrollIntoView({ inline: "nearest", block: "nearest" })
    })
    return () => cancelAnimationFrame(frame)
  })

  const startEdit = (row: T, col: RecordColumn<T>, init?: string) => {
    const rowId = getRowId(row)
    if (!col.editable) {
      onCellOpen?.(rowId, col.id)
      return
    }
    if (col.type === "boolean") {
      onCellCommit?.(rowId, col.id, !col.accessor(row))
      return
    }
    const v = col.accessor(row)
    pendingFocus.current = null
    setEditing({
      rowId,
      columnId: col.id,
      initial:
        init ??
        (isEmpty(v)
          ? ""
          : typeof v === "number"
            ? formatNumber(v, digits, {
                useGrouping: false,
                maximumFractionDigits: 20,
              })
            : String(v)),
    })
  }

  const onCellKey = (
    e: KeyboardEvent,
    row: T,
    col: RecordColumn<T>,
    r: number,
    c: number
  ) => {
    const k = e.key
    const step = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1
    if (k === "ArrowDown") focusCell(r + 1, c)
    else if (k === "ArrowUp") focusCell(r - 1, c)
    else if (k === "ArrowLeft") focusCell(r, c - step)
    else if (k === "ArrowRight") focusCell(r, c + step)
    else if (k === "Home") focusCell(r, 0)
    else if (k === "End") focusCell(r, columns.length - 1)
    else if (k === "Enter" && c === 0 && onRowOpen) onRowOpen(getRowId(row))
    else if (
      k === "Enter" ||
      k === "F2" ||
      (k === " " && col.type === "boolean")
    )
      startEdit(row, col)
    else if (
      k.length === 1 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      col.editable &&
      textEditable(col.type)
    )
      startEdit(row, col, k)
    else return
    e.preventDefault()
  }

  const trailing = !!addColumn || hiddenCols.length > 0
  const trailingWidth = (addColumn ? 160 : 0) + (hiddenCols.length ? 52 : 0)
  const total =
    32 +
    columns.reduce((s, c) => s + (c.width ?? 150), 0) +
    (trailing ? trailingWidth : 0)
  const span = columns.length + 2 + (trailing ? 1 : 0)
  const grabbedKey = dragState.moving?.key ?? null

  const scrollArea = (
    <ScrollArea className="rec-scroll">
      <ScrollAreaViewport
        className="rec-viewport"
        style={{
          scrollPaddingInlineStart: 32 + (columns[0]?.width ?? 150),
          scrollPaddingBlock: 34,
        }}
        ref={connect}
      >
        <ScrollAreaContent>
          <table
            // The grid is interactive (arrow keys, editing): role="grid" on a real table.
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
            role="grid"
            aria-label={ariaLabel ?? l.records}
            aria-rowcount={
              rows.length + 2 + Number(!!headerExtra) + Number(!!footer)
            }
            aria-colcount={columns.length + 1}
            className="rec-table"
            style={{ width: total }}
          >
            <colgroup>
              <col style={{ width: 32 }} />
              {columns.map((c) => (
                <col
                  key={c.id}
                  style={{ width: c.grow ? undefined : (c.width ?? 150) }}
                />
              ))}
              {trailing && <col style={{ width: trailingWidth }} />}
              <col
                style={{ width: columns.some((c) => c.grow) ? 0 : undefined }}
              />
            </colgroup>
            <thead>
              <tr aria-rowindex={1}>
                <th
                  className="rec-th rec-sticky"
                  style={{ insetInlineStart: 0 }}
                >
                  <span className="rec-checkcell">
                    <RowCheck
                      checked={allOn ? true : someOn ? "indeterminate" : false}
                      label={l.selectAll}
                      onChange={(on) => setSelection(on ? [...ids] : [])}
                    />
                  </span>
                </th>
                {columns.map((c, ci) => {
                  const isPinned = ci === 0
                  const mi = ci - 1
                  return (
                    <HeaderCell
                      key={c.id}
                      column={c}
                      pinned={isPinned}
                      index={mi}
                      last={mi === columns.length - 2}
                      sort={sort}
                      grabbed={!isPinned && reorder.moving(dragState, c.id)}
                      dragging={!isPinned && reorder.dragging(dragState, c.id)}
                      instructionsId={instructionsId}
                      bind={isPinned ? undefined : bindHeader}
                      onAction={(a) => onHeaderAction(c, a)}
                      onGripPointerDown={(e) =>
                        reorder.pointerdown(e.nativeEvent, c.id)
                      }
                      onGripKeyDown={(e) => {
                        if (reorder.keydown(e.nativeEvent, c.id))
                          e.preventDefault()
                      }}
                    />
                  )
                })}
                {trailing && (
                  <th className="rec-th" aria-label={l.columns}>
                    <span className="rec-th-inner">
                      {addColumn}
                      <HiddenColumnsMenu
                        columns={hiddenCols}
                        onShow={(id) =>
                          setHidden(hidden.filter((h) => h !== id))
                        }
                      />
                    </span>
                  </th>
                )}
                <th className="rec-th rec-fill" aria-hidden="true" />
              </tr>
              {headerExtra && (
                <tr className="rec-extra">
                  <th
                    className="rec-extra-cell rec-sticky"
                    style={{ insetInlineStart: 0 }}
                    aria-hidden="true"
                  />
                  {columns.map((c, ci) => (
                    <th
                      key={c.id}
                      className={cx("rec-extra-cell", ci === 0 && "rec-sticky")}
                      style={ci === 0 ? { insetInlineStart: 32 } : undefined}
                    >
                      {headerExtra(c.id)}
                    </th>
                  ))}
                  {trailing && (
                    <th className="rec-extra-cell" aria-hidden="true" />
                  )}
                  <th className="rec-extra-cell rec-fill" aria-hidden="true" />
                </tr>
              )}
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr className="rec-emptyrow">
                  <td colSpan={span} className="rec-emptycell">
                    {empty ?? <p className="rec-empty-title">{l.noRows}</p>}
                    {!!filters.length && (
                      <button
                        type="button"
                        className="rec-tool"
                        onClick={clearFilters}
                      >
                        {l.reset}
                      </button>
                    )}
                  </td>
                </tr>
              )}
              <VirtualRows
                virtual={virtual}
                count={rows.length}
                span={span}
                visible={visible}
                activeIndex={aIdx && aIdx.c >= 0 ? aIdx.r : -1}
                renderRow={(ri, entry) => {
                  const row = rows[ri]
                  if (row === undefined) return null
                  const rowId = getRowId(row)
                  const sel = selSet.has(rowId)
                  return (
                    <tr
                      key={rowId}
                      data-ri={ri}
                      data-row-id={rowId}
                      data-ctx={
                        menuTarget?.rowIds.includes(rowId) ? "" : undefined
                      }
                      aria-rowindex={ri + 2 + Number(!!headerExtra)}
                      aria-selected={sel}
                      className="rec-tr"
                      data-selected={sel ? "" : undefined}
                      data-open={openRowId === rowId ? "" : undefined}
                    >
                      <td
                        className="rec-td rec-sticky rec-checktd"
                        style={{ insetInlineStart: 0 }}
                        onPointerDown={(e) => dragSelect.onPointerDown(e, ri)}
                      >
                        <span className="rec-checkcell">
                          <RowCheck
                            checked={sel}
                            label={`${l.selectRow} ${number(ri + 1)}`}
                            onChange={(on) =>
                              setSelection((s) =>
                                on
                                  ? [...s, rowId]
                                  : s.filter((x) => x !== rowId)
                              )
                            }
                          />
                        </span>
                      </td>
                      {columns.map((col, ci) => {
                        const isActive = aIdx?.r === ri && aIdx?.c === ci
                        const isEditing =
                          editing?.rowId === rowId &&
                          editing.columnId === col.id
                        const tabbable =
                          entry &&
                          (aIdx?.r === ri && aIdx.c >= 0 ? isActive : ci === 0)
                        const v = col.accessor(row)
                        const text = display(col, v)
                        return (
                          <td
                            key={col.id}
                            data-col={col.id}
                            aria-colindex={ci + 2}
                            aria-selected={isActive}
                            className={cx("rec-td", ci === 0 && "rec-sticky")}
                            style={
                              ci === 0 ? { insetInlineStart: 32 } : undefined
                            }
                            data-active={
                              isActive && !isEditing ? "" : undefined
                            }
                            data-editing={isEditing ? "" : undefined}
                            data-col-grabbed={
                              grabbedKey === col.id ? "" : undefined
                            }
                          >
                            <button
                              type="button"
                              className="rec-cellbtn"
                              data-cell={`${ri}:${ci}`}
                              tabIndex={tabbable ? 0 : -1}
                              aria-label={`${col.header}: ${text}`}
                              onFocus={() => {
                                if (!isActive)
                                  setActive({ rowId, columnId: col.id })
                              }}
                              onClick={() => {
                                setActive({ rowId, columnId: col.id })
                                startEdit(row, col)
                              }}
                              onKeyDown={(e) => onCellKey(e, row, col, ri, ci)}
                            />
                            <div
                              className={cx(
                                "rec-cell",
                                isNum(col.type) && "rec-num"
                              )}
                            >
                              {ci === 0 && onRowOpen ? (
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  className="rec-title-chip"
                                  data-row-open={rowId}
                                  onClick={() => {
                                    setActive({ rowId, columnId: col.id })
                                    onRowOpen?.(rowId)
                                  }}
                                >
                                  <DefaultCell
                                    text={text}
                                    row={row}
                                    col={col}
                                  />
                                </button>
                              ) : (
                                <DefaultCell text={text} row={row} col={col} />
                              )}
                            </div>
                            {col.editable &&
                              !isEditing &&
                              col.type !== "boolean" && (
                                <span
                                  className="rec-edit-hint"
                                  aria-hidden="true"
                                >
                                  <Icon
                                    icon={
                                      col.options ? ChevronDownIcon : PencilIcon
                                    }
                                    size={12}
                                  />
                                </span>
                              )}
                            {cellStatus?.[`${rowId}:${col.id}`] &&
                              !isEditing && (
                                <span
                                  className="rec-save"
                                  data-state={cellStatus[`${rowId}:${col.id}`]}
                                  aria-hidden="true"
                                >
                                  {cellStatus[`${rowId}:${col.id}`] ===
                                    "saved" && (
                                    <svg
                                      viewBox="0 0 12 12"
                                      width="11"
                                      height="11"
                                    >
                                      <path
                                        d="M2.4 6.3 4.9 8.7 9.6 3.5"
                                        pathLength={1}
                                      />
                                    </svg>
                                  )}
                                </span>
                              )}
                            {isEditing &&
                              (col.options ? (
                                <OptionPicker
                                  options={col.options}
                                  value={isEmpty(v) ? null : String(v)}
                                  variant={
                                    col.type === "person" ? "person" : "tag"
                                  }
                                  aria-label={col.header}
                                  onValueChange={(val) => {
                                    setEditing(null)
                                    onCellCommit?.(rowId, col.id, val)
                                    focusCell(ri, ci)
                                  }}
                                  onDismiss={() => {
                                    setEditing(null)
                                    focusCell(ri, ci)
                                  }}
                                />
                              ) : (
                                <TextEditor
                                  initial={editing.initial}
                                  kind={kindOf(col)}
                                  label={`${col.header} · ${number(ri + 1)}`}
                                  onDone={(val, move) => {
                                    setEditing(null)
                                    if (val !== null)
                                      onCellCommit?.(rowId, col.id, val)
                                    if (move !== "blur")
                                      focusCell(ri, ci + (move ?? 0))
                                  }}
                                />
                              ))}
                          </td>
                        )
                      })}
                      {trailing && <td className="rec-td" aria-hidden="true" />}
                      <td className="rec-td rec-fill" aria-hidden="true" />
                    </tr>
                  )
                }}
              />
              {footer && (
                <tr className="rec-addrow">
                  <td
                    className="rec-td rec-sticky"
                    style={{ insetInlineStart: 0 }}
                    aria-hidden="true"
                  />
                  <td
                    className="rec-td rec-sticky"
                    style={{ insetInlineStart: 32 }}
                  >
                    {footer}
                  </td>
                  <td
                    colSpan={columns.length + (trailing ? 1 : 0)}
                    className="rec-td rec-fill"
                    aria-hidden="true"
                  />
                </tr>
              )}
            </tbody>
            <AggregateRow
              columns={columns}
              rows={rows}
              aggs={aggs}
              trailing={trailing}
              onChange={(id, kind) => setAggs((m) => ({ ...m, [id]: kind }))}
            />
          </table>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical" className="rec-scrollbar">
        <ScrollAreaThumb className="rec-thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollbar orientation="horizontal" className="rec-scrollbar">
        <ScrollAreaThumb className="rec-thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner />
    </ScrollArea>
  )

  return (
    <div id={toolsId} ref={rootRef} className={cx("rec-root", className)}>
      {(filterBar || toolbar || filters.length > 0 || hasBulk) && (
        <div className="rec-filterbar">
          {(filterBar || toolbar || hasBulk) && (
            <div className="rec-tool-slot">
              <div className="rec-tools" inert={selecting}>
                {filterBar && (
                  <ColumnMenu
                    columns={allColumns.filter((c) => c.filterable !== false)}
                    onPick={(id, anchor) => {
                      if (!onColumnFilter?.(id)) openFilter(id, anchor)
                    }}
                  />
                )}
                {toolbar}
              </div>
              {selecting && (
                <div className="rec-tools rec-bulk">
                  <span role="status">
                    <span className="rec-selected-prefix">{l.selected} </span>
                    {count}
                  </span>
                  {onBulkEdit && (
                    <ColumnMenu
                      bulk
                      columns={allColumns.filter((c) => c.bulkEditable)}
                      onPick={(id, anchor) =>
                        openFilter(id, anchor, undefined, true)
                      }
                    />
                  )}
                  {bulkActions?.(bulkIds, clearSelection)}
                  <button
                    type="button"
                    className="rec-filter-clear"
                    onClick={clearSelection}
                  >
                    {l.deselect}
                  </button>
                </div>
              )}
            </div>
          )}
          <FilterBar
            display={display}
            filters={filters}
            columns={allColumns}
            onEdit={(f, anchor) => openFilter(f.columnId, anchor, f.id)}
            onRemove={(id) => {
              setFilters(filters.filter((x) => x.id !== id))
              focusTools()
            }}
            onClear={clearFilters}
          />
        </div>
      )}
      <Popover controller={filterPop}>
        <PopoverContent<{ columnId: string; filterId?: string; bulk?: boolean }>
          aria-labelledby={editorTitle}
          className="rec-pop rec-filter-pop"
          align="start"
          sideOffset={4}
          initialFocus={prefersTouch() ? "none" : "[data-autofocus], input"}
        >
          {(state) => {
            const p = state.payload
            const c = p
              ? allColumns.find((x) => x.id === p.columnId)
              : undefined
            if (!p || !c || (p.bulk && !selecting)) return null
            const existing = p.filterId
              ? filters.find((f) => f.id === p.filterId)
              : undefined
            return (
              <FilterEditor
                key={`${p.columnId}-${p.filterId ?? "ny"}`}
                column={c}
                titleId={editorTitle}
                initial={existing}
                bulk={p.bulk}
                submitLabel={p.bulk ? l.applyTo + " " + count : undefined}
                onApply={(op, value) => {
                  if (p.bulk) {
                    onBulkEdit?.(
                      bulkIds,
                      c.id,
                      c.type === "boolean" ? op === "isTrue" : value
                    )
                    filterPop.close()
                    clearSelection()
                    return
                  }
                  // Filters can be saved and restored, so check the ones in use.
                  let n = 0
                  while (filters.some((f) => f.id === `f-${c.id}-${n}`)) n++
                  const next: ColumnFilter = {
                    id: existing?.id ?? `f-${c.id}-${n}`,
                    columnId: c.id,
                    operator: op,
                    value,
                  }
                  setFilters(
                    existing
                      ? filters.map((f) => (f.id === existing.id ? next : f))
                      : [...filters, next]
                  )
                  filterPop.close()
                }}
              />
            )
          }}
        </PopoverContent>
      </Popover>
      <p id={instructionsId} className="sr-only">
        {l.instructions}
      </p>
      {rowMenu ? (
        <Menu
          onOpenChange={(open) => {
            if (!open) setMenuTarget(null)
          }}
        >
          <MenuContextTrigger
            className="rec-ctx"
            onContextMenuCapture={onContextMenuCapture}
            onKeyDownCapture={onKeyDownCapture}
          >
            {scrollArea}
          </MenuContextTrigger>
          <MenuContent className="rec-pop">
            {menuTarget && rowMenu(menuTarget)}
          </MenuContent>
        </Menu>
      ) : (
        scrollArea
      )}
    </div>
  )
}

function LocalTable<T>(props: DataTableProps<T>) {
  const labels = useMemo(
    () => ({ ...arabicLabels, ...props.labels }),
    [props.labels]
  )
  return (
    <TableLocale.Provider value={labels}>
      <DataTableRoot {...props} />
    </TableLocale.Provider>
  )
}
export const DataTable = Object.assign(LocalTable, {
  Toolbar,
  HeaderExtra,
  Footer,
})
