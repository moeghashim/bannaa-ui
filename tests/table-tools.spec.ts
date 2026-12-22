import { test, expect, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

async function choose(page: Page, action: string, column: string) {
  await page.getByRole("button", { name: action, exact: true }).click()
  await page.getByRole("menuitem", { name: column }).click()
  await expect(page.locator(".rec-filter-form")).toBeVisible()
}
async function accessible(page: Page, selector: string) {
  const { violations } = await new AxeBuilder({ page })
    .include(selector)
    .analyze()
  expect(
    violations.map((v) => [v.id, v.nodes.map((n) => n.failureSummary)])
  ).toEqual([])
}
test("visible filter, chip, empty recovery and focus", async ({ page }) => {
  await page.goto("./?dashboard=products")
  const trigger = page.getByRole("button", { name: "تصفية", exact: true })
  await expect(trigger).toBeVisible()
  await accessible(page, ".rec-filterbar")
  await choose(page, "تصفية", "السعر")
  await page.locator(".rec-filter-input").fill("١٠٠")
  await page.locator(".rec-filter-apply").click()
  await expect(page.locator("tr[data-ri]")).toHaveCount(1)
  await expect(trigger).toBeFocused()
  await page.locator(".rec-filter-edit").click()
  await page.locator(".rec-filter-input").fill("٢٠٠")
  await page.locator(".rec-filter-apply").click()
  await page.locator(".rec-emptycell button").click()
  await expect(page.locator("tr[data-ri]")).toHaveCount(4)
  await expect(trigger).toBeFocused()
  await choose(page, "تصفية", "المنتج")
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})
test("nested calendar stays in the date editor", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-22T12:00:00Z"))
  await page.goto("./?dashboard=orders")
  await choose(page, "تصفية", "التاريخ")
  await page.getByRole("button", { name: "فتح التقويم" }).click()
  await page.locator(".rec-filter-form").waitFor()
  await page
    .locator('[role=dialog] [role=gridcell][data-value="2026-12-22"]')
    .click()
  await page.locator(".rec-filter-apply").click()
  await expect(page.locator(".rec-filter-chip")).toContainText("ديسمبر")
  await expect(page.locator("tr[data-ri]")).toHaveCount(3)
})
test("Umm al-Qura date chips follow the provider", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-22T12:00:00Z"))
  await page.addInitScript(() =>
    localStorage.setItem(
      "bannaa",
      JSON.stringify({ digits: "arab", calendar: "islamic-umalqura" })
    )
  )
  await page.goto("./?dashboard=orders")
  const date = await page
    .locator("td[data-col=ago] .rec-cell")
    .first()
    .innerText()
  await choose(page, "تصفية", "التاريخ")
  await page.getByRole("button", { name: "فتح التقويم" }).click()
  await page.getByRole("button", { name: "اليوم", exact: true }).click()
  await page.locator(".rec-filter-apply").click()
  await expect(page.locator(".rec-filter-chip")).toContainText(date)
})
test("bulk stock validates and undo restores each row", async ({ page }) => {
  await page.goto("./?dashboard=products")
  const checks = page.locator("tbody .rec-check")
  const { y } = (await checks.first().boundingBox())!
  await checks.first().click()
  await checks.nth(1).click()
  await choose(page, "تعديل", "المخزون")
  await accessible(page, ".rec-filter-pop")
  for (const [value, error] of [
    ["", "رقمًا صالحًا"],
    ["invalid", "رقمًا صالحًا"],
    ["-1", "بين 0 و100"],
    ["101", "بين 0 و100"],
  ]) {
    await page.locator(".rec-filter-input").fill(value)
    await page.locator(".rec-filter-apply").click()
    await expect(page.locator(".rec-field-error")).toContainText(error)
  }
  await page.locator(".rec-filter-input").fill("٤٢")
  await page.locator(".rec-filter-apply").click()
  const cells = page.locator("td[data-col=stock] .rec-cell")
  await expect(cells).toHaveText(["42", "42", "71", /9/])
  expect((await checks.first().boundingBox())!.y).toBe(y)
  await page.getByRole("button", { name: "تراجع" }).click()
  await expect(cells).toHaveText(["64", "38", "71", /9/])
  await checks.first().click()
  await page.locator(".rec-bulk").getByText("إضافة").click()
  await page.locator("tbody .b").first().click()
  await expect(page.getByRole("button", { name: "تراجع" })).toHaveCount(0)
})
test("filtered selection changes only matching orders and customer totals", async ({
  page,
}) => {
  await page.goto("./?dashboard=orders")
  await choose(page, "تصفية", "الطلب")
  await page.locator(".rec-filter-input").fill("4216")
  await page.locator(".rec-filter-apply").click()
  await page.locator("thead .rec-check").click()
  await page.getByRole("searchbox").fill("4218")
  await expect(page.locator(".rec-bulk")).toContainText("صف واحد")
  await choose(page, "تعديل", "الحالة")
  await page.locator(".rec-filter-pick button").click()
  await page.getByRole("option", { name: "ملغى" }).click()
  await page.locator(".rec-filter-apply").click()
  const filter = page.getByRole("button", { name: "تصفية", exact: true })
  // Focus returns to the toolbar on the next frame and would interrupt typing.
  await expect(filter).toBeFocused()
  await page.getByRole("searchbox").clear()
  await page.locator(".rec-filter-x").click()
  await expect(filter).toBeFocused()
  await expect(page.locator("tbody .bdg").first()).toHaveText("ملغى")
  await expect(page.locator("tbody .bdg").nth(1)).toHaveText("قيد التجهيز")
  await page.locator(".sb").getByRole("link", { name: "العملاء" }).click()
  await expect(page.locator("td[data-col=total]").first()).toHaveText("0")
})
for (const width of [390, 1640])
  test(
    "cell spacing and stable selection " + width,
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height: 920 },
        hasTouch: width === 390,
      })
      await page.goto("./?dashboard=products")
      await page.locator("tbody .b").first().waitFor()
      const [a, b] = await page
        .locator("tbody .b")
        .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect()))
      expect(b.top - a.bottom).toBeGreaterThanOrEqual(7)
      const check = page.locator("tbody .rec-check").first()
      const y = (await check.boundingBox())!.y
      if (width === 390) await check.tap()
      else await check.click()
      await expect(page.locator(".rec-bulk")).toBeVisible()
      expect((await check.boundingBox())!.y).toEqual(y)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBe(width)
      await page.close()
    }
  )

test("a translated table translates its calendar", async ({ page }) => {
  // The fixture replaces every Arabic letter of a label with x.
  const x = (label: string) => label.replace(/\p{Script=Arabic}/gu, "x")
  await page.goto("tests/assistant.html?translated=orders")
  await page.locator(".rec-tool").click()
  await page.getByRole("menuitem").nth(3).click()
  const form = page.locator(".rec-filter-form")
  const field = form.getByPlaceholder(x("سنة-شهر-يوم"))
  await expect(form.locator("label")).toContainText(x("ميلادي"))
  await field.fill("0")
  await field.press("Enter")
  await form
    .getByRole("button", { name: x("فتح التقويم"), exact: true })
    .click()
  await expect(page.getByRole("alert").last()).toHaveText(
    x("التاريخ غير صالح أو غير متاح")
  )
  for (const label of ["الشهر السابق", "الشهر التالي", "اليوم", "هجري"])
    await expect(
      page.getByRole("button", { name: x(label), exact: true }).last()
    ).toBeVisible()
})
