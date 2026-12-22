import { lazy, Suspense } from "react"
import type { ChartProps } from "./components/chart-base"

// The home recordings use the full screen catalogue but never draw a chart.
const Base = lazy(() =>
  import("./components/chart-base").then((m) => ({ default: m.ChartBase }))
)
function Chart(props: ChartProps & { bar: boolean }) {
  return (
    <Suspense fallback={null}>
      <Base {...props} />
    </Suspense>
  )
}
export function ChartBar(props: ChartProps) {
  return <Chart {...props} bar />
}
export function ChartLine(props: ChartProps) {
  return <Chart {...props} bar={false} />
}
