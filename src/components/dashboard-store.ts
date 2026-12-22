"use client"
import { useState } from "react"
import { fold } from "@/lib/arabic"
import { day, type Order } from "./orders-table"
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
    orders: o,
    sales: Math.round(o * (196 + 14 * Math.sin(a * 1.7))),
    newCustomers: Math.round(o * (0.31 + 0.05 * Math.cos(a))),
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
const shares = [
  ["الرياض", 0.38],
  ["جدة", 0.25],
  ["الدمام", 0.15],
  ["مكة المكرمة", 0.12],
  ["مدن أخرى", 0.1],
] as const
const catalog = [
  { id: 1, name: "تمر عجوة المدينة", price: 85, sold: 236, stock: 64 },
  { id: 2, name: "قهوة خولانية", price: 59, sold: 162, stock: 38 },
  { id: 3, name: "عسل سدر", price: 180, sold: 129, stock: 71 },
  { id: 4, name: "زعفران", price: 42, sold: 91, stock: 9 },
]
export const restockQuantity = 20
export const lowStock = (p: (typeof catalog)[number]) => p.stock < 15
export const customerKey = (o: Order) => fold(o.name)
export function useDashboardStore(period = 30) {
  const [orders, setOrders] = useState(initial)
  const [products, setProducts] = useState(catalog)
  const [paid, setPaid] = useState(
    () => new Set(initial.filter((o) => o.st === "done").map((o) => o.id))
  )
  const customers = new Map<string, Order[]>()
  for (const order of orders) {
    const key = customerKey(order)
    const group = customers.get(key) ?? []
    group.push(order)
    customers.set(key, group)
  }
  // The historic series includes the sample orders. Only add new transactions.
  const extra = orders.slice(0, orders.length - initial.length)
  const dailySales = days.slice()
  dailySales[0] = {
    sales:
      days[0].sales +
      extra.reduce((sum, o) => sum + Math.round(o.amt * 100), 0) / 100,
    orders: days[0].orders + extra.length,
    newCustomers: days[0].newCustomers + customers.size - initial.length,
  }
  function citySales(period: number) {
    const base = days.slice(0, period).reduce((sum, d) => sum + d.sales, 0)
    const cities = shares.map(([label, fraction]) => ({
      label: String(label),
      current: Math.round(base * fraction),
    }))
    cities[cities.length - 1].current +=
      base - cities.reduce((sum, c) => sum + c.current, 0)
    for (const o of extra) {
      const city = cities.find((c) => fold(c.label) === fold(o.city))
      if (city) city.current = Math.round((city.current + o.amt) * 100) / 100
      else cities.push({ label: o.city, current: o.amt })
    }
    return cities
  }
  function createOrder({
    name,
    city,
    amt,
  }: Pick<Order, "name" | "city" | "amt">) {
    if (
      !name.trim() ||
      !city.trim() ||
      !Number.isSafeInteger(Math.round(amt * 100)) ||
      Math.round(amt * 100) <= 0
    )
      return false
    setOrders((rows) => [
      {
        name: name.trim(),
        city: city.trim(),
        amt: Math.round(amt * 100) / 100,
        id: rows[0].id + 1,
        ago: 0,
        st: "prep",
      },
      ...rows,
    ])
    return true
  }
  function completeOrders(ids: number[]) {
    setOrders((rows) =>
      rows.map((o) => (ids.includes(o.id) ? { ...o, st: "done" } : o))
    )
  }
  function restock(id: number, quantity = restockQuantity) {
    if (Number.isSafeInteger(quantity) && quantity > 0)
      setProducts((rows) =>
        rows.map((p) => (p.id === id ? { ...p, stock: p.stock + quantity } : p))
      )
  }
  function markPaid(id: number) {
    setPaid((prev) => new Set(prev).add(id))
  }
  return {
    orders,
    customers,
    products,
    dailySales,
    cities: citySales(period),
    citySales,
    paid,
    createOrder,
    completeOrders,
    restock,
    markPaid,
  }
}
export type DashboardStore = ReturnType<typeof useDashboardStore>
