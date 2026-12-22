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
 * Column order with @ui-sdk/core's createReorder: drag a column header with
 * the pointer (copy over the page, auto-scroll at the edge) or move it with the keyboard
 * (Space/Enter lifts, arrow keys move, Home/End, Esc cancels).
 *
 * The draft lives in a small local store while something is moved; on drop the new
 * order goes to `onCommit`, which owns the controlled/uncontrolled state.
 */

import {
  createReorder,
  type ReorderDraft,
  type ReorderMessage,
} from "@ui-sdk/core"
import { useLabels, type TableLabels } from "./labels"
import { formatNumber, type Digits } from "@/lib/arabic"
import { useBannaa } from "@/components/bannaa"
import { useEffect, useState, useSyncExternalStore } from "react"

type State = { value: string[]; moving: ReorderDraft | null }

function createTinyStore(initial: State) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (patch: Partial<State>) => {
      state = { ...state, ...patch }
      for (const fn of listeners) fn()
    },
    subscribe: (fn: () => void) => {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i])

type Context = Parameters<typeof createReorder<State>>[0]

/**
 * Screen reader message for column reordering. `offset` is the number of
 * pinned columns in front, so the position matches what the user sees.
 */
export function columnMessage(
  { type, label: name, count, position, total }: ReorderMessage,
  offset: number,
  l: TableLabels,
  digits: Digits
) {
  const place = [
    l.position,
    formatNumber(position + offset, digits),
    l.of,
    formatNumber(total + offset, digits),
  ].join(" ")
  return [
    type === "move" ? "" : l[type],
    count > 1 ? l.columns + " " + formatNumber(count, digits) : name,
    place,
    type === "grab" ? l.instructions : "",
  ]
    .filter(Boolean)
    .join("، ")
}

export function useColumnReorder({
  value,
  labels,
  offset = 0,
  onCommit,
}: {
  /** The order of the columns that can be moved (without the pinned title column). */
  value: string[]
  labels: Record<string, string>
  /** Pinned columns in front of the movable ones, for the announced position. */
  offset?: number
  onCommit: (next: string[]) => void
}) {
  const l = useLabels(),
    { digits } = useBannaa()
  const [inst] = useState(() => {
    // Latest callbacks are held in the factory's closure; update() writes them from an effect.
    let latest = { onCommit, labels, offset, l, digits }
    const store = createTinyStore({ value, moving: null })
    const cleanups = new Set<() => void>()
    const reorder = createReorder<State>(
      {
        store,
        onDestroy: (fn: () => void) => cleanups.add(fn),
      } as unknown as Context,
      {
        slot: "column",
        key: "value",
        draft: "moving",
        set: (next) => {
          store.set({ value: next })
          latest.onCommit(next)
          return true
        },
        orientation: () => "horizontal",
        preview: true,
        createAutoScroll: { edge: 56, speed: 18 },
        label: (key) => latest.labels[key],
        message: (m) =>
          columnMessage(m, latest.offset, latest.l, latest.digits),
      }
    )
    return {
      store,
      reorder,
      cleanups,
      update: (next: typeof latest) => {
        latest = next
      },
    }
  })

  useEffect(() => {
    inst.update({ onCommit, labels, offset, l, digits })
  })

  // Controlled value from outside: follow it when nothing is being moved.
  useEffect(() => {
    const s = inst.store.get()
    if (!s.moving && !same(s.value, value)) inst.store.set({ value })
  }, [inst, value])

  useEffect(
    () => () => {
      for (const fn of inst.cleanups) fn()
    },
    [inst]
  )

  const state = useSyncExternalStore(
    inst.store.subscribe,
    inst.store.get,
    inst.store.get
  )
  return { state, order: inst.reorder.order(state), reorder: inst.reorder }
}
