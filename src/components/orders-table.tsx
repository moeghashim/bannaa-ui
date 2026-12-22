"use client"
import { useState, type ComponentProps } from "react"
import {
  DataTable,
  type RecordColumn,
  type TableLabels,
} from "@/components/data-table"
import { arabicLabels } from "@/components/data-table/labels"
import { Button } from "@/components/ui/button"
import { useBannaa } from "@/components/bannaa"
import { arabicFilter, formatNumber } from "@/lib/arabic"
import { statuses, day, type Order, type Orders as BasicOrders } from "./orders"

export { day, statuses, type Order, type Translate } from "./orders"

type Props = ComponentProps<typeof BasicOrders> & {
  labels?: Partial<TableLabels>
}

export function OrdersTable({
  rows,
  query,
  filter,
  onFilter,
  complete,
  t,
  labels,
}: Props) {
  const { digits } = useBannaa()
  const [selection, select] = useState<string[]>([])
  const status = (o: Order) => t(statuses[o.st][0])
  const found = rows.filter((o) =>
    arabicFilter({ label: [o.id, o.name, o.city, status(o)].join(" ") }, query)
  )
  const visible = found.filter((o) => !filter || o.st === filter)
  const visibleIds = new Set(visible.map((o) => String(o.id)))
  const selected = selection.filter((id) => visibleIds.has(id))
  const columns: RecordColumn<Order>[] = [
    {
      id: "id",
      header: t("الطلب"),
      type: "number",
      accessor: (o) => o.id,
      width: 112,
      format: (n) => formatNumber(n, digits, { useGrouping: false }),
    },
    {
      id: "name",
      header: t("العميل"),
      type: "text",
      accessor: (o) => o.name,
      grow: true,
    },
    {
      id: "city",
      header: t("المدينة"),
      type: "text",
      accessor: (o) => o.city,
      width: 128,
    },
    {
      id: "ago",
      header: t("التاريخ"),
      type: "date",
      accessor: (o) => day(o.ago),
      width: 180,
    },
    {
      id: "st",
      header: t("الحالة"),
      type: "tag",
      accessor: (o) => o.st,
      options: Object.entries(statuses).map(([value, [label]]) => ({
        value,
        label: t(label),
      })),
      cell: (o) => (
        <span className={"bdg " + statuses[o.st][1]}>{status(o)}</span>
      ),
    },
    {
      id: "amt",
      header: t("المبلغ (ر.س)"),
      type: "currency",
      accessor: (o) => o.amt,
      aggregate: "sum",
      width: 180,
    },
  ]
  const translated = Object.fromEntries(
    Object.entries(arabicLabels).map(([key, value]) => [key, t(value)])
  )
  return (
    <section className="pn tb" id="orders">
      <div className="ph">
        <h2>{t("أحدث الطلبات")}</h2>
      </div>
      <div className="fl">
        {[
          ["", t("الكل")],
          ...Object.entries(statuses).map(([key, [label]]) => [key, t(label)]),
        ].map(([key, label]) => (
          <Button
            key={key}
            variant="ghost"
            className="chip"
            aria-pressed={key === filter}
            onClick={() => onFilter(key)}
          >
            {label}{" "}
            {formatNumber(
              found.filter((o) => !key || key === o.st).length,
              digits
            )}
          </Button>
        ))}
      </div>
      <DataTable
        aria-label={t("أحدث الطلبات")}
        labels={{ ...translated, ...labels }}
        columns={columns}
        data={visible}
        getRowId={(o) => String(o.id)}
        defaultSort={{ columnId: "id", direction: "desc" }}
        selection={selection}
        onSelectionChange={select}
        empty={t("لا توجد طلبات مطابقة")}
      />
      {selected.length > 0 && (
        <div className="pg" aria-live="polite">
          {t("عدد الطلبات المحددة")} {formatNumber(selected.length, digits)}
          <div>
            <Button
              onClick={() => {
                complete(selected.map(Number))
                select([])
              }}
            >
              {t("تحديد كمكتمل")}
            </Button>
            <Button variant="outline" onClick={() => select([])}>
              {t("إلغاء التحديد")}
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
export { OrdersTable as Orders }
