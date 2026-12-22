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

/*
 * Row virtualization with @ui-sdk/core's createVirtualizer. The table keeps
 * its semantic <table>: visible rows render between two spacer rows, so
 * the sticky header, pinned columns and the Calculate row work as before.
 *
 * The root owns the virtualizer (to be able to scroll to a cell), while only
 * the rows subscribe to it: scrolling re-renders the body, not headers and Calculate.
 */

import {
  createVirtualizer,
  type Virtualizer,
  type VirtualItem,
} from "@ui-sdk/core"
import {
  memo,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { prefersTouch } from "./hooks"

/*
 * Before the viewport is measured (on the server, on reload and during hydration)
 * the virtualizer has no rows. Then the first rows are drawn, enough for a tall
 * screen, so the page arrives complete from the server instead of as an empty table.
 */
const FIRST_ROWS = 40
const ROW_HEIGHT = 32
function firstRows(count: number): VirtualItem[] {
  return Array.from({ length: Math.min(count, FIRST_ROWS) }, (_, index) => ({
    index,
    key: String(index),
    start: index * ROW_HEIGHT,
    size: ROW_HEIGHT,
  }))
}

export function useRowVirtualizer({
  count,
  keepIndex,
}: {
  count: number
  /** The row that holds focus, so it does not disappear when scrolled out of view. */
  keepIndex: number | null
}) {
  const [inst] = useState(() => {
    // Latest values are held in the factory's own closure; update() writes them from effects.
    let latest = { count, keep: keepIndex }
    // Read once: estimate() is called for every row.
    const rowHeight = prefersTouch() ? 44 : ROW_HEIGHT
    let viewport: HTMLElement | null = null
    const virtual = createVirtualizer({
      count: () => latest.count,
      // Fixed rows: 32px (44px on touch), grid line included; no measuring needed.
      estimate: () => rowHeight,
      overscan: 6,
      keep: () => (latest.keep === null ? [] : [latest.keep]),
    })
    return {
      virtual,
      connect(el: HTMLElement | null) {
        viewport = el
        if (!el) return
        const disconnect = virtual.connect(el)
        return () => {
          viewport = null
          disconnect()
        }
      },
      visible: {
        subscribe(listener: () => void) {
          const el = viewport
          el?.addEventListener("scroll", listener)
          const off = virtual.subscribe(listener)
          return () => {
            el?.removeEventListener("scroll", listener)
            off()
          }
        },
        entry(active: number) {
          if (!viewport) return 0
          const first = Math.ceil(viewport.scrollTop / rowHeight)
          const end =
            Math.floor(
              (viewport.scrollTop + viewport.clientHeight) / rowHeight
            ) - 1
          return active >= first && active < end
            ? active
            : Math.min(first, latest.count - 1)
        },
      },
      update: (next: { count: number; keep: number | null }) => {
        const counted = next.count !== latest.count
        latest = next
        if (counted) virtual.refresh()
      },
    }
  })

  useEffect(() => {
    inst.update({ count, keep: keepIndex })
  }, [inst, count, keepIndex])

  return inst
}

/** Renders only the visible rows, with spacer rows above and below. */
const VirtualRow = memo(function VirtualRow({
  render,
  entry,
  index,
}: {
  entry: boolean
  render: (index: number, entry: boolean) => ReactNode
  index: number
}) {
  return render(index, entry)
})

export function VirtualRows({
  virtual,
  count,
  span,
  visible,
  activeIndex,
  renderRow,
}: {
  virtual: Virtualizer
  /** Number of rows, for the first rows before the viewport is measured. */
  count: number
  span: number
  visible: ReturnType<typeof useRowVirtualizer>["visible"]
  activeIndex: number
  renderRow: (index: number, entry: boolean) => ReactNode
}) {
  const entry = useSyncExternalStore(
    visible.subscribe,
    () => visible.entry(activeIndex),
    () => 0
  )
  const measured = useSyncExternalStore(
    virtual.subscribe,
    virtual.items,
    () => null
  )
  const fallback = useMemo(() => firstRows(count), [count])
  // An empty list of rows to show means "not measured yet", not "no rows".
  const unmeasured = !measured || (measured.length === 0 && count > 0)
  const items = unmeasured ? fallback : measured
  const first = items[0]
  const last = items.at(-1)
  const top = first ? first.start : 0
  const bottom = unmeasured
    ? 0
    : last
      ? Math.max(0, virtual.size() - (last.start + last.size))
      : 0
  return (
    <>
      {top > 0 && (
        <tr aria-hidden="true" className="rec-spacer">
          <td colSpan={span} style={{ height: top }} aria-hidden="true" />
        </tr>
      )}
      {items.map((item, i) => {
        // A focused row can remain mounted outside the scrolling range.
        const gap = i ? item.start - items[i - 1].start - items[i - 1].size : 0
        const row = (
          <VirtualRow
            entry={item.index === entry}
            key={item.index}
            render={renderRow}
            index={item.index}
          />
        )
        return gap > 0
          ? [
              <tr
                key={"gap" + item.index}
                aria-hidden="true"
                className="rec-spacer"
              >
                <td colSpan={span} style={{ height: gap }} />
              </tr>,
              row,
            ]
          : row
      })}
      {bottom > 0 && (
        <tr aria-hidden="true" className="rec-spacer">
          <td colSpan={span} style={{ height: bottom }} aria-hidden="true" />
        </tr>
      )}
    </>
  )
}
