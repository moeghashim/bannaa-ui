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
import { formatNumber } from "@/lib/arabic"
import { useLabels } from "./labels"

/*
 * Column header: grab handle to move the column, menu (sort, filter,
 * move, hide + the column's own options) and an optional extra such as ▶.
 */

import {
  ChevronDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronUpIcon,
  XIcon,
  GripVerticalIcon,
  ListFilterIcon,
  EyeOffIcon,
} from "lucide-react"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu"
import { useCallback, type KeyboardEvent, type PointerEvent } from "react"

import { cx, isNum } from "./logic"
import { Icon } from "./parts"
import type { RecordColumn, SortState } from "./types"

export type HeaderAction =
  "asc" | "desc" | "clear-sort" | "filter" | "hide" | "previous" | "next"

export function HeaderCell<T>({
  column: c,
  pinned,
  index,
  last,
  sort,
  grabbed,
  dragging,
  instructionsId,
  bind,
  onAction,
  onGripPointerDown,
  onGripKeyDown,
}: {
  column: RecordColumn<T>
  /** The title column: cannot be moved or hidden. */
  pinned: boolean
  /** Position among the movable columns (0 = right after the title). */
  index: number
  last: boolean
  sort: SortState
  grabbed: boolean
  dragging: boolean
  instructionsId: string
  bind?: (el: HTMLTableCellElement, key: string) => () => void
  onAction: (action: HeaderAction) => void
  onGripPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void
  onGripKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void
}) {
  const l = useLabels()
  // Keep the SDK binding alive while React restores focus after moving the header.
  const thRef = useCallback(
    (el: HTMLTableCellElement | null) => (el ? bind?.(el, c.id) : undefined),
    [bind, c.id]
  )
  const sorted = sort?.columnId === c.id ? sort.direction : null
  return (
    <th
      ref={thRef}
      data-th={c.id}
      data-grabbed={grabbed ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      className={cx("rec-th", pinned && "rec-sticky")}
      style={pinned ? { insetInlineStart: 32 } : undefined}
      aria-sort={
        sorted === "asc"
          ? "ascending"
          : sorted === "desc"
            ? "descending"
            : undefined
      }
    >
      <span className="rec-th-inner">
        {!pinned && (
          <button
            type="button"
            className="rec-grip"
            aria-label={`${l.move} ${c.header}`}
            aria-roledescription={l.movable}
            aria-describedby={instructionsId}
            aria-pressed={grabbed}
            onPointerDown={onGripPointerDown}
            onKeyDown={onGripKeyDown}
          >
            <Icon icon={GripVerticalIcon} size={12} />
          </button>
        )}
        <Menu onAction={(v) => onAction(v as HeaderAction)}>
          <MenuTrigger className={cx("rec-th-btn", isNum(c.type) && "rec-num")}>
            {c.icon && <Icon icon={c.icon} className="rec-th-icon" />}
            <span className="rec-trunc">{c.header}</span>
            {sorted && (
              <Icon
                icon={sorted === "asc" ? ChevronUpIcon : ChevronDownIcon}
                size={12}
              />
            )}
          </MenuTrigger>
          <MenuContent className="rec-pop" align="start" sideOffset={2}>
            <MenuGroup>
              <MenuGroupLabel className="rec-label">{c.header}</MenuGroupLabel>
              <MenuItem value="asc" className="rec-item">
                <Icon icon={ChevronUpIcon} className="rec-item-icon" />
                {l.asc}
              </MenuItem>
              <MenuItem value="desc" className="rec-item">
                <Icon icon={ChevronDownIcon} className="rec-item-icon" />
                {l.desc}
              </MenuItem>
              {sorted && (
                <MenuItem value="clear-sort" className="rec-item">
                  <Icon icon={XIcon} className="rec-item-icon" />
                  {l.clearSort}
                </MenuItem>
              )}
              {c.filterable !== false && (
                <MenuItem value="filter" className="rec-item">
                  <Icon icon={ListFilterIcon} className="rec-item-icon" />
                  {l.filter}
                </MenuItem>
              )}
            </MenuGroup>
            <MenuSeparator className="rec-sep" />
            <MenuItem
              value="previous"
              className="rec-item"
              disabled={pinned || index === 0}
            >
              <Icon
                icon={ArrowLeftIcon}
                className="rec-item-icon rec-direction"
              />
              {l.previous}
            </MenuItem>
            <MenuItem
              value="next"
              className="rec-item"
              disabled={pinned || last}
            >
              <Icon
                icon={ArrowRightIcon}
                className="rec-item-icon rec-direction"
              />
              {l.next}
            </MenuItem>
            <MenuItem value="hide" className="rec-item" disabled={pinned}>
              <Icon icon={EyeOffIcon} className="rec-item-icon" />
              {l.hide}
            </MenuItem>
            {c.menuItems && (
              <>
                <MenuSeparator className="rec-sep" />
                {c.menuItems}
              </>
            )}
          </MenuContent>
        </Menu>
        {c.headerAddon}
      </span>
    </th>
  )
}

/** "Hidden columns (n)": shows them again. */
export function HiddenColumnsMenu<T>({
  columns,
  onShow,
}: {
  columns: RecordColumn<T>[]
  onShow: (id: string) => void
}) {
  const l = useLabels()
  const count = formatNumber(columns.length, useBannaa().digits)
  if (!columns.length) return null
  return (
    <Menu onAction={(id) => onShow(id)}>
      <MenuTrigger
        className="rec-th-btn rec-hidden-btn"
        aria-label={`${l.hidden} (${count})`}
      >
        <Icon icon={EyeOffIcon} />
        {count}
      </MenuTrigger>
      <MenuContent className="rec-pop" align="end" sideOffset={2}>
        <MenuGroup>
          <MenuGroupLabel className="rec-label">
            {l.hidden} ({count})
          </MenuGroupLabel>
          {columns.map((h) => (
            <MenuItem key={h.id} value={h.id} className="rec-item">
              {h.icon && <Icon icon={h.icon} className="rec-item-icon" />}
              {h.header}
              <span className="rec-item-ind rec-muted">{l.show}</span>
            </MenuItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}
