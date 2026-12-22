import { test, expect, type Page } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"

async function audit(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      return (
        style.getPropertyValue("--background").trim() ===
          style.getPropertyValue("--bg").trim() &&
        !!style.getPropertyValue("--bg")
      )
    })
  ).toBe(true)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(page.viewportSize()!.width)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(
    violations.map((v) => [
      v.id,
      ...v.nodes.map((n) => [n.target, n.failureSummary]),
    ])
  ).toEqual([])
}
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test(theme + " " + mode, async ({ page }) => {
      await page.goto("./#" + theme)
      await page
        .getByRole("button", { name: mode === "dark" ? "داكن" : "فاتح" })
        .click()
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
      for (const width of [1360, 768, 390]) {
        await page.setViewportSize({ width, height: 920 })
        await audit(page)
      }
      const search = page.getByRole("searchbox")
      await search.fill("احمد")
      await expect(page.locator("tbody")).toContainText("أحمد")
      await search.fill("مكه")
      await expect(page.locator("tbody")).toContainText("مكة")
      await search.fill("۴۲۱۸")
      await expect(page.locator("tbody tr")).toHaveCount(1)
      await page.goto("./?gallery")
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
      for (const width of [390, 768, 1360]) {
        await page.setViewportSize({ width, height: 920 })
        await audit(page)
      }
      const tabs = page.getByRole("tab")
      await tabs.first().press("ArrowLeft")
      await expect(tabs.nth(1)).toBeFocused()
      const select = page.getByRole("combobox")
      await select.press("Enter")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await expect(select).toContainText("مكة")
      await select.press("Enter")
      await page.getByLabel("بحث في المدن").fill("ابها")
      await expect(page.getByRole("option")).toHaveText("أبها")
      await page.keyboard.press("Escape")
      const button = page.getByRole("button", { name: "مراجعة" })
      await button.press("Enter")
      await expect(page.getByRole("dialog")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(button).toBeFocused()
    })
  }
test("time axes, digit and calendar persistence", async ({ page }) => {
  await page.goto("./?gallery")
  await page.getByRole("button", { name: "١٢٣" }).click()
  await page.getByRole("button", { name: "هجري" }).click()
  for (const rtl of [false, true]) {
    if (rtl)
      await page.getByRole("button", { name: "بدء الرسم من اليمين" }).click()
    for (const chart of await page.locator("[data-slot=chart]").all()) {
      const ticks = chart.locator(".recharts-xAxis-tick-labels text")
      await expect(ticks).toHaveCount(4)
      const xs = await ticks.evaluateAll((nodes) =>
        nodes.map((n) => n.getBoundingClientRect().x)
      )
      expect(xs[0] < xs[3]).toBe(!rtl)
      await expect(chart.locator(".recharts-yAxis-tick-labels")).toContainText(
        "٠"
      )
      const axis = await chart
        .locator(".recharts-yAxis-tick-labels")
        .boundingBox()
      expect(axis!.x < Math.min(...xs)).toBe(!rtl)
    }
  }
  await page.goto("./")
  await expect(page.locator(".hd p")).toContainText("١٤٤٨")
  await page.getByRole("button", { name: "عرض كجدول" }).click()
  await expect(
    page.getByRole("table", { name: "المبيعات اليومية" })
  ).toHaveAttribute("aria-label", "المبيعات اليومية")
})
test("create an order with Arabic digits", async ({ page }) => {
  await page.goto("./")
  await page.getByRole("button", { name: "طلب جديد" }).click()
  const form = page.getByRole("dialog")
  await form.getByLabel("اسم العميل").fill("متجر تجريبي")
  await form.getByLabel("المبلغ").fill("١٢٣٫٥")
  await form.getByRole("button", { name: "إضافة الطلب" }).click()
  await expect(page.locator("tbody tr").first()).toContainText("123.5")
})
