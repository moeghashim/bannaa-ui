"use client"
import { parseNumber } from "@/lib/arabic"
import { Assistant } from "./assistant"
import { useBannaa } from "./bannaa"
import type { DashboardPage } from "./dashboard-nav"
import type { DashboardStore } from "./dashboard-store"
import { day, type Translate } from "./orders-table"
import { createStoreResponder } from "./store-assistant"

const suggestions = [
  "كيف المبيعات هذا الشهر؟",
  "المبيعات حسب المدينة",
  "ما الطلبات المتأخرة؟",
  "ما المنتجات التي أوشكت على النفاد؟",
  "أضف طلبًا جديدًا",
]
export function StoreAssistant({
  store,
  t,
  navigate,
  showOrders,
}: {
  store: DashboardStore
  t: Translate
  navigate: (page: DashboardPage) => void
  showOrders: (status?: string) => void
}) {
  const { digits, calendar } = useBannaa()
  const { orders, products, cities, dailySales } = store
  const respond = createStoreResponder(
    () => ({
      orders,
      products,
      cities: cities.map((c) => ({ name: c.label, sales: c.current })),
      daily: dailySales
        .slice(0, 30)
        .map((d, i) => ({
          date: day(i),
          sales: d.sales,
          previous: dailySales[i + 30].sales,
        }))
        .reverse(),
    }),
    { digits, calendar, t }
  )
  function act(action: string, values: Record<string, string>) {
    switch (action) {
      case "open_orders":
        return showOrders()
      case "open_late_orders":
        return showOrders("late")
      case "open_products":
        return navigate("products")
      case "create_order":
        return t(
          store.createOrder({
            name: values.customer ?? "",
            city: values.city ?? "",
            amt: parseNumber(values.amount ?? ""),
          })
            ? "أُضيف الطلب، وتجده الآن في الطلبات والعملاء والفواتير."
            : "أدخل اسم العميل والمدينة ومبلغًا أكبر من صفر"
        )
      case "restock": {
        const product = products.find((p) => p.name === values.product)
        if (!product) return t("اختر المنتج أولًا.")
        store.restock(product.id)
        return t("جُدّد المخزون، وتجد الكمية الجديدة في المنتجات.")
      }
    }
  }
  return (
    <Assistant
      respond={respond}
      suggestions={suggestions.map(t)}
      onAction={act}
      labels={{ title: t("اسأل عن متجرك") }}
    />
  )
}
