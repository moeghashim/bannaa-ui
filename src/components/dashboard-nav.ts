import {
  Sparkles,
  Home,
  ShoppingCart,
  Package,
  Users,
  Receipt,
  ChartColumn,
  Settings,
} from "lucide-react"
export const nav = [
  [Home, "الرئيسية", "home"],
  [Sparkles, "المساعد", "assistant"],
  [ShoppingCart, "الطلبات", "orders"],
  [Package, "المنتجات", "products"],
  [Users, "العملاء", "customers"],
  [Receipt, "الفواتير", "invoices"],
  [ChartColumn, "التقارير", "reports"],
  [Settings, "الإعدادات", "settings"],
] as const
export type DashboardPage = (typeof nav)[number][2]
export function dashboardPage(value: string | null) {
  return nav.find(([, , id]) => id === value)?.[2] ?? "home"
}
export function dashboardTitle(page: DashboardPage) {
  return page === "home"
    ? "أداء المتجر"
    : nav.find(([, , id]) => id === page)![1]
}
