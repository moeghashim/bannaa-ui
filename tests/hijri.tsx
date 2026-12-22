import { createRoot } from "react-dom/client"
import { useState } from "react"
import "@/index.css"
import { BannaaProvider } from "@/components/bannaa"
import { DatePicker, type DateRange } from "@/components/date-picker"

function Fixture() {
  const query = new URLSearchParams(location.search)
  const [value, setValue] = useState(query.get("date"))
  const [range, setRange] = useState<DateRange>(["2026-01-01", "2026-01-10"])
  return (
    <BannaaProvider>
      {query.has("range") ? (
        <DatePicker
          mode="range"
          min="2026-01-05"
          value={range}
          onValueChange={setRange}
        />
      ) : (
        <DatePicker
          value={value}
          onValueChange={setValue}
          today="2026-02-15"
          calendar={query.has("hijri") ? "islamic-umalqura" : "gregory"}
        />
      )}
      <output>{query.has("range") ? range.join(",") : value}</output>
    </BannaaProvider>
  )
}
createRoot(document.getElementById("root")!).render(<Fixture />)
