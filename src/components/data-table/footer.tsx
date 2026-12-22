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

import { useLabels } from "./labels"

/* Calculate row: one menu per column (count, empty, sums ...), computed over visible rows. */

import { ChevronDownIcon, CheckIcon } from "lucide-react"
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@ui-sdk/react/menu"

import { aggregate, cx, isNum } from "./logic"
import { Icon } from "./parts"
import type { Aggregate, RecordColumn } from "./types"

export function AggregateRow<T>({
  columns,
  rows,
  aggs,
  trailing,
  onChange,
}: {
  columns: RecordColumn<T>[]
  rows: T[]
  aggs: Record<string, Aggregate>
  trailing: boolean
  onChange: (columnId: string, kind: Aggregate) => void
}) {
  const l = useLabels(),
    { digits } = useBannaa()
  const aggLabel = { ...l, empty: l.countEmpty }
  return (
    <tfoot className="rec-foot">
      <tr>
        <td
          className="rec-td rec-sticky"
          style={{ insetInlineStart: 0 }}
          aria-hidden="true"
        />
        {columns.map((c, ci) => {
          const kind =
            aggs[c.id] ?? c.aggregate ?? (ci === 0 ? "count" : "none")
          const val = aggregate(kind, c, rows, digits)
          const opts: Aggregate[] = [
            "none",
            "count",
            "empty",
            "filled",
            "percentFilled",
            ...(isNum(c.type) ? (["sum", "avg", "min", "max"] as const) : []),
          ]
          return (
            <td
              key={c.id}
              className={cx("rec-td", ci === 0 && "rec-sticky")}
              style={ci === 0 ? { insetInlineStart: 32 } : undefined}
            >
              <Menu>
                <MenuTrigger
                  className={cx("rec-calc", isNum(c.type) && "rec-num")}
                  data-empty={val ? undefined : ""}
                  data-first={ci === 0 ? "" : undefined}
                >
                  {val ? (
                    <>
                      <span className="rec-trunc" title={aggLabel[kind]}>
                        {aggLabel[kind]}
                      </span>
                      <span className="rec-trunc rec-calc-val" title={val}>
                        {val}
                      </span>
                    </>
                  ) : (
                    <>
                      {l.calculate}
                      <Icon icon={ChevronDownIcon} size={12} />
                    </>
                  )}
                  <span className="sr-only"> · {c.header}</span>
                </MenuTrigger>
                <MenuContent
                  className="rec-pop"
                  side="top"
                  align="start"
                  sideOffset={4}
                >
                  <MenuRadioGroup
                    value={kind}
                    onValueChange={(v) => onChange(c.id, v as Aggregate)}
                  >
                    <MenuGroupLabel className="rec-label">
                      {l.calculate} · {c.header}
                    </MenuGroupLabel>
                    {opts.map((o) => (
                      <MenuRadioItem key={o} value={o} className="rec-item">
                        {aggLabel[o]}
                        <MenuItemIndicator className="rec-item-ind">
                          <Icon icon={CheckIcon} />
                        </MenuItemIndicator>
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuContent>
              </Menu>
            </td>
          )
        })}
        {trailing && <td className="rec-td" aria-hidden="true" />}
        <td className="rec-td rec-fill" aria-hidden="true" />
      </tr>
    </tfoot>
  )
}
