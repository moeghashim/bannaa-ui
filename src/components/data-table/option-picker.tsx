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
import { arabicFilter } from "@/lib/arabic"
import { useLabels } from "./labels"

/*
 * OptionPicker: searchable picker (UI SDK Combobox) for stage, account owner and other
 * fixed options. Same look in the table cell, in the sheet and in the filter.
 *
 *   <OptionPicker options={opts} value="Vunnet" onValueChange={save} onDismiss={cancel} />
 *
 * Opens itself and moves focus to the search field. Picking calls onValueChange;
 * Esc or a click outside calls onDismiss.
 */

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@ui-sdk/react/combobox"
import { useEffect, useRef } from "react"

import { prefersTouch, quietInput } from "./hooks"

import { PersonChip, TagPill, type TagTone } from "./cells"

export type PickerOption = { value: string; label?: string; tone?: TagTone }

export type OptionPickerProps = {
  options: PickerOption[]
  value?: string | null
  /** "person" shows avatar and name, "tag" shows the stage pill. */
  variant?: "tag" | "person"
  onValueChange: (value: string) => void
  onDismiss?: () => void
  "aria-label"?: string
  className?: string
}

export function OptionPicker({
  options,
  value,
  variant = "tag",
  onValueChange,
  onDismiss,
  "aria-label": ariaLabel,
  className,
}: OptionPickerProps) {
  const l = useLabels()
  const ref = useRef<HTMLInputElement>(null)
  const done = useRef(false)
  useEffect(() => {
    if (prefersTouch()) return
    ref.current?.focus()
    ref.current?.select()
  }, [])
  const finish = (v: string | null) => {
    if (done.current) return
    done.current = true
    if (v === null) onDismiss?.()
    else onValueChange(v)
  }
  return (
    <div className={["rec-editor", className].filter(Boolean).join(" ")}>
      <Combobox
        filter={(item, q) =>
          arabicFilter({ label: item.label ?? String(item.value) }, q)
        }
        defaultOpen
        autoHighlight="always"
        value={value || null}
        onValueChange={(v) => finish(typeof v === "string" ? v : null)}
        onOpenChange={(open) => {
          if (!open) finish(null)
        }}
      >
        <ComboboxInput
          ref={ref}
          {...quietInput}
          enterKeyHint="done"
          className="rec-editor-input"
          placeholder={l.search}
          aria-label={ariaLabel ?? l.choose}
        />
        <ComboboxContent
          className="rec-pop rec-combo"
          align="start"
          sideOffset={2}
        >
          <ComboboxList>
            {options.map((o) => (
              <ComboboxItem
                key={o.value}
                value={o.value}
                label={o.label ?? o.value}
                className="rec-item"
              >
                {variant === "person" ? (
                  <PersonChip name={o.label ?? o.value} />
                ) : (
                  <TagPill tone={o.tone}>{o.label ?? o.value}</TagPill>
                )}
              </ComboboxItem>
            ))}
          </ComboboxList>
          <ComboboxEmpty className="rec-empty">{l.noResults}</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
