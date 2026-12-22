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
  await expect(page.getByText("المساعد قيد الإعداد")).toBeHidden()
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
  await page.getByRole("button", { name: "مخزون منخفض" }).click()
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
  expect(csv).toContain('"المدينة","\'=SUM(1,2)","123.45"')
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
