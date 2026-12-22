"use client"
import { SalesChart, type ChartProps } from "./sales-chart"
export function ChartBar(props: ChartProps) {
  return <SalesChart {...props} bar={true} />
}
