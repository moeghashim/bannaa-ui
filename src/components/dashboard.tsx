"use client"
import { useEffect, useRef, useState } from "react"
import { Store, Search, Bell, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatDate, formatNumber, parseNumber } from "@/lib/arabic"
import { useBannaa } from "./bannaa"
import { Orders, day, type Translate } from "./orders-table"
import { Overview } from "./dashboard-overview"
import "./dashboard.css"
import {
  Products,
  Customers,
  Invoices,
  Preferences,
  translated,
} from "./dashboard-pages"
import {
  ChatPanel,
  ChatPanelActions,
  StoreAssistant,
  suggestions,
  type ChatMode,
} from "./dashboard-assistant"
import { ChatBar, chatBarCopy } from "./chat-bar"
import { useDashboardStore } from "./dashboard-store"
import { nav, dashboardTitle, type DashboardPage } from "./dashboard-nav"
export type { DashboardPage } from "./dashboard-nav"

// The question the chat box offers on each page.
const offers: Partial<Record<DashboardPage, string>> = {
  home: suggestions[0],
  orders: suggestions[2],
  products: suggestions[3],
  customers: suggestions[1],
  reports: suggestions[1],
}

export function Dashboard({
  page: controlled,
  onPageChange,
  href,
  chatBar = true,
  translate: t = (s) => s,
}: {
  translate?: Translate
  page?: DashboardPage
  onPageChange?: (page: DashboardPage) => void
  href?: (page: DashboardPage) => string
  chatBar?: boolean
}) {
  const { digits, calendar } = useBannaa()
  const n = (v: number) => formatNumber(v, digits)
  const [internal, setPage] = useState<DashboardPage>("home")
  const page = controlled ?? internal
  const [period, setPeriod] = useState(30)
  const store = useDashboardStore(period)
  const { orders } = store
  const [name, save] = useState(t("نورة"))
  const [notifications, toggle] = useState(true)
  const [customer, select] = useState<string>()
  const [low, setLow] = useState(false)
  const [visited, visit] = useState(false)
  const [question, ask] = useState<{ id: number; text: string }>()
  const [chatting, chat] = useState(false)
  const [wide, setWide] = useState(true)
  const mode: ChatMode =
    page === "assistant"
      ? "page"
      : !chatting
        ? "closed"
        : wide
          ? "side"
          : "cover"
  if (mode !== "closed" && !visited) visit(true)
  const frame = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Below this width the page and the chat do not fit side by side.
    const observer = new ResizeObserver(([entry]) =>
      setWide(entry.contentRect.width >= 960)
    )
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  const closing = useRef(false)
  function closeChat() {
    closing.current = true
    chat(false)
  }
  useEffect(() => {
    if (chatting || !closing.current) return
    closing.current = false
    frame.current
      ?.querySelector<HTMLElement>("[data-slot=chat-bar] button")
      ?.focus()
  }, [chatting])
  const sidebar = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(page)
  const searching = useRef(false)
  const attention = useRef<HTMLElement>(null)
  function navigate(next: DashboardPage) {
    // The chat has its own page there, and on a small screen it hides the new one.
    if (next === "assistant" || mode === "cover") chat(false)
    setPage(next)
    onPageChange?.(next)
  }
  useEffect(() => {
    if (
      sidebar.current &&
      sidebar.current.scrollWidth > sidebar.current.clientWidth
    )
      sidebar.current
        .querySelector("[aria-current]")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" })
    if (previous.current !== page) {
      if (!searching.current) heading.current?.focus({ preventScroll: true })
      searching.current = false
      window.scrollTo(0, 0)
      previous.current = page
    }
  }, [page])
  const [query, search] = useState("")
  const [filter, setFilter] = useState("")
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  function showOrders(status = "") {
    search("")
    setFilter(status)
    navigate("orders")
  }
  const searchBox = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        open ||
        mode === "cover" ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,textarea,select,[contenteditable]"))
      )
        return
      if (e.code === "Slash") {
        e.preventDefault()
        // The assistant page has no search box, so go to the page that does.
        if (page === "assistant") {
          searching.current = true
          showOrders()
        }
        requestAnimationFrame(() => searchBox.current?.focus())
      }
      if (e.code === "KeyN") {
        e.preventDefault()
        setError("")
        setOpen(true)
      }
    }
    document.addEventListener("keydown", shortcut)
    return () => document.removeEventListener("keydown", shortcut)
  })
  return (
    <div data-slot="dashboard" className="app" dir="rtl" lang="ar">
      <div ref={frame} className="cq">
        <div className="lay">
          <aside data-slot="sidebar" className="sb">
            <div className="sbi">
              <div className="logo">
                <Store />
                <b>{t("متجر سدرة")}</b>
              </div>
              <nav
                ref={sidebar}
                className="nav"
                aria-label={t("القائمة الرئيسية")}
              >
                {nav.map(([Icon, label, target]) => {
                  const content = (
                    <>
                      <Icon />
                      <span>{t(label)}</span>
                      {target === "orders" && (
                        <span className="ct">
                          {n(
                            orders.filter(
                              (o) => o.st !== "done" && o.st !== "off"
                            ).length
                          )}
                        </span>
                      )}
                    </>
                  )
                  const props = {
                    "aria-current":
                      target === page ? ("page" as const) : undefined,
                  }
                  function go() {
                    setLow(false)
                    select(undefined)
                    if (target === "orders") showOrders()
                    else navigate(target)
                  }
                  return href ? (
                    <a
                      key={target}
                      {...props}
                      href={href(target)}
                      onClick={(e) => {
                        if (
                          e.button ||
                          e.ctrlKey ||
                          e.metaKey ||
                          e.shiftKey ||
                          e.altKey
                        )
                          return
                        e.preventDefault()
                        go()
                      }}
                    >
                      {content}
                    </a>
                  ) : (
                    <Button
                      key={target}
                      {...props}
                      variant="ghost"
                      onClick={go}
                    >
                      {content}
                    </Button>
                  )
                })}
              </nav>
              <div className="foot">
                <div className="me">
                  <span className="av">{Array.from(name)[0]}</span>
                  <span>
                    <bdi>{name}</bdi>
                    <span>{t("مديرة المتجر")}</span>
                  </span>
                </div>
              </div>
            </div>
          </aside>
          <div className={"col" + (mode === "side" ? " beside" : "")}>
            <main className={"main" + (page === "assistant" ? " talk" : "")}>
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
                    onChange={(e) => {
                      search(e.target.value)
                      if (page !== "orders") {
                        searching.current = true
                        setFilter("")
                        navigate("orders")
                      }
                    }}
                  />
                </div>
                <div className="end">
                  <Button
                    variant="outline"
                    className="b ic"
                    aria-label={t("الإشعارات")}
                    onClick={() => {
                      if (page !== "home") navigate("home")
                      requestAnimationFrame(() =>
                        attention.current?.scrollIntoView()
                      )
                    }}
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
                          if (!store.createOrder({ name, city, amt })) {
                            setError(
                              t("أدخل اسم العميل والمدينة ومبلغًا أكبر من صفر")
                            )
                            return
                          }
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
                  <h1 ref={heading} tabIndex={-1}>
                    {t(dashboardTitle(page))}
                  </h1>
                  {page === "home" && (
                    <p className="mu">
                      {formatDate(day(0), digits, calendar, {
                        dateStyle: "full",
                      })}
                    </p>
                  )}
                </div>
                {/* In the heading, so an edit does not move the table. */}
                <div role="status" className="ms-auto flex items-center gap-2">
                  {store.undo && (
                    <>
                      {t("تم التعديل")}
                      <Button
                        className="b s"
                        variant="outline"
                        onClick={store.undo}
                      >
                        {t("تراجع")}
                      </Button>
                    </>
                  )}
                </div>
                {(page === "home" || page === "reports") && (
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
                )}
              </div>
              {(page === "home" || page === "reports") && (
                <Overview
                  page={page}
                  t={t}
                  store={store}
                  period={period}
                  attention={attention}
                  showOrders={showOrders}
                  showLow={() => {
                    setLow(true)
                    navigate("products")
                  }}
                  showCustomer={(key) => {
                    select(key)
                    navigate("customers")
                  }}
                />
              )}
              {page === "orders" && (
                <Orders
                  t={t}
                  rows={orders}
                  query={query}
                  filter={filter}
                  onFilter={setFilter}
                  complete={store.completeOrders}
                  onBulkEdit={store.editOrders}
                />
              )}
              {page === "products" && (
                <Products store={store} t={t} initialLow={low} />
              )}
              {page === "customers" && (
                <Customers store={store} t={t} initialKey={customer} />
              )}
              {page === "invoices" && <Invoices store={store} t={t} />}
              {page === "settings" && (
                <Preferences
                  t={t}
                  name={name}
                  save={save}
                  notifications={notifications}
                  toggle={toggle}
                />
              )}
            </main>
            {chatBar && mode === "closed" && (
              <ChatBar
                key={page}
                suggestion={t(offers[page] ?? suggestions[0])}
                suggestions={suggestions.map(t)}
                labels={translated(chatBarCopy, t)}
                onExpand={() => chat(true)}
                onSend={(text) => {
                  ask((last) => ({ id: (last?.id ?? 0) + 1, text }))
                  chat(true)
                }}
              />
            )}
            {visited && (
              <ChatPanel mode={mode} label={t("المساعد")} onClose={closeChat}>
                <StoreAssistant
                  store={store}
                  t={t}
                  question={question}
                  navigate={navigate}
                  showOrders={showOrders}
                  actions={
                    mode !== "page" && (
                      <ChatPanelActions
                        t={t}
                        onPage={() => navigate("assistant")}
                        onClose={closeChat}
                      />
                    )
                  }
                />
              </ChatPanel>
            )}
          </div>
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
