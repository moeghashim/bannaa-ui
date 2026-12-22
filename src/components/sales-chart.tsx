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
import { Button } from "@/components/ui/button"
import { formatNumber, type Digits } from "@/lib/arabic"
import { useBannaa } from "@/components/bannaa"
export type ChartProps = {
  data: { label: string; current: number; previous?: number }[]
  timeDirection?: "rtl" | "ltr"
  digits?: Digits
  labels?: Partial<typeof text>
}
const text = {
  title: "المبيعات اليومية",
  current: "الفترة الحالية",
  previous: "الفترة السابقة",
  table: "عرض كجدول",
  plot: "عرض الرسم",
  category: "اليوم",
}
export function SalesChart({
  data,
  timeDirection = "ltr",
  digits,
  labels,
  bar,
}: ChartProps & { bar: boolean }) {
  const prefs = useBannaa()
  const [table, setTable] = useState(false)
  const t = { ...text, ...labels }
  const n = (x: number) => formatNumber(x, digits ?? prefs.digits)
  const rtl = timeDirection === "rtl"
  const keys: ("current" | "previous")[] = data.some((d) => d.previous != null)
    ? ["current", "previous"]
    : ["current"]
  const color = { current: "var(--chart-1)", previous: "var(--chart-2)" }
  return (
    <section dir="rtl" className="pn min-w-0">
      <div className="ph mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2>{t.title}</h2>
        <div className="lgd flex gap-4 text-sm">
          {keys.map((k) => (
            <span key={k}>
              <i
                className="me-1 inline-block h-1 w-4"
                style={{ background: color[k] }}
              />
              {t[k]}
            </span>
          ))}
        </div>
        <Button
          variant="outline"
          className="b s"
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
          <table className="w-full text-start" aria-label={t.title}>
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
    </section>
  )
}
