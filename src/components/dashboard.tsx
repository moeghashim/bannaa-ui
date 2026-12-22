"use client"
import { useEffect, useRef, useState } from "react"
import {
  Store,
  ArrowUp,
  ArrowDown,
  Home,
  ShoppingCart,
  Package,
  Users,
  Receipt,
  ChartColumn,
  Settings,
  Search,
  Bell,
  Plus,
  TriangleAlert,
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatDate, formatNumber, parseNumber, plural } from "@/lib/arabic"
import { useBannaa } from "./bannaa"
import { Orders, day, type Order, type Translate } from "./orders-table"
import { ChartLine } from "./chart-line"
import "./dashboard.css"
const days = Array.from({ length: 60 }, (_, a) => {
  const w = new Date(day(a)).getUTCDay(),
    wk = w === 5 ? 1.45 : w === 4 || w === 6 ? 1.22 : 1,
    sp: number =
      ({ 25: 2.1, 24: 1.55, 26: 1.3 } as Record<number, number>)[a] || 1
  const o = Math.round(
    (25 + (59 - a) * 0.16) *
      wk *
      sp *
      (1 + 0.13 * Math.sin(a * 2.3) + 0.07 * Math.cos(a * 5.1))
  )
  return {
    o,
    s: Math.round(o * (196 + 14 * Math.sin(a * 1.7))),
    c: Math.round(o * (0.31 + 0.05 * Math.cos(a))),
  }
})
const initial: Order[] = (
  [
    ["أحمد الغامدي", "الرياض", 0, "prep", 420],
    ["إيمان القحطاني", "جدة", 0, "prep", 185],
    ["سارة العتيبي", "الدمام", 0, "ship", 760],
    ["يوسف الحربي", "الرياض", 1, "ship", 310],
    ["هدى الشمري", "أبها", 1, "late", 545],
    ["خالد الزهراني", "مكة المكرمة", 1, "done", 230],
    ["نورة الدوسري", "الرياض", 2, "done", 1280],
    ["عبدالله المطيري", "جدة", 2, "late", 395],
    ["ليلى العمري", "الرياض", 2, "done", 150],
    ["مؤمن السالم", "الدمام", 3, "ship", 670],
    ["ريم الشهري", "أبها", 3, "done", 240],
    ["فهد القرني", "جدة", 4, "late", 890],
    ["آلاء باوزير", "جدة", 4, "done", 335],
    ["ماجد العنزي", "الرياض", 5, "off", 120],
    ["منى الأحمدي", "المدينة المنورة", 5, "done", 480],
    ["طارق الجهني", "مكة المكرمة", 6, "done", 205],
    ["هيفاء السبيعي", "الرياض", 6, "done", 615],
    ["سلمى الرشيد", "الدمام", 7, "done", 275],
  ] as const
).map((r, i) => ({
  id: 4218 - i,
  name: r[0],
  city: r[1],
  ago: r[2],
  st: r[3],
  amt: r[4],
}))
const cities = [
  ["الرياض", 0.38],
  ["جدة", 0.25],
  ["الدمام", 0.15],
  ["مكة المكرمة", 0.12],
  ["مدن أخرى", 0.1],
] as const
const products = [
  ["تمر عجوة المدينة", 64],
  ["قهوة خولانية", 38],
  ["عسل سدر", 71],
  ["زعفران", 9],
] as const
const nav = [
  [Home, "الرئيسية", "home"],
  [ShoppingCart, "الطلبات", "orders"],
  [Package, "المنتجات", "products"],
  [Users, "العملاء", "orders"],
  [Receipt, "الفواتير", "orders"],
  [ChartColumn, "التقارير", "reports"],
] as const
export function Dashboard({
  translate: t = (s) => s,
}: {
  translate?: Translate
}) {
  const { digits, calendar } = useBannaa()
  const n = (v: number) => formatNumber(v, digits)
  const [orders, setOrders] = useState(initial)
  const [period, setPeriod] = useState(30)
  const [query, search] = useState("")
  const [filter, setFilter] = useState("")
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const searchBox = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        open ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement
      )
        return
      if (e.code === "Slash") {
        e.preventDefault()
        searchBox.current?.focus()
      }
      if (e.code === "KeyN") setOpen(true)
    }
    document.addEventListener("keydown", shortcut)
    return () => document.removeEventListener("keydown", shortcut)
  }, [open])
  const extra = orders.slice(0, orders.length - initial.length)
  const current = days.slice(0, period)
  current[0] = {
    ...days[0],
    s: days[0].s + extra.reduce((sum, o) => sum + o.amt, 0),
    o: days[0].o + extra.length,
  }
  const prior = days.slice(period, period * 2)
  function totals(list: typeof days) {
    const sum = (k: keyof (typeof days)[number]) =>
      list.reduce((total, d) => total + d[k], 0)
    return [sum("s"), sum("o"), sum("s") / sum("o"), sum("c")]
  }
  const now = totals(current),
    before = totals(prior)
  const late = orders.filter((o) => o.st === "late").length
  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView()
  }
  return (
    <div data-slot="dashboard" id="home" className="app" dir="rtl" lang="ar">
      <div className="cq">
        <div className="lay">
          <aside data-slot="sidebar" className="sb">
            <div className="logo">
              <Store />
              <b>{t("متجر سدرة")}</b>
            </div>
            <nav className="nav" aria-label={t("القائمة الرئيسية")}>
              {nav.map(([Icon, label, target], i) => (
                <Button
                  variant="ghost"
                  key={label}
                  aria-current={i === 0 ? "page" : undefined}
                  onClick={() => jump(target)}
                >
                  <Icon />
                  <span>{t(label)}</span>
                  {i === 1 && (
                    <span className="ct">
                      {n(
                        orders.filter((o) => o.st !== "done" && o.st !== "off")
                          .length
                      )}
                    </span>
                  )}
                </Button>
              ))}
            </nav>
            <div className="foot nav">
              <Button variant="ghost" onClick={() => window.scrollTo(0, 0)}>
                <Settings />
                <span>{t("الإعدادات")}</span>
              </Button>
              <div className="me">
                <span className="av">{t("ن")}</span>
                <span>
                  {t("نورة")}
                  <span>{t("مديرة المتجر")}</span>
                </span>
              </div>
            </div>
          </aside>
          <main className="main">
            <div className="top">
              <div className="srch">
                <Search />
                <Input
                  ref={searchBox}
                  type="search"
                  className="in"
                  aria-label={t("بحث في الطلبات")}
                  placeholder={t("ابحث عن عميل أو مدينة أو رقم طلب")}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <div className="end">
                <Button
                  variant="outline"
                  className="b ic"
                  aria-label={t("الإشعارات")}
                  onClick={() => jump("attention")}
                >
                  <Bell />
                  <i />
                </Button>
                <Dialog
                  open={open}
                  onOpenChange={(v) => {
                    setOpen(v)
                    setError("")
                  }}
                >
                  <DialogTrigger render={<Button className="b p" />}>
                    <Plus />
                    {t("طلب جديد")}
                  </DialogTrigger>
                  <DialogContent showCloseButton={false}>
                    <DialogTitle>{t("طلب جديد")}</DialogTitle>
                    <form
                      className="grid gap-4"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const data = new FormData(e.currentTarget)
                        const name = String(data.get("customer")).trim(),
                          city = String(data.get("city")).trim(),
                          amt = parseNumber(String(data.get("amount")))
                        if (
                          !name ||
                          !city ||
                          !Number.isFinite(amt) ||
                          amt <= 0
                        ) {
                          setError(
                            t("أدخل اسم العميل والمدينة ومبلغًا أكبر من صفر")
                          )
                          return
                        }
                        setOrders([
                          {
                            name,
                            city,
                            amt,
                            id: orders[0].id + 1,
                            ago: 0,
                            st: "prep",
                          },
                          ...orders,
                        ])
                        setOpen(false)
                        search("")
                        setFilter("")
                      }}
                    >
                      <label>
                        {t("اسم العميل")}
                        <Input name="customer" />
                      </label>
                      <label>
                        {t("المدينة")}
                        <Input name="city" defaultValue={t("الرياض")} />
                      </label>
                      <label>
                        {t("المبلغ (ر.س)")}
                        <Input name="amount" inputMode="decimal" />
                      </label>
                      <span role="alert">{error}</span>
                      <Button type="submit">{t("إضافة الطلب")}</Button>
                      <DialogClose
                        render={<Button variant="outline" type="button" />}
                      >
                        {t("إلغاء")}
                      </DialogClose>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            <div className="hd">
              <div>
                <h1>{t("أداء المتجر")}</h1>
                <p className="mu">
                  {formatDate(day(0), digits, calendar, { dateStyle: "full" })}
                </p>
              </div>
              <div className="seg">
                {[7, 30].map((p) => (
                  <Button
                    variant="ghost"
                    key={p}
                    aria-pressed={period === p}
                    onClick={() => setPeriod(p)}
                  >
                    {t(p === 7 ? "آخر أسبوع" : "آخر شهر")}
                  </Button>
                ))}
              </div>
            </div>
            <dl className="pn kp">
              {["المبيعات", "الطلبات", "متوسط قيمة الطلب", "عملاء جدد"].map(
                (label, i) => {
                  const change = now[i] / before[i] - 1
                  return (
                    <div key={label}>
                      <dt>{t(label)}</dt>
                      <dd className="v">
                        {n(Math.round(now[i]))}{" "}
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
            <div className="r2" id="reports">
              <ChartLine
                title={t("المبيعات اليومية")}
                data={current
                  .map((d, i) => ({
                    label: formatDate(
                      day(i),
                      digits,
                      calendar,
                      period === 7
                        ? { weekday: "long" }
                        : { month: "short", day: "numeric" }
                    ),
                    current: d.s,
                    previous: prior[i].s,
                  }))
                  .reverse()}
                labels={{
                  table: t("عرض كجدول"),
                  plot: t("عرض الرسم"),
                  category: t("اليوم"),
                  current: t("الفترة الحالية"),
                  previous: t("الفترة السابقة"),
                }}
              />
              <section className="pn at-p" id="attention">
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
                    <span className="mu sm">
                      {t("تجاوزت موعد التسليم المتوقع")}
                    </span>
                    <Button
                      variant="outline"
                      className="b s"
                      onClick={() => {
                        search("")
                        setFilter("late")
                        jump("orders")
                      }}
                    >
                      {t("عرض الطلبات المتأخرة")}
                    </Button>
                  </li>
                  <li>
                    <strong>
                      <Package />
                      {t("مخزون منخفض")}
                    </strong>
                    <span className="mu sm">
                      {t("يكفي الزعفران ليوم أو يومين")}
                    </span>
                    <Button
                      variant="outline"
                      className="b s"
                      onClick={() => jump("products")}
                    >
                      {t("عرض المخزون")}
                    </Button>
                  </li>
                  <li>
                    <strong>
                      <MessageSquare />
                      {t("رسالة بانتظار الرد")}
                    </strong>
                    <span className="mu sm">
                      {t("هدى تسأل عن موعد وصول طلبها")}
                    </span>
                  </li>
                </ul>
              </section>
            </div>
            <Orders
              key={JSON.stringify([filter, query, orders.length])}
              t={t}
              rows={orders}
              query={query}
              filter={filter}
              onFilter={setFilter}
              complete={(ids) =>
                setOrders(
                  orders.map((o) =>
                    ids.includes(o.id) ? { ...o, st: "done" } : o
                  )
                )
              }
            />
            <div className="r3">
              <section className="pn">
                <div className="ph">
                  <h2>{t("المبيعات حسب المدينة")}</h2>
                  <span>{t("ر.س")}</span>
                </div>
                <ul className="br">
                  {cities.map(([city, p]) => (
                    <li key={city}>
                      {t(city)}
                      <span className="tk">
                        <i style={{ width: (p / 0.38) * 100 + "%" }} />
                      </span>
                      <span className="num">{n(Math.round(now[0] * p))}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="pn" id="products">
                <div className="ph">
                  <h2>{t("المنتجات الأكثر مبيعًا")}</h2>
                  <span>{t("المخزون المتبقي")}</span>
                </div>
                <ul className="prd">
                  {products.map(([product, p]) => (
                    <li key={product}>
                      {t(product)}
                      <span
                        className="mt"
                        style={
                          {
                            "--m": p < 15 ? "var(--ert)" : "var(--c1)",
                          } as React.CSSProperties
                        }
                      >
                        <i style={{ width: p + "%" }} />
                      </span>
                      {formatNumber(p / 100, digits, { style: "percent" })}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </main>
        </div>
      </div>
      <div
        role="region"
        aria-label={t("اختصارات لوحة المفاتيح")}
        className="stl"
      >
        <span>/ {t("بحث")}</span>
        <span>
          <bdi>N</bdi> {t("طلب جديد")}
        </span>
      </div>
    </div>
  )
}
