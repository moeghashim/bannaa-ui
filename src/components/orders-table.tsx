"use client"
import { type ComponentProps } from "react"
import {
  DataTable,
  type DataTableProps,
  type RecordColumn,
  type TableLabels,
} from "@/components/data-table"
import { arabicLabels } from "@/components/data-table/labels"
import { Button } from "@/components/ui/button"
import { useBannaa } from "@/components/bannaa"
import { fold, arabicFilter, formatNumber } from "@/lib/arabic"
import {
  statuses,
  day,
  type Order,
  type Translate,
  type Orders as BasicOrders,
} from "./orders"

export { day, statuses, type Order, type Translate } from "./orders"

export function cityOptions(rows: Order[]) {
  return Array.from(
    new Map(rows.map((o) => [fold(o.city), o.city])).values(),
    (value) => ({ value })
  )
}
export function QuickChips<T>({
  rows,
  group,
  options,
  value,
  change,
  t,
}: {
  rows: T[]
  group: (row: T) => string
  options: string[][]
  value: string
  change: (v: string) => void
  t: Translate
}) {
  const { digits } = useBannaa()
  return (
    <>
      {[["", t("الكل")], ...options].map(([key, label]) => (
        <Button
          key={key}
          variant="ghost"
          className="chip"
          aria-pressed={key === value}
          onClick={() => change(key)}
        >
          {label}{" "}
          {formatNumber(
            key ? rows.filter((row) => group(row) === key).length : rows.length,
            digits
          )}
        </Button>
      ))}
    </>
  )
}
type Props = ComponentProps<typeof BasicOrders> & {
  onBulkEdit?: DataTableProps<Order>["onBulkEdit"]
  labels?: Partial<TableLabels>
}

export function OrdersTable({
  rows,
  query,
  filter,
  onFilter,
  complete,
  onBulkEdit,
  t,
  labels,
}: Props) {
  const { digits } = useBannaa()

  const status = (o: Order) => t(statuses[o.st][0])
  const found = rows.filter((o) =>
    arabicFilter({ label: [o.id, o.name, o.city, status(o)].join(" ") }, query)
  )
  const visible = found.filter((o) => !filter || o.st === filter)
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
      type: "tag",
      options: cityOptions(rows),
      bulkEditable: true,
      cell: (o) => <bdi>{o.city}</bdi>,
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
      bulkEditable: true,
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
      <DataTable
        aria-label={t("أحدث الطلبات")}
        labels={{ ...translated, ...labels }}
        columns={columns}
        data={visible}
        getRowId={(o) => String(o.id)}
        defaultSort={{ columnId: "id", direction: "desc" }}
        onBulkEdit={onBulkEdit}
        bulkActions={(ids, clear) => (
          <Button
            onClick={() => {
              complete(ids.map(Number))
              clear()
            }}
          >
            {t("تحديد كمكتمل")}
          </Button>
        )}
        empty={t("لا توجد طلبات مطابقة")}
      >
        <DataTable.Toolbar>
          <QuickChips
            rows={found}
            group={(o) => o.st}
            options={Object.entries(statuses).map(([key, [label]]) => [
              key,
              t(label),
            ])}
            value={filter}
            change={onFilter}
            t={t}
          />
        </DataTable.Toolbar>
      </DataTable>
    </section>
  )
}
export { OrdersTable as Orders }
