"use client"
import { Button } from "@/components/ui/button"
import { Records } from "./dashboard-pages"
import type { Translate } from "./orders-table"
type Point = { label: string; current: number; previous?: number }
function csvCell(value: string | number) {
  const text = String(value)
  return (
    '"' +
    (/^[\s\p{Cc}\p{Cf}]*[=+@-]|^[\t\r\n]/u.test(text) ? "'" : "") +
    text.replaceAll('"', '""') +
    '"'
  )
}
export function ReportTable({
  daily,
  cities,
  t,
}: {
  daily: Point[]
  cities: Point[]
  t: Translate
}) {
  const data = [
    ...daily.map((p) => ({ ...p, kind: t("يوم") })),
    ...cities.map((p) => ({ ...p, kind: t("مدينة") })),
  ]
  const headers = [
    t("التصنيف"),
    t("اليوم أو المدينة"),
    t("الفترة الحالية"),
    t("الفترة السابقة"),
  ]
  function download() {
    const rows = [
      headers,
      ...data.map((p) => [p.kind, p.label, p.current, p.previous ?? ""]),
    ]
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n")
    const link = document.createElement("a")
    link.href = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })
    )
    link.download = "sales.csv"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div>
      <div className="ph">
        <h2>{t("تفاصيل المبيعات (ر.س)")}</h2>
        <Button variant="outline" className="b s" onClick={download}>
          {t("تنزيل CSV")}
        </Button>
      </div>
      <Records
        t={t}
        title={t("تفاصيل المبيعات")}
        data={data}
        id={(p) => JSON.stringify([p.kind, p.label])}
        columns={[
          {
            id: "kind",
            header: headers[0],
            type: "tag",
            options: [{ value: t("يوم") }, { value: t("مدينة") }],
            cell: (p) => p.kind,
            accessor: (p) => p.kind,
          },
          {
            id: "label",
            header: headers[1],
            type: "text",
            grow: true,
            accessor: (p) => p.label,
          },
          {
            id: "current",
            header: headers[2],
            type: "currency",
            accessor: (p) => p.current,
          },
          {
            id: "previous",
            header: headers[3],
            type: "currency",
            accessor: (p) => p.previous,
          },
        ]}
      />
    </div>
  )
}
