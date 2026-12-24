import { readFileSync } from "node:fs"
import { test, expect, type Page } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"
const pages = [
  "الرئيسية",
  "المساعد",
  "الطلبات",
  "المنتجات",
  "العملاء",
  "الفواتير",
  "التقارير",
  "الإعدادات",
]
const link = (page: Page, name: string) =>
  page.locator(".sb").getByRole("link", { name })
test("dashboard routes, history and shortcuts", async ({ page }) => {
  await page.goto("./?dashboard=products&lang=en#terminal")
  const title = page.locator("h1")
  await expect(title).toHaveText("المنتجات")
  await page.reload()
  await expect(title).toHaveText("المنتجات")
  await link(page, "العملاء").click()
  await expect(page).toHaveURL(/dashboard=customers&lang=en#terminal$/)
  await expect(page.locator(".strip a[lang=ar]")).toHaveAttribute(
    "href",
    /dashboard=customers#terminal$/
  )
  await page.goBack()
  await expect(title).toHaveText("المنتجات")
  await page.goForward()
  await expect(title).toHaveText("العملاء")
  for (const name of pages) {
    await link(page, name).click()
    const heading = name === pages[0] ? "أداء المتجر" : name
    await expect(title).toHaveText(heading)
    await expect(title).toBeFocused()
    await expect(page).toHaveTitle(new RegExp(heading))
    await expect(link(page, name)).toHaveAttribute("aria-current", "page")
  }
  await page.keyboard.press("/")
  const search = page.getByRole("searchbox")
  await expect(search).toBeFocused()
  await search.pressSequentially("4218")
  await expect(search).toBeFocused()
  await expect(title).toHaveText("الطلبات")
  await expect(page.locator("tbody tr")).toHaveCount(1)
  await search.blur()
  await page.keyboard.press("n")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.goto("./?dashboard=unknown")
  await expect(title).toHaveText("أداء المتجر")
})
test("attention, completion, stock and profile", async ({ page }) => {
  await page.goto("./?dashboard")
  await page.getByText("عرض الطلبات المتأخرة").click()
  await expect(page.locator("tbody .bdg")).toHaveText([
    "متأخر",
    "متأخر",
    "متأخر",
  ])
  await page.locator("tbody .rec-check").first().click()
  await page.getByText("تحديد كمكتمل").click()
  await expect(page.locator("tbody .bdg")).toHaveCount(2)
  await link(page, "الرئيسية").click()
  await expect(page.locator(".at")).toContainText("طلبان متأخران")
  await page.getByText("عرض المخزون").click()
  await expect(page.locator("tbody tr")).toHaveCount(1)
  await page.getByRole("button", { name: /إضافة/ }).click()
  await page.getByRole("button", { name: /^الكل / }).click()
  await expect(
    page.locator("tbody tr").filter({ hasText: "زعفران" })
  ).toContainText("29")
  await link(page, "الإعدادات").click()
  await page.getByLabel("الاسم المعروض").fill("مدير المتجر")
  await page.getByText("حفظ الاسم").click()
  await expect(page.locator(".me")).toContainText("مدير المتجر")
})
test("one transaction across pages and safe CSV", async ({ page }) => {
  await page.goto("./?dashboard=products")
  await page.getByRole("button", { name: "طلب جديد" }).click()
  const form = page.getByRole("dialog")
  await form.getByLabel("اسم العميل").fill("عميل تجريبي")
  await form.getByLabel("المدينة").fill("=SUM(1,2)")
  await form.getByLabel("المبلغ").fill("123.45")
  await form.getByText("إضافة الطلب").click()
  await link(page, "الرئيسية").click()
  await expect(page.locator("tbody tr").first()).toContainText("عميل تجريبي")
  await page.getByText("عرض كل الطلبات").click()
  await expect(page.locator("tbody tr").first()).toContainText("عميل تجريبي")
  await link(page, "العملاء").click()
  await page.getByRole("button", { name: "عميل تجريبي", exact: true }).click()
  await expect(page.locator("tbody tr")).toHaveCount(1)
  await expect(page.locator("tbody")).toContainText("4219")
  await link(page, "الفواتير").click()
  await page.getByRole("button", { name: "4219", exact: true }).click()
  await expect(page.locator(".bannaa-invoice")).toContainText("123.45")
  await expect(page.getByRole("button", { name: "طباعة" })).toBeVisible()
  await page.getByText("تحديد كمدفوعة").click()
  await page.getByText("كل الفواتير").click()
  await expect(page.locator("tbody tr").first()).not.toContainText("غير مدفوعة")
  await link(page, "التقارير").click()
  await page.getByText("آخر أسبوع").click()
  const download = page.waitForEvent("download")
  await page.getByText("تنزيل CSV").click()
  const csv = readFileSync(await (await download).path(), "utf8")
  expect(csv.startsWith('\ufeff"التصنيف"')).toBe(true)
  expect(csv.split("\r\n")).toHaveLength(14)
  expect(csv).toContain('"مدينة","\'=SUM(1,2)","123.45"')
})
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test("dashboard layouts " + theme + " " + mode, async ({ page }) => {
      await page.addInitScript(
        (settings) => localStorage.setItem("bannaa", JSON.stringify(settings)),
        { theme, mode }
      )
      await page.goto("./?dashboard#" + theme)
      for (const name of pages) {
        await page.setViewportSize({ width: 1360, height: 920 })
        await link(page, name).click()
        await expect(link(page, name)).toHaveAttribute("aria-current", "page")
        const { violations } = await new AxeBuilder({ page })
          .include("[data-slot=dashboard]")
          .withRules(["color-contrast"])
          .analyze()
        expect(
          violations.flatMap((v) =>
            v.nodes.map((n) => [name, n.target, n.failureSummary])
          )
        ).toEqual([])
        for (const width of [1360, 390, 360]) {
          await page.setViewportSize({ width, height: 920 })
          await expect(link(page, name)).toBeInViewport({ ratio: 1 })
          await expect
            .poll(() =>
              page.evaluate(() => document.documentElement.scrollWidth)
            )
            .toBeLessThanOrEqual(width)
        }
      }
    })
  }

test("the assistant answers from the store and changes it", async ({
  page,
}) => {
  await page.goto("./?dashboard=assistant")
  const composer = page.getByRole("textbox", { name: "اكتب رسالتك" })
  await expect(composer).toBeInViewport({ ratio: 1 })
  await composer.fill("المتاخرة")
  await composer.press("Enter")
  const reply = page.getByRole("log").getByText("الطلبات المتأخرة")
  await expect(reply.first()).toHaveCSS("direction", "rtl")
  await page.getByRole("button", { name: "فتح الطلبات المتأخرة" }).click()
  await expect(page.locator("h1")).toHaveText("الطلبات")
  await expect(page.locator("tbody .bdg")).toHaveCount(3)
  await page.goBack()
  await composer.fill("أضف طلبًا")
  await composer.press("Enter")
  await page.getByLabel("العميل", { exact: true }).fill("عميل من المساعد")
  await page.getByLabel("المدينة", { exact: true }).fill("أبها")
  const submit = page.getByRole("button", { name: "إنشاء الطلب" })
  await submit.click()
  await expect(page.getByRole("log")).toContainText("مبلغًا أكبر من صفر")
  await page.getByLabel("المبلغ (ر.س)").fill("٢٥٠")
  await submit.click()
  await expect(page.getByRole("log")).toContainText("أُضيف الطلب")
  await composer.fill("المخزون")
  await composer.press("Enter")
  await page.getByRole("button", { name: "تجديد المخزون" }).click()
  await expect(page.getByRole("log")).toContainText("اختر المنتج أولًا.")
  await page.getByRole("combobox", { name: "المنتج" }).click()
  await page.getByRole("option", { name: "زعفران" }).click()
  await page.getByRole("button", { name: "تجديد المخزون" }).click()
  await expect(page.getByRole("log")).toContainText("جُدّد المخزون")
  await link(page, "المنتجات").click()
  await expect(
    page.locator("tbody tr").filter({ hasText: "زعفران" })
  ).toContainText("29")
  await link(page, "العملاء").click()
  await expect(page.locator("tbody:visible")).toContainText("عميل من المساعد")
  await link(page, "المساعد").click()
  await expect(page.getByRole("log")).toContainText("أُضيف الطلب")
  await page.locator("h1").focus()
  await page.keyboard.press("n")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await page.locator("h1").focus()
  await page.keyboard.press("/")
  await expect(page.getByRole("searchbox")).toBeFocused()
})
test("settings stays in view on long pages", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 700 })
  await page.goto("./?dashboard")
  await expect(link(page, "الإعدادات")).toBeInViewport({ ratio: 1 })
  await page.evaluate(() => window.scrollTo(0, 700))
  await expect(link(page, "الإعدادات")).toBeInViewport({ ratio: 1 })
})

test("the assistant covers the same days whatever period is shown", async ({
  page,
}) => {
  await page.goto("./?dashboard")
  await page.getByText("آخر أسبوع").click()
  await link(page, "المساعد").click()
  const composer = page.getByRole("textbox", { name: "اكتب رسالتك" })
  const log = page.getByRole("log")
  await composer.fill("المبيعات حسب المدينة")
  await composer.press("Enter")
  await log.getByRole("button", { name: "عرض كجدول" }).click()
  const cells = await log.locator("tbody tr td:last-child").allInnerTexts()
  const total = cells.reduce((n, s) => n + Number(s.replace(/\D/g, "")), 0)
  await composer.fill("كيف المبيعات؟")
  await composer.press("Enter")
  await expect(log).toContainText(total.toLocaleString("en"))
})

test("the chat title, messages and input share the same edges", async ({
  page,
}) => {
  await page.goto("./?dashboard=assistant")
  const chat = page.locator("[data-slot=assistant]")
  const composer = chat.getByRole("textbox")
  await composer.fill("المبيعات حسب المدينة")
  await composer.press("Enter")
  await expect(chat.locator("form [data-slot=card] svg").first()).toBeVisible()
  // The last run stands in for systems whose scrollbars take up space.
  for (const [width, scrollbar] of [
    [1920, 0],
    [1360, 0],
    [390, 0],
    [1360, 11],
  ]) {
    await page.setViewportSize({ width, height: 900 })
    if (scrollbar)
      await chat
        .locator("[data-slot=message-scroller-viewport]")
        .evaluate((el: HTMLElement, size) => {
          el.style.scrollbarWidth = "none"
          el.style.borderInlineEnd = `${size}px solid transparent`
        }, scrollbar)
    const edges = await chat.evaluate((root) => {
      const box = (el: Element) => el.getBoundingClientRect()
      const card = box(root)
      const inset = (el: Element) => ({
        start: Math.round(card.right - box(el).right),
        end: Math.round(box(el).left - card.left),
      })
      const [question, reply] = root.querySelector("[role=log]")!.children
      const field = root.querySelector("textarea")!
      return {
        header: inset(root.querySelector("header")!),
        question: inset(question).end,
        reply: inset(reply),
        chart: inset(reply.querySelector("[data-slot=card] [data-slot=card]")!),
        form: inset(field.closest("form")!),
        heights: [field, field.nextElementSibling!].map((el) =>
          Math.round(box(el).height)
        ),
      }
    })
    const inset = width < 640 ? 12 : 20
    const both = { start: inset, end: inset }
    expect(edges).toEqual({
      header: both,
      question: inset,
      reply: both,
      chart: both,
      form: both,
      heights: [44, 44],
    })
  }
})

test("the chat box floats above each page and asks the assistant", async ({
  page,
}) => {
  await page.goto("./?dashboard")
  const bar = page.locator("[data-slot=chat-bar]")
  const field = bar.getByRole("textbox", { name: "اكتب سؤالك" })
  const send = bar.getByRole("button", { name: "إرسال" })
  const log = page.getByRole("log")
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 800 })
    // Long and short pages, at the top and scrolled to the end.
    for (const name of ["الرئيسية", "الإعدادات"]) {
      await link(page, name).click()
      for (const y of [0, 99999]) {
        await page.evaluate((top) => window.scrollTo(0, top), y)
        await expect(field).toBeInViewport({ ratio: 1 })
      }
      // At the end of the page, the box covers nothing.
      const gap = await page.evaluate(
        () =>
          document
            .querySelector("[data-slot=chat-bar]")!
            .getBoundingClientRect().top -
          document.querySelector(".main")!.getBoundingClientRect().bottom
      )
      expect(gap).toBeGreaterThanOrEqual(0)
    }
  }
  await page.setViewportSize({ width: 1360, height: 800 })
  await link(page, "الطلبات").click()
  await expect(send).toBeDisabled()
  await field.focus()
  await page.keyboard.press("Tab")
  await expect(field).toHaveValue("ما الطلبات المتأخرة؟")
  await page.keyboard.press("Tab")
  await expect(send).toBeFocused()
  await send.press("Enter")
  await expect(page.locator("h1")).toHaveText("المساعد")
  await expect(bar).toHaveCount(0)
  await expect(log.getByText("ما الطلبات المتأخرة؟")).toHaveCount(1)
  await expect(log.getByRole("button", { name: /فتح الطلبات/ })).toBeVisible()
  // The next question joins the same conversation.
  await link(page, "المنتجات").click()
  await bar.getByRole("button", { name: "أسئلة مقترحة" }).click()
  await page.getByRole("menuitem", { name: "المبيعات حسب المدينة" }).click()
  await expect(log.getByText("ما الطلبات المتأخرة؟")).toHaveCount(1)
  await expect(log.getByText("المبيعات حسب المدينة").first()).toBeVisible()
  await expect(log.locator(".recharts-surface").first()).toBeVisible()
  await link(page, "العملاء").click()
  await bar.getByRole("button", { name: "فتح المحادثة" }).click()
  await expect(page.locator("h1")).toHaveText("المساعد")
})
