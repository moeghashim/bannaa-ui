"use client"
import { ChartBase, type ChartProps } from "./chart-base"
export function ChartBar(props: ChartProps) {
  return <ChartBase {...props} bar={true} />
}
