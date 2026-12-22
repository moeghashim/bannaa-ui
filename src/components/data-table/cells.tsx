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
 * Small display parts for cells and sheets. Appearance only.
 */

import type { ComponentProps } from "react"

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ")

/** Domain as a rounded chip with a hairline border. */
export function DomainChip({
  className,
  children,
  ...props
}: ComponentProps<"span">) {
  return (
    <span className={cx("chip-domain", className)} {...props}>
      <bdi className="rec-trunc">{children}</bdi>
    </span>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** Small neutral avatar with initials. */
export function Avatar({
  name,
  size = 14,
  className,
  ...props
}: ComponentProps<"span"> & { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className={cx("rec-avatar", className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.52) }}
      {...props}
    >
      {initials(name).charAt(0)}
    </span>
  )
}

/** Person with a neutral avatar and name. */
export function PersonChip({
  name,
  className,
  ...props
}: ComponentProps<"span"> & { name: string }) {
  return (
    <span className={cx("chip-person", className)} {...props}>
      <Avatar name={name} />
      <bdi className="rec-trunc">{name}</bdi>
    </span>
  )
}

export type TagTone = "blue" | "violet" | "amber" | "teal" | "green" | "gray"

/** Stage/category: neutral pill, the color is only in the dot. */
export function TagPill({
  tone = "gray",
  className,
  children,
  ...props
}: ComponentProps<"span"> & { tone?: TagTone }) {
  return (
    <span className={cx("chip-tag", className)} {...props}>
      <span
        className="chip-tag-dot"
        style={{ background: `var(--hue-${tone})` }}
      />
      {children}
    </span>
  )
}
