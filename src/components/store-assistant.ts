import {
  fold,
  formatDate,
  formatNumber,
  type Calendar,
  type Digits,
} from "@/lib/arabic"
import type { Order } from "./orders-table"
import { statuses } from "./orders"
import type { AssistantProps } from "./assistant"
import { validateScreen, type ScreenSpec } from "./screen-catalogue"

export type StoreSnapshot = {
  orders: readonly Order[]
  products: readonly { name: string; stock: number }[]
  cities: readonly { name: string; sales: number }[]
  daily: readonly { date: number; sales: number; previous: number }[]
}
type Item = ScreenSpec["sections"][number]["items"][number]
type Options = {
  digits?: Digits
  calendar?: Calendar
  t?: (text: string) => string
}
function answer(
  question: string,
  { orders, products, cities, daily }: StoreSnapshot,
  { digits, calendar, t = (s) => s }: Options
): [string, ...Item[]] {
  const q = fold(question)
  const words = new Set(q.split(/[^\p{L}\p{N}]+/u))
  const has = (...terms: string[]) =>
    terms.some((term) =>
      /^[a-z]+$/i.test(term) ? words.has(fold(term)) : q.includes(fold(term))
    )
  const button = (label: string, action: string): Item => ({
    type: "button",
    label: t(label),
    action,
  })
  const stat = (label: string, value: number): Item => ({
    type: "stat",
    label: t(label),
    value,
  })
  const table = (rows: readonly Order[]): Item => ({
    type: "table",
    columns: ["الطلب", "العميل", "المدينة", "الحالة", "المبلغ (ر.س)"].map(t),
    rows: rows
      .slice(0, 30)
      .map((o) => [
        formatNumber(o.id, digits, { useGrouping: false }),
        o.name,
        o.city,
        t(statuses[o.st][0]),
        o.amt,
      ]),
  })
  if (
    has("طلب", "order") &&
    has("أضف", "إضافة", "جديد", "add", "new", "create")
  )
    return [
      t("أدخل تفاصيل الطلب الجديد."),
      { type: "input", name: "customer", label: t("العميل") },
      { type: "input", name: "city", label: t("المدينة") },
      { type: "input", name: "amount", label: t("المبلغ (ر.س)") },
      button("إنشاء الطلب", "create_order"),
    ]
  if (has("متأخر", "late", "overdue", "delayed")) {
    const late = orders.filter((o) => o.st === "late")
    return [
      t(late.length ? "الطلبات المتأخرة" : "لا توجد طلبات متأخرة."),
      table(late),
      button("فتح الطلبات المتأخرة", "open_late_orders"),
    ]
  }
  if (has("مخزون", "نفاد", "stock", "inventory", "restock")) {
    const low = products
      .filter((p) => p.stock <= 20)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 20)
    return low.length
      ? [
          t("منتجات أوشكت على النفاد"),
          {
            type: "list",
            items: low.map(
              (p) =>
                p.name +
                " · " +
                formatNumber(p.stock / 100, digits, { style: "percent" })
            ),
          },
          {
            type: "select",
            label: t("المنتج"),
            name: "product",
            options: low.map((p) => p.name),
          },
          button("تجديد المخزون", "restock"),
          button("فتح المنتجات", "open_products"),
        ]
      : [
          t("لا توجد منتجات منخفضة المخزون."),
          button("فتح المنتجات", "open_products"),
        ]
  }
  if (has("المدن", "مدينة", "city", "cities")) {
    const data = cities
      .slice(0, 40)
      .map((c) => ({ label: c.name, current: c.sales }))
    const label = t("المبيعات حسب المدينة (ر.س)")
    return data.length > 1
      ? [label, { type: "bar", label, data }]
      : data.length
        ? [label, stat(data[0].label, data[0].current)]
        : [t("لا توجد بيانات للمدن.")]
  }
  if (has("مبيعات", "sales", "revenue")) {
    const data = daily.slice(-40).map((d) => ({
      label: formatDate(d.date, digits, calendar, {
        day: "numeric",
        month: "short",
      }),
      current: d.sales,
    }))
    return daily.length
      ? [
          t("ملخّص المبيعات"),
          stat(
            "إجمالي المبيعات (ر.س)",
            daily.reduce((n, d) => n + d.sales, 0)
          ),
          stat(
            "الفترة السابقة (ر.س)",
            daily.reduce((n, d) => n + d.previous, 0)
          ),
          ...(data.length > 1
            ? [
                {
                  type: "line" as const,
                  label: t("المبيعات اليومية (ر.س)"),
                  data,
                },
              ]
            : []),
          button("فتح الطلبات", "open_orders"),
        ]
      : [t("لا توجد بيانات للمبيعات.")]
  }
  const matching = orders.filter((o) =>
    fold(o.name)
      .split(/\s+/)
      .some((part) => part.length > 1 && words.has(part))
  )
  const exact = matching.filter((o) => has(o.name))
  if (matching.length)
    return [
      t("طلبات العملاء المطابقين"),
      table(exact.length ? exact : matching),
      button("فتح الطلبات", "open_orders"),
    ]
  return [
    t(
      "يمكنني عرض المبيعات حسب اليوم أو المدينة، والطلبات المتأخرة أو طلبات عميل باسمه، والمخزون المنخفض، وإضافة طلب."
    ),
  ]
}
function pause(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    function done() {
      clearTimeout(timer)
      signal.removeEventListener("abort", done)
      resolve()
    }
    const timer = setTimeout(done, 100)
    signal.addEventListener("abort", done, { once: true })
  })
}
export function createStoreResponder(
  getStore: () => StoreSnapshot,
  options: Options = {}
) {
  const respond: AssistantProps["respond"] = async function* (history, signal) {
    signal.throwIfAborted()
    const [text, ...items] = answer(
      history.at(-1)?.text ?? "",
      getStore(),
      options
    )
    const reduced =
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    for (const part of reduced ? [text] : (text.match(/\S+\s*/g) ?? [])) {
      if (!reduced) await pause(signal)
      signal.throwIfAborted()
      yield { type: "text", text: part }
    }
    for (let n = reduced ? items.length : 1; n > 0 && n <= items.length; n++) {
      if (!reduced) await pause(signal)
      signal.throwIfAborted()
      const shown = items.slice(0, n)
      const stats = shown.filter((item) => item.type === "stat")
      const rest = shown.filter((item) => item.type !== "stat")
      const result = validateScreen({
        sections: [
          ...(stats.length ? [{ layout: "grid", items: stats }] : []),
          ...(rest.length ? [{ layout: "stack", items: rest }] : []),
        ],
      })
      if (!result.success) throw result.error
      yield { type: "screen", spec: result.data }
    }
  }
  return Object.assign(respond, { demo: true })
}
