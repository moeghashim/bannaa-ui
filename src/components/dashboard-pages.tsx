"use client"
import { useState } from "react"
import { DataTable, type RecordColumn } from "./data-table"
import { arabicLabels } from "./data-table/labels"
import { formatNumber } from "@/lib/arabic"
import { Button } from "@/components/ui/button"
import { useBannaa } from "./bannaa"
import { Invoice, invoiceLabels } from "./invoice"
import { Settings, settingsLabels } from "./settings"
import { Orders, day, type Translate } from "./orders-table"
import {
  lowStock,
  restockQuantity,
  type DashboardStore,
} from "./dashboard-store"

export function translated(labels: Record<string, string>, t: Translate) {
  return Object.fromEntries(
    Object.entries(labels).map(([key, value]) => [key, t(value)])
  )
}
export function Records<T>({
  title,
  t,
  data,
  columns,
  id,
  open,
}: {
  title: string
  t: Translate
  data: T[]
  columns: RecordColumn<T>[]
  open?: (id: string) => void
  id: (row: T) => string
}) {
  return (
    <section className="pn tb" data-compact={data.length <= 4 || undefined}>
      <DataTable
        aria-label={title}
        labels={translated(arabicLabels, t)}
        columns={columns}
        data={data}
        getRowId={id}
        onRowOpen={open}
        empty={t("لا توجد نتائج")}
      />
    </section>
  )
}
type Props = { store: DashboardStore; t: Translate }
export function Products({
  store,
  t,
  initialLow,
}: Props & { initialLow: boolean }) {
  const [low, setLow] = useState(initialLow)
  const { digits } = useBannaa()
  return (
    <>
      <Button
        variant={low ? "default" : "outline"}
        className={"b s justify-self-start" + (low ? " p" : "")}
        aria-pressed={low}
        onClick={() => setLow(!low)}
      >
        {t("مخزون منخفض")}
      </Button>
      <Records
        title={t("المنتجات")}
        t={t}
        data={low ? store.products.filter(lowStock) : store.products}
        id={(p) => String(p.id)}
        columns={[
          {
            id: "name",
            header: t("المنتج"),
            type: "text",
            grow: true,
            width: 190,
            accessor: (p) => t(p.name),
          },
          {
            id: "price",
            header: t("السعر (ر.س)"),
            type: "currency",
            accessor: (p) => p.price,
          },
          {
            id: "sold",
            header: t("الوحدات المباعة"),
            type: "number",
            accessor: (p) => p.sold,
          },
          {
            id: "stock",
            header: t("المخزون المتبقي"),
            type: "number",
            accessor: (p) => p.stock,
            cell: (p) => (
              <span className={lowStock(p) ? "bdg er" : ""}>
                {formatNumber(p.stock, digits)} {lowStock(p) && t("منخفض")}
              </span>
            ),
          },
          {
            id: "add",
            header: t("التوريد"),
            type: "text",
            accessor: () => "",
            cell: (p) => (
              <Button
                className="b s pointer-events-auto"
                variant="outline"
                onClick={() => store.restock(p.id)}
              >
                {t("إضافة")} <bdi>{formatNumber(restockQuantity, digits)}</bdi>
              </Button>
            ),
          },
        ]}
      />
    </>
  )
}
export function Customers({
  store,
  t,
  initialKey,
}: Props & { initialKey?: string }) {
  const [key, select] = useState(initialKey)
  const [filter, setFilter] = useState("")
  const orders = key && store.customers.get(key)
  if (orders)
    return (
      <>
        <div className="ph">
          <h2>
            <bdi>{orders[0].name}</bdi>
          </h2>
          <Button
            variant="outline"
            className="b s"
            onClick={() => {
              select(undefined)
              setFilter("")
            }}
          >
            {t("كل العملاء")}
          </Button>
        </div>
        <Orders
          rows={orders}
          query=""
          filter={filter}
          onFilter={setFilter}
          complete={store.completeOrders}
          t={t}
        />
      </>
    )
  const rows = Array.from(store.customers, ([id, list]) => ({
    id,
    last: list[0],
    count: list.length,
    total: list.reduce((sum, o) => sum + (o.st === "off" ? 0 : o.amt), 0),
  }))
  return (
    <Records
      title={t("العملاء")}
      t={t}
      data={rows}
      open={select}
      id={(r) => r.id}
      columns={[
        {
          id: "name",
          header: t("العميل"),
          type: "text",
          grow: true,
          width: 190,
          accessor: (r) => r.last.name,
        },
        {
          id: "city",
          header: t("المدينة"),
          type: "text",
          accessor: (r) => r.last.city,
        },
        {
          id: "count",
          header: t("عدد الطلبات"),
          type: "number",
          accessor: (r) => r.count,
        },
        {
          id: "total",
          header: t("إجمالي الإنفاق (ر.س)"),
          type: "currency",
          width: 210,
          accessor: (r) => r.total,
        },
        {
          id: "date",
          header: t("آخر طلب"),
          type: "date",
          width: 190,
          accessor: (r) => day(r.last.ago),
        },
      ]}
    />
  )
}
export function Invoices({ store, t }: Props) {
  const [id, select] = useState<number>()
  const { digits } = useBannaa()
  const number = (id: number) =>
    formatNumber(id, digits, { useGrouping: false })
  const order = store.orders.find((o) => o.id === id)
  if (order)
    return (
      <>
        <div className="ph">
          <Button
            variant="outline"
            className="b s"
            onClick={() => select(undefined)}
          >
            {t("كل الفواتير")}
          </Button>
          {store.paid.has(order.id) ? (
            <span role="status">{t("مدفوعة")}</span>
          ) : (
            <Button className="b s p" onClick={() => store.markPaid(order.id)}>
              {t("تحديد كمدفوعة")}
            </Button>
          )}
        </div>
        <Invoice
          number={number(order.id)}
          seller={t("متجر سدرة")}
          customer={order.name}
          date={new Date(day(order.ago)).toISOString()}
          labels={{ ...translated(invoiceLabels, t), total: t("الإجمالي") }}
          items={[
            {
              name: t("طلب المتجر"),
              code: number(order.id),
              quantity: 1,
              unitHalalas: Math.round(order.amt * 100),
            },
          ]}
          vatBasisPoints={0}
        />
      </>
    )
  return (
    <Records
      title={t("الفواتير")}
      t={t}
      data={store.orders}
      open={(id) => select(Number(id))}
      id={(o) => String(o.id)}
      columns={[
        {
          id: "id",
          header: t("الفاتورة"),
          type: "number",
          accessor: (o) => o.id,
          format: number,
        },
        {
          id: "name",
          header: t("العميل"),
          type: "text",
          grow: true,
          accessor: (o) => o.name,
        },
        {
          id: "date",
          header: t("التاريخ"),
          type: "date",
          width: 190,
          accessor: (o) => day(o.ago),
        },
        {
          id: "amount",
          header: t("المبلغ (ر.س)"),
          type: "currency",
          accessor: (o) => o.amt,
        },
        {
          id: "paid",
          header: t("الحالة"),
          type: "text",
          accessor: (o) => t(store.paid.has(o.id) ? "مدفوعة" : "غير مدفوعة"),
          cell: (o) => (
            <span className={"bdg " + (store.paid.has(o.id) ? "ok" : "wa")}>
              {t(store.paid.has(o.id) ? "مدفوعة" : "غير مدفوعة")}
            </span>
          ),
        },
      ]}
    />
  )
}
export function Preferences({
  t,
  name,
  save,
  notifications,
  toggle,
}: {
  t: Translate
  name: string
  save: (v: string) => void
  notifications: boolean
  toggle: (v: boolean) => void
}) {
  const [demo, show] = useState(false)
  return (
    <>
      <Settings
        labels={{
          ...translated(settingsLabels, t),
          warning: t("هذا حساب تجريبي ولن تُحذف أي بيانات."),
        }}
        name={name}
        onSave={save}
        language="ar"
        notifications={notifications}
        onNotificationsChange={toggle}
        onDelete={() => show(true)}
      />
      {demo && <p role="status">{t("لم يُحذف الحساب التجريبي.")}</p>}
    </>
  )
}
