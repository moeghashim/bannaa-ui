"use client"
import { useState } from "react"
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatNumber, type Digits } from "@/lib/arabic"
import { useBannaa } from "@/components/bannaa"
export type ChartProps = {
  title?: string
  data: { label: string; current: number; previous?: number }[]
  timeDirection?: "rtl" | "ltr"
  digits?: Digits
  labels?: Partial<typeof text>
}
const text = {
  title: "الرسم البياني",
  current: "الفترة الحالية",
  previous: "الفترة السابقة",
  table: "عرض كجدول",
  plot: "عرض الرسم",
  category: "الفئة",
}
export function ChartBase({
  title,
  data,
  timeDirection = "ltr",
  digits,
  labels,
  bar,
}: ChartProps & { bar: boolean }) {
  const prefs = useBannaa()
  const [table, setTable] = useState(false)
  const t = { ...text, ...labels, title: title ?? labels?.title ?? text.title }
  const n = (x: number) => formatNumber(x, digits ?? prefs.digits)
  const rtl = timeDirection === "rtl"
  const keys: ("current" | "previous")[] = data.some((d) => d.previous != null)
    ? ["current", "previous"]
    : ["current"]
  const color = { current: "var(--chart-1)", previous: "var(--chart-2)" }
  return (
    <Card
      data-chart-panel=""
      dir="rtl"
      className="relative min-w-0 gap-0 rounded-[var(--r,var(--radius))] border bg-card p-[18px] ring-0"
    >
      <div className="mb-[14px] flex flex-wrap items-center justify-between gap-x-[14px] gap-y-2">
        <h2 data-slot="card-title" className="text-[17px] font-bold">
          {t.title}
        </h2>
        <div className="flex flex-wrap gap-4 text-[13px] text-muted-foreground">
          {keys.map((k) => (
            <span className="flex items-center gap-[7px]" key={k}>
              <i
                className="inline-block h-0.5 w-4"
                style={{ background: color[k] }}
              />
              {t[k]}
            </span>
          ))}
        </div>
        <Button
          variant="outline"
          className="h-8 rounded-[var(--rs,var(--radius))] border-input bg-card px-[11px] text-[13px] font-semibold"
          onClick={() => setTable(!table)}
        >
          {table ? t.plot : t.table}
        </Button>
      </div>
      {table ? (
        <div
          className="max-h-[250px] overflow-auto"
          tabIndex={0}
          role="region"
          aria-label={t.title}
        >
          <table
            className="w-full text-start [&_td]:py-2 [&_th]:text-start [&_tr]:border-b"
            aria-label={t.title}
          >
            <thead>
              <tr>
                <th>{t.category}</th>
                {keys.map((k) => (
                  <th key={k}>{t[k]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={i}>
                  <th>{d.label}</th>
                  {keys.map((k) => (
                    <td key={k}>{d[k] != null ? n(d[k]) : null}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ChartContainer
          dir="ltr"
          className="aspect-auto h-[250px] w-full"
          config={{}}
        >
          <ComposedChart
            data={data}
            margin={{
              top: 18,
              bottom: 0,
              left: rtl ? 34 : 8,
              right: rtl ? 8 : 34,
            }}
            aria-label={t.title}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              reversed={rtl}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
              tick={{
                fill: "var(--muted-foreground)",
                direction: "rtl",
                unicodeBidi: "isolate",
              }}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)" }}
              orientation={rtl ? "right" : "left"}
              axisLine={false}
              tickLine={false}
              tickFormatter={n}
            />
            <ChartTooltip
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as
                  ChartProps["data"][number] | undefined
                return active && row ? (
                  <div
                    dir="rtl"
                    className="rounded-lg border bg-popover p-3 text-popover-foreground shadow"
                  >
                    <strong>{row.label}</strong>
                    {keys.map((k) => (
                      <div key={k}>
                        {t[k]} {row[k] != null ? n(row[k]) : null}
                      </div>
                    ))}
                  </div>
                ) : null
              }}
            />
            {bar ? (
              keys.map((k) => (
                <Bar
                  key={k}
                  dataKey={k}
                  maxBarSize={24}
                  radius={[4, 4, 0, 0]}
                  fill={color[k]}
                  isAnimationActive={false}
                />
              ))
            ) : (
              <>
                {keys.length > 1 && (
                  <Line
                    dataKey="previous"
                    dot={false}
                    strokeWidth={2}
                    stroke={color.previous}
                    isAnimationActive={false}
                  />
                )}
                <Area
                  dataKey="current"
                  fillOpacity={0.1}
                  fill={color.current}
                  stroke={color.current}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </>
            )}
          </ComposedChart>
        </ChartContainer>
      )}
    </Card>
  )
}
