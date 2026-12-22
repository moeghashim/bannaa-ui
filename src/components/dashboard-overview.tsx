"use client"
import {
  Package,
  ArrowUp,
  ArrowDown,
  TriangleAlert,
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDate, formatNumber, plural } from "@/lib/arabic"
import { useBannaa } from "./bannaa"
import { day, statuses, type Translate } from "./orders-table"
import { Records } from "./dashboard-pages"
import { lowStock, customerKey, type DashboardStore } from "./dashboard-store"
import { ChartLine } from "./chart-line"
import { ChartBar } from "./chart-bar"
import { ReportTable } from "./dashboard-reports"

export function Overview({
  page,
  t,
  store,
  period,
  attention,
  showOrders,
  showLow,
  showCustomer,
}: {
  page: "home" | "reports"
  t: Translate
  store: DashboardStore
  period: number
  attention: React.RefObject<HTMLElement | null>
  showOrders: (status?: "late") => void
  showLow: () => void
  showCustomer: (key: string) => void
}) {
  const { digits, calendar } = useBannaa()
  const n = (v: number) => formatNumber(v, digits)
  const { orders, products, dailySales: days } = store
  const current = days.slice(0, period)
  const prior = days.slice(period, period * 2)
  function totals(list: typeof days) {
    const sum = (k: keyof (typeof days)[number]) =>
      list.reduce((total, d) => total + d[k], 0)
    return [
      sum("sales"),
      sum("orders"),
      sum("sales") / sum("orders"),
      sum("newCustomers"),
    ]
  }
  const now = totals(current),
    before = totals(prior)
  const late = orders.filter((o) => o.st === "late").length
  const daily = current
    .map((d, i) => ({
      label: formatDate(
        day(i),
        digits,
        calendar,
        period === 7 ? { weekday: "long" } : { month: "short", day: "numeric" }
      ),
      current: d.sales,
      previous: prior[i].sales,
    }))
    .reverse()
  const cities = store.cities.map((c) => ({ ...c, label: t(c.label) }))
  const maxCity = Math.max(...cities.map((c) => c.current))
  const labels = {
    table: t("عرض كجدول"),
    plot: t("عرض الرسم"),
    category: t("اليوم"),
    current: t("الفترة الحالية"),
    previous: t("الفترة السابقة"),
  }
  if (page === "reports")
    return (
      <>
        <div className="r3">
          <ChartLine
            title={t("المبيعات اليومية")}
            data={daily}
            labels={labels}
          />
          <ChartBar
            title={t("المبيعات حسب المدينة")}
            data={cities}
            labels={{
              ...labels,
              category: t("المدينة"),
              current: t("المبيعات"),
            }}
          />
        </div>
        <ReportTable daily={daily} cities={cities} t={t} />
      </>
    )
  return (
    <>
      <dl className="pn kp">
        {["المبيعات", "الطلبات", "متوسط قيمة الطلب", "عملاء جدد"].map(
          (label, i) => {
            const change = now[i] / before[i] - 1
            return (
              <div key={label}>
                <dt>{t(label)}</dt>
                <dd className="v">
                  <bdi>{n(i === 0 ? now[i] : Math.round(now[i]))}</bdi>{" "}
                  <small>{i % 2 === 0 && t("ر.س")}</small>
                </dd>
                <dd className={"dl " + (change >= 0 ? "up" : "dn")}>
                  <b>
                    {change >= 0 ? (
                      <ArrowUp aria-label={t("ارتفاع")} />
                    ) : (
                      <ArrowDown aria-label={t("انخفاض")} />
                    )}
                    {formatNumber(Math.abs(change), digits, {
                      style: "percent",
                      maximumFractionDigits: 1,
                    })}
                  </b>
                  {t("عن الفترة السابقة")}
                </dd>
              </div>
            )
          }
        )}
      </dl>
      <div className="r2">
        <ChartLine title={t("المبيعات اليومية")} data={daily} labels={labels} />
        <section className="pn at-p" ref={attention}>
          <div className="ph">
            <h2>{t("يحتاج إلى انتباهك")}</h2>
          </div>
          <ul className="at">
            <li>
              <strong>
                <TriangleAlert />
                {plural(
                  late,
                  {
                    zero: t("لا طلبات متأخرة"),
                    one: t("طلب متأخر واحد"),
                    two: t("طلبان متأخران"),
                    few: t("# طلبات متأخرة"),
                    many: t("# طلبًا متأخرًا"),
                    other: t("# طلب متأخر"),
                  },
                  digits
                )}
              </strong>
              <span className="mu sm">{t("تجاوزت موعد التسليم المتوقع")}</span>
              <Button
                variant="outline"
                className="b s"
                onClick={() => showOrders("late")}
              >
                {t("عرض الطلبات المتأخرة")}
              </Button>
            </li>
            {products.some(lowStock) && (
              <li>
                <strong>
                  <Package />
                  {t("مخزون منخفض")}
                </strong>
                <span className="mu sm">
                  {t("يكفي الزعفران ليوم أو يومين")}
                </span>
                <Button variant="outline" className="b s" onClick={showLow}>
                  {t("عرض المخزون")}
                </Button>
              </li>
            )}
            <li>
              <strong>
                <MessageSquare />
                {t("رسالة بانتظار الرد")}
              </strong>
              <span className="mu sm">{t("هدى تسأل عن موعد وصول طلبها")}</span>
              <Button
                variant="outline"
                className="b s"
                onClick={() =>
                  showCustomer(customerKey(orders.find((o) => o.id === 4214)!))
                }
              >
                {t("عرض طلبات العميلة")}
              </Button>
            </li>
          </ul>
        </section>
      </div>
      <div>
        <div className="ph">
          <h2>{t("أحدث الطلبات")}</h2>
          <Button
            variant="outline"
            className="b s"
            onClick={() => showOrders()}
          >
            {t("عرض كل الطلبات")}
          </Button>
        </div>
        <Records
          filterBar={false}
          t={t}
          title={t("أحدث الطلبات")}
          data={orders.slice(0, 4)}
          id={(o) => String(o.id)}
          columns={[
            {
              id: "id",
              header: t("الطلب"),
              type: "number",
              width: 112,
              accessor: (o) => o.id,
              format: (v) => formatNumber(v, digits, { useGrouping: false }),
            },
            {
              id: "name",
              header: t("العميل"),
              type: "text",
              grow: true,
              accessor: (o) => o.name,
            },
            {
              id: "status",
              header: t("الحالة"),
              type: "text",
              accessor: (o) => t(statuses[o.st][0]),
              cell: (o) => (
                <span className={"bdg " + statuses[o.st][1]}>
                  {t(statuses[o.st][0])}
                </span>
              ),
            },
            {
              id: "amt",
              header: t("المبلغ (ر.س)"),
              type: "currency",
              accessor: (o) => o.amt,
            },
          ]}
        />
      </div>
      <div className="r3">
        <section className="pn">
          <div className="ph">
            <h2>{t("المبيعات حسب المدينة")}</h2>
            <span>{t("ر.س")}</span>
          </div>
          <ul className="br">
            {cities.map(({ label: city, current: p }) => (
              <li key={city}>
                <bdi>{city}</bdi>
                <span className="tk">
                  <i
                    style={{
                      width: (p / maxCity) * 100 + "%",
                    }}
                  />
                </span>
                <span className="num">
                  <bdi>{n(p)}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="pn">
          <div className="ph">
            <h2>{t("المنتجات الأكثر مبيعًا")}</h2>
            <span>{t("المخزون المتبقي")}</span>
          </div>
          <ul className="prd">
            {products.map((product) => (
              <li key={product.id}>
                {t(product.name)}
                <span
                  className="mt"
                  style={
                    {
                      "--m": lowStock(product) ? "var(--ert)" : "var(--c1)",
                    } as React.CSSProperties
                  }
                >
                  <i style={{ width: Math.min(product.stock, 100) + "%" }} />
                </span>
                {formatNumber(Math.min(product.stock, 100) / 100, digits, {
                  style: "percent",
                })}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
