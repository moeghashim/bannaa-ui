"use client"
import { SalesChart, type ChartProps } from "./sales-chart"
export function ChartLine(props: ChartProps) {
  return <SalesChart {...props} bar={false} />
}
