"use client"
import { useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useBannaa } from "@/components/bannaa"
import {
  bounded,
  componentSchema,
  sectionSchema,
  screenEnvelope,
  validateScreen,
  ScreenPart,
  type ScreenLabels,
} from "./screen-catalogue"
import { z } from "zod"

export const screenLabels: ScreenLabels = {
  pending: "سيُتاح هذا الإجراء بعد اكتمال الشاشة.",
  blocked: "لا يمكن المتابعة لوجود خطأ في بيانات الشاشة.",
  duplicate: "اسم الحقل مكرّر. اختر اسمًا مختلفًا لكل حقل.",
  invalid: "تعذّر عرض هذا الجزء. تحقّق من البيانات.",
  choose: "اختر من القائمة",
  table: "عرض كجدول",
  plot: "عرض الرسم",
  current: "الفترة الحالية",
  category: "الفئة",
}
function containsArray(value: unknown, key: string, max: number) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const list = Reflect.get(value, key)
  if (!Array.isArray(list) || list.length > max) return false
  for (const k in value)
    if (k !== key && (key !== "items" || k !== "layout")) return false
  return true
}
const envelope = screenEnvelope.extend({
  sections: z.array(z.unknown()).max(8),
})
const section = sectionSchema.extend({ items: z.array(z.unknown()).max(12) })
export type ScreenProps = {
  spec: unknown
  /** Keep stable through the final snapshot. Change for each request, including identical screens or interrupted streams. */
  generationId?: string | number
  streaming?: boolean
  labels?: Partial<ScreenLabels>
  onAction?: (action: string, values: Record<string, string>) => void
}
export function GeneratedScreen({
  spec,
  labels,
  onAction,
  generationId,
  streaming = false,
}: ScreenProps) {
  const { digits } = useBannaa()
  const form = useRef<HTMLFormElement>(null)
  const complete = streaming ? null : validateScreen(spec)
  // Preserve uncontrolled inputs through the last snapshot. A changed completed
  // screen or the start of another stream gets a fresh form before commit.
  const signature = streaming
    ? null
    : complete?.success
      ? JSON.stringify(complete.data)
      : "invalid"
  const [previous, setPrevious] = useState({
    signature,
    generationId,
    revision: 0,
  })
  if (
    previous.signature !== signature ||
    !Object.is(previous.generationId, generationId)
  ) {
    const reset =
      !Object.is(previous.generationId, generationId) ||
      previous.signature !== null
    setPrevious({
      signature,
      generationId,
      revision: previous.revision + Number(reset),
    })
  }
  const copy = { ...screenLabels, ...labels }
  const invalid = (
    <p role="status" className="text-destructive">
      {copy.invalid}
    </p>
  )
  function act(action: string) {
    if (!complete?.success || !form.current || !onAction) return
    const fields = Array.from(new FormData(form.current)).filter(([k]) =>
      k.startsWith("field-")
    )
    onAction(
      action,
      Object.fromEntries(fields.map(([k, v]) => [k.slice(6), String(v)]))
    )
  }
  const parsed = envelope.safeParse(
    containsArray(spec, "sections", 8) ? spec : null
  )
  if (!parsed.success) return streaming ? null : invalid
  const names = new Set<string>()
  const budget = { remaining: 64000 }
  return (
    <form
      key={previous.revision}
      dir="rtl"
      className="grid min-w-0 gap-4 wrap-anywhere"
      ref={form}
      onSubmit={(e) => e.preventDefault()}
      aria-busy={streaming}
    >
      {parsed.data.sections.map((s, i) => {
        const group = section.safeParse(
          containsArray(s, "items", 12) ? s : null
        )
        if (!group.success)
          return <div key={i}>{streaming ? null : invalid}</div>
        return (
          <Card key={i} className="min-w-0">
            <CardContent
              className={
                group.data.layout === "grid"
                  ? "grid grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))] gap-4"
                  : "grid grid-cols-1 gap-4"
              }
            >
              {group.data.items.map((raw, j) => {
                const available = { ...budget }
                const result =
                  bounded(raw, available) && componentSchema.safeParse(raw)
                if (result && result.success) {
                  if ("name" in result.data) {
                    if (names.has(result.data.name))
                      return (
                        <p key={j} role="status" className="text-destructive">
                          {copy.duplicate}
                        </p>
                      )
                    names.add(result.data.name)
                  }
                  budget.remaining = available.remaining
                }
                return (
                  <div key={j} className="min-w-0">
                    {result && result.success ? (
                      <ScreenPart
                        key={
                          "name" in result.data
                            ? result.data.type + result.data.name
                            : result.data.type
                        }
                        item={result.data}
                        digits={digits}
                        labels={copy}
                        act={act}
                        unavailable={
                          streaming
                            ? copy.pending
                            : complete?.success
                              ? undefined
                              : copy.blocked
                        }
                      />
                    ) : streaming ? null : (
                      invalid
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )
      })}
    </form>
  )
}
