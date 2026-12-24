"use client"
import { useEffect, useRef, type ReactNode } from "react"
import { Maximize2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { parseNumber } from "@/lib/arabic"
import { Assistant, assistantLabels } from "./assistant"
import { useBannaa } from "./bannaa"
import type { DashboardPage } from "./dashboard-nav"
import { translated } from "./dashboard-pages"
import type { DashboardStore } from "./dashboard-store"
import { screenLabels } from "./generate"
import { day, type Translate } from "./orders-table"
import { createStoreResponder } from "./store-assistant"

export const suggestions = [
  "كيف المبيعات هذا الشهر؟",
  "المبيعات حسب المدينة",
  "ما الطلبات المتأخرة؟",
  "ما المنتجات التي أوشكت على النفاد؟",
  "أضف طلبًا جديدًا",
]
/** Its own page, beside another page, over a page on small screens, or closed. */
export type ChatMode = "page" | "side" | "cover" | "closed"

// One element for every mode, so a conversation and its forms survive the move.
export function ChatPanel({
  mode,
  label,
  onClose,
  children,
}: {
  mode: ChatMode
  label: string
  onClose: () => void
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const listOpen = useRef(false)
  useEffect(() => {
    const el = panel.current!
    if (mode === "side")
      el.querySelector("textarea")?.focus({ preventScroll: true })
    if (mode !== "cover") return
    // The top layer covers the whole window, whatever contains the dashboard.
    el.popover = "manual"
    el.showPopover?.()
    const behind: Element[] = []
    for (let at: Element = el; at.parentElement; at = at.parentElement) {
      if (at === document.body) break
      for (const other of at.parentElement.children)
        if (other !== at && !other.hasAttribute("inert")) {
          other.setAttribute("inert", "")
          behind.push(other)
        }
    }
    // Not the text field, which would open a phone's keyboard over the chat.
    if (!el.contains(document.activeElement)) el.focus()
    return () => {
      behind.forEach((other) => other.removeAttribute("inert"))
      el.hidePopover?.()
      el.removeAttribute("popover")
    }
  }, [mode])
  const panelled = mode === "side" || mode === "cover"
  return (
    <div
      ref={panel}
      className="chat"
      data-mode={mode}
      hidden={mode === "closed"}
      inert={mode === "closed"}
      tabIndex={panelled ? -1 : undefined}
      role={
        mode === "cover"
          ? "dialog"
          : mode === "side"
            ? "complementary"
            : undefined
      }
      aria-modal={mode === "cover" || undefined}
      aria-label={panelled ? label : undefined}
      // An open list inside the chat closes first. Look before it reacts.
      onKeyDownCapture={() => {
        listOpen.current = !!panel.current?.querySelector(
          "[aria-haspopup][aria-expanded=true]"
        )
      }}
      onKeyDown={(e) => {
        if (
          panelled &&
          e.key === "Escape" &&
          !e.defaultPrevented &&
          !listOpen.current &&
          !e.nativeEvent.isComposing
        ) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      {children}
    </div>
  )
}

export function ChatPanelActions({
  t,
  onPage,
  onClose,
}: {
  t: Translate
  onPage: () => void
  onClose: () => void
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("فتح المحادثة في صفحتها")}
        onClick={onPage}
      >
        <Maximize2 aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("إغلاق المحادثة")}
        onClick={onClose}
      >
        <X aria-hidden />
      </Button>
    </>
  )
}

// Every answer covers the same days, whatever period another page shows.
const period = 30
export function StoreAssistant({
  store,
  t,
  question,
  actions,
  navigate,
  showOrders,
}: {
  store: DashboardStore
  t: Translate
  question?: { id: number; text: string }
  actions?: ReactNode
  navigate: (page: DashboardPage) => void
  showOrders: (status?: string) => void
}) {
  const { digits, calendar } = useBannaa()
  const { orders, products, dailySales } = store
  const respond = createStoreResponder(
    () => ({
      orders,
      products: products.map((p) => ({ ...p, name: t(p.name) })),
      cities: store
        .citySales(period)
        .map((c) => ({ name: t(c.label), sales: c.current })),
      daily: dailySales
        .slice(0, period)
        .map((d, i) => ({
          date: day(i),
          sales: d.sales,
          previous: dailySales[i + period].sales,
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
        const product = products.find((p) => t(p.name) === values.product)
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
      question={question}
      actions={actions}
      onAction={act}
      labels={{
        ...translated({ ...assistantLabels, ...screenLabels }, t),
        title: t("اسأل عن متجرك"),
      }}
    />
  )
}
