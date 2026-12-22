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

/* Small helpers for DataTable. */

import { useCallback, useState } from "react"

/** Coarse pointer (touch). Used to skip autofocus and avoid opening the keyboard. */
export function prefersTouch() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches
  )
}

/** Shared attributes for data fields where browser suggestions and password helpers are just noise. */
export const quietInput = {
  spellCheck: false,
  autoComplete: "off",
  autoCorrect: "off",
  "data-1p-ignore": "",
  "data-lpignore": "true",
} as const

/**
 * Controlled or uncontrolled value, like a native input:
 * `value` + `onChange` control it, otherwise `defaultValue` gives the initial value.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value: T | undefined
  defaultValue: T
  onChange?: (next: T) => void
}) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v =
        typeof next === "function" ? (next as (p: T) => T)(current) : next
      if (Object.is(v, current)) return
      if (!controlled) setInner(v)
      onChange?.(v)
    },
    [controlled, current, onChange]
  )
  return [current, set] as const
}
