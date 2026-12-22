import { useId } from "react"
import { z } from "zod"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertTitle } from "@/components/ui/alert"
import { Empty, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableHeader,
  TableHead,
  TableCell,
  TableRow,
} from "@/components/ui/table"
import { ChartBar } from "@/components/chart-bar"
import { ChartLine } from "@/components/chart-line"
import { arabicFilter, formatNumber, type Digits } from "@/lib/arabic"

const label = z.string().min(1).max(120).regex(/\S/)
const prose = z.string().min(1).max(1500)
const name = z
  .string()
  .regex(/^[a-z][a-zA-Z0-9_]{0,47}$/)
  .refine((s) => !Object.hasOwn(Object.prototype, s))
const number = z.number().min(-1e12).max(1e12)
const href = z
  .string()
  .max(1024)
  .regex(
    /^(?!\/\/)(?!.*[\\\s])(?:https?:\/\/[^/]+(?:\/.*)?|[^:/?#]+(?:[/?#].*)?|[/?#].*)$/i
  )
  .refine((value) => {
    if (/\p{Cc}/u.test(value)) return false
    try {
      return ["http:", "https:"].includes(
        new URL(value, "https://example.org").protocol
      )
    } catch {
      return false
    }
  })
const chart = {
  label,
  data: z
    .array(z.strictObject({ label, current: number }))
    .min(2)
    .max(40),
}
const field = { name, label }
export const catalogue = [
  z.strictObject({ type: z.literal("heading"), text: label }),
  z.strictObject({ type: z.literal("text"), text: prose }),
  z.strictObject({ type: z.literal("badge"), text: label }),
  z.strictObject({ type: z.literal("stat"), label, value: number }),
  z.strictObject({ type: z.literal("button"), label, action: name }),
  z.strictObject({ type: z.literal("link"), label, href }),
  z.strictObject({ type: z.literal("input"), ...field }),
  z.strictObject({ type: z.literal("textarea"), ...field }),
  z.strictObject({ type: z.literal("switch"), ...field }),
  z.strictObject({
    type: z.literal("select"),
    ...field,
    options: z.array(label).min(1).max(20),
  }),
  z.strictObject({
    type: z.literal("tabs"),
    label,
    items: z
      .array(z.strictObject({ label, text: prose }))
      .min(1)
      .max(6),
  }),
  z.strictObject({
    type: z.literal("table"),
    columns: z.array(label).min(1).max(8),
    rows: z
      .array(
        z
          .array(z.union([label, number]))
          .min(1)
          .max(8)
      )
      .max(30),
  }),
  z.strictObject({ type: z.literal("line"), ...chart }),
  z.strictObject({ type: z.literal("bar"), ...chart }),
  z.strictObject({
    type: z.literal("list"),
    items: z.array(label).min(1).max(30),
  }),
  z.strictObject({ type: z.literal("alert"), text: prose }),
  z.strictObject({ type: z.literal("empty"), text: label }),
] as const
export const componentSchema = z
  .discriminatedUnion("type", catalogue)
  .refine(
    (n) =>
      n.type !== "table" ||
      n.rows.every((row) => row.length === n.columns.length)
  )
export const sectionSchema = z.strictObject({
  layout: z.enum(["stack", "grid"]),
  items: z.array(componentSchema).max(12),
})
export const screenEnvelope = z.strictObject({
  sections: z.array(sectionSchema).max(8),
})
export const screenSchema = screenEnvelope.superRefine(({ sections }, ctx) => {
  const names = new Set<string>()
  sections.forEach(({ items }, i) =>
    items.forEach((item, j) => {
      if (!("name" in item)) return
      if (names.has(item.name))
        ctx.addIssue({
          code: "custom",
          path: ["sections", i, "items", j, "name"],
          message: "Duplicate field name",
        })
      names.add(item.name)
    })
  )
})
export type ScreenSpec = z.infer<typeof screenSchema>
export const screenJSONSchema = z.toJSONSchema(screenSchema)
export const systemPrompt = `Return only JSON matching this schema. Write the requested screen in concise Modern Standard Arabic, right to left. Use plain text, numeric values for quantities and one cell per column. Field names must be unique across all sections. Use only trusted HTTP(S) or relative links. Never include code, markup or personal data.\n${JSON.stringify(screenJSONSchema)}`

export type ScreenLabels = {
  invalid: string
  duplicate: string
  pending: string
  blocked: string
  choose: string
  table: string
  plot: string
  current: string
  category: string
}
export function ScreenPart({
  item,
  digits,
  labels,
  act,
  unavailable,
}: {
  item: z.infer<typeof componentSchema>
  digits: Digits
  labels: ScreenLabels
  unavailable?: string
  act: (action: string) => void
}) {
  const reasonId = useId()
  const display = (value: string | number) => (
    <bdi>{typeof value === "number" ? formatNumber(value, digits) : value}</bdi>
  )
  switch (item.type) {
    case "heading":
      return <h2 className="text-xl font-bold">{display(item.text)}</h2>
    case "text":
      return <p>{display(item.text)}</p>
    case "badge":
      return <Badge>{display(item.text)}</Badge>
    case "stat":
      return (
        <dl className="rounded-lg bg-muted p-4">
          <dt className="text-sm text-muted-foreground">
            {display(item.label)}
          </dt>
          <dd className="text-3xl font-bold tabular-nums">
            {display(item.value)}
          </dd>
        </dl>
      )
    case "button":
      return (
        <>
          <Button
            type="button"
            disabled={unavailable !== undefined}
            aria-describedby={unavailable ? reasonId : undefined}
            onClick={() => act(item.action)}
          >
            {display(item.label)}
          </Button>
          {unavailable && (
            <p
              id={reasonId}
              role="status"
              className="mt-2 text-sm text-muted-foreground"
            >
              {unavailable}
            </p>
          )}
        </>
      )
    case "link":
      return (
        <a className="underline" href={item.href}>
          {display(item.label)}
        </a>
      )
    case "input":
    case "textarea": {
      const Control = item.type === "input" ? Input : Textarea
      // Digits alone read as left to right, so keep them under their label.
      return (
        <Label className="grid gap-2">
          {display(item.label)}
          <Control
            dir="auto"
            className="text-right"
            name={"field-" + item.name}
          />
        </Label>
      )
    }
    case "switch":
      return (
        <Label>
          <Switch name={"field-" + item.name} />
          {display(item.label)}
        </Label>
      )
    case "select":
      return (
        <div className="grid gap-2">
          <span>{display(item.label)}</span>
          <Select name={"field-" + item.name} filter={arabicFilter}>
            <SelectTrigger aria-label={item.label} className="w-full">
              <SelectValue placeholder={labels.choose} />
            </SelectTrigger>
            <SelectContent>
              {item.options.map((o, i) => (
                <SelectItem key={i} value={o}>
                  {display(o)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )
    case "tabs":
      return (
        <Tabs defaultValue="tab-0">
          <TabsList aria-label={item.label}>
            {item.items.map((t, i) => (
              <TabsTrigger key={i} value={"tab-" + i}>
                {display(t.label)}
              </TabsTrigger>
            ))}
          </TabsList>
          {item.items.map((t, i) => (
            <TabsContent key={i} value={"tab-" + i}>
              {display(t.text)}
            </TabsContent>
          ))}
        </Tabs>
      )
    case "table":
      return (
        <Table>
          <TableHeader>
            <TableRow>
              {item.columns.map((s, i) => (
                <TableHead key={i} className="text-start">
                  {display(s)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {item.rows.map((row, i) => (
              <TableRow key={i}>
                {row.map((cell, j) => (
                  <TableCell key={j}>{display(cell)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )
    case "line":
    case "bar": {
      const Chart = item.type === "line" ? ChartLine : ChartBar
      return (
        <Chart data={item.data} labels={{ ...labels, title: item.label }} />
      )
    }
    case "list":
      return (
        <ul className="list-disc ps-5">
          {item.items.map((s, i) => (
            <li key={i}>{display(s)}</li>
          ))}
        </ul>
      )
    case "alert":
      return (
        <Alert>
          <AlertTitle className="line-clamp-none">
            {display(item.text)}
          </AlertTitle>
        </Alert>
      )
    case "empty":
      return (
        <Empty className="border">
          <EmptyTitle>{display(item.text)}</EmptyTitle>
        </Empty>
      )
    default:
      return item satisfies never
  }
}
// Check resources before Zod traverses oversized arrays or reports nested errors.
export function bounded(
  value: unknown,
  budget: { remaining: number },
  depth = 0
): boolean {
  if (depth > 10 || --budget.remaining < 0) return false
  if (typeof value === "string") return (budget.remaining -= value.length) >= 0
  if (!value || typeof value !== "object") return true
  if (Array.isArray(value))
    return (
      value.length <= 40 && value.every((v) => bounded(v, budget, depth + 1))
    )
  let count = 0
  for (const key in value) {
    if (
      ++count > 8 ||
      key.length > 32 ||
      !Object.hasOwn(value, key) ||
      !bounded(Reflect.get(value, key), budget, depth + 1)
    )
      return false
  }
  return true
}
export function validateScreen(spec: unknown) {
  return screenSchema.safeParse(
    bounded(spec, { remaining: 64000 }) ? spec : null
  )
}
