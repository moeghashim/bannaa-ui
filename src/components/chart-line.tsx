"use client"
import { ChartBase, type ChartProps } from "./chart-base"
export function ChartLine(props: ChartProps) {
  return <ChartBase {...props} bar={false} />
}
