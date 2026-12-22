import { test, expect, type Page } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"

test.use({ viewport: { width: 390, height: 844 } })
const triggers = (page: Page) =>
  page.getByRole("button", { name: "فتح التقويم" })
const day = (page: Page, iso: string) =>
  page.locator(`[role=dialog] [role=gridcell][data-value="${iso}"]`)

test("Arabic input, selection, keyboard and RTL across calendar boundaries", async ({
  page,
}) => {
  await page.goto("./?components")
  const input = page.getByLabel("التاريخ (ميلادي)")
  await input.fill("٢٠٢٤-٠٣-٣١")
  await input.press("Enter")
  await expect(input).toHaveValue("2024-03-31")
  await triggers(page).first().click()
  await expect(day(page, "2024-03-31")).toBeFocused()
  await expect(day(page, "2024-03-31")).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowLeft")
  await expect(day(page, "2024-04-01")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(day(page, "2024-03-31")).toBeFocused()
  await page.getByRole("dialog").getByRole("button", { name: "هجري" }).click()
  await expect(
    page.locator("[role=dialog] [role=gridcell][data-value]")
  ).toHaveCount(30)
  await day(page, "2024-04-09").focus()
  await page.keyboard.press("ArrowLeft")
  await expect(day(page, "2024-04-10")).toBeFocused()
  await page.keyboard.press("PageUp")
  await expect(day(page, "2024-03-11")).toBeFocused()
  await page.keyboard.press("End")
  await expect(day(page, "2024-03-16")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByLabel("التاريخ (هجري)")).toHaveValue("1445-09-06")
  await expect(triggers(page).first()).toBeFocused()
})
test("range selection in Umm al-Qura with Arabic digits", async ({ page }) => {
  await page.goto("./?components")
  await page.locator(".strip .preferences").click()
  await page.getByRole("button", { name: "هجري", exact: true }).click()
  await page.getByRole("button", { name: "١٢٣" }).click()
  await page.keyboard.press("Escape")
  const start = page.getByLabel("من تاريخ (هجري)")
  await start.fill("1445-09-01")
  await start.press("Enter")
  await triggers(page).last().click()
  await day(page, "2024-03-13").click()
  await expect(start).toHaveValue("١٤٤٥-٠٩-٠١")
  await expect(page.getByLabel("إلى تاريخ (هجري)")).toHaveValue("١٤٤٥-٠٩-٠٣")
  await triggers(page).last().click()
  await day(page, "2024-03-15").click()
  await day(page, "2024-03-11").click()
  await expect(page.getByLabel("إلى تاريخ (هجري)")).toHaveValue("١٤٤٥-٠٩-٠٥")
})
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test("picker " + theme + " " + mode, async ({ page }) => {
      await page.goto("./?components#" + theme)
      await page.locator(".strip .preferences").click()
      await page
        .getByRole("button", { name: mode === "dark" ? "داكن" : "فاتح" })
        .click()
      await page.keyboard.press("Escape")
      await triggers(page).first().click()
      const dialog = page.getByRole("dialog")
      await expect(dialog).toBeVisible()
      await dialog.getByRole("button", { name: "هجري" }).click()
      await page.evaluate(() => document.fonts.ready)
      await expect(dialog).toBeInViewport({ ratio: 1 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(390)
      const { violations } = await new AxeBuilder({ page })
        .include('[role="dialog"]')
        .analyze()
      expect(violations.map((v) => [v.id, v.nodes[0].failureSummary])).toEqual(
        []
      )
    })
  }

test("rejects invalid typed dates and clamps keyboard navigation at the table limits", async ({
  page,
}) => {
  await page.goto("./?components")
  await page.locator(".strip .preferences").click()
  await page.getByRole("button", { name: "هجري", exact: true }).click()
  await page.keyboard.press("Escape")
  const input = page.getByLabel("التاريخ (هجري)")
  for (const invalid of ["1403-01-30", "1355-12-29", "1501-01-01"]) {
    await input.fill(invalid)
    await input.press("Enter")
    await expect(input).toHaveAttribute("aria-invalid", "true")
  }
  for (const [date, key, typed] of [
    ["1937-03-14", "ArrowRight", "1356-01-01"],
    ["2077-11-16", "ArrowLeft", "1500-12-30"],
  ]) {
    await input.fill(typed)
    await input.press("Enter")
    await triggers(page).first().click()
    await expect(day(page, date)).toBeFocused()
    await page.keyboard.press(key)
    await expect(day(page, date)).toBeFocused()
    await page.keyboard.press("Escape")
  }
})
test("published Muharram 1409 date in input, header and accessible day label", async ({
  page,
}) => {
  await page.goto("./?components")
  const input = page.getByLabel("التاريخ (ميلادي)")
  await input.fill("1988-08-13")
  await input.press("Enter")
  await triggers(page).first().click()
  await page.getByRole("dialog").getByRole("button", { name: "هجري" }).click()
  await expect(page.getByRole("dialog").getByRole("grid")).toHaveAccessibleName(
    /محرم 1409/
  )
  await expect(day(page, "1988-08-13")).toHaveAccessibleName(/1 محرم 1409/)
  await expect(page.getByLabel("التاريخ (هجري)")).toHaveValue("1409-01-01")
})

for (const query of ["date=2026-02-30", "date=1937-03-13&hijri"]) {
  test("recover invalid controlled value " + query, async ({ page }) => {
    await page.goto("./tests/hijri.html?" + query)
    const input = page.getByRole("textbox")
    await expect(input).toHaveAttribute("aria-invalid", "true")
    await expect(page.getByRole("alert")).toBeVisible()
    await triggers(page).click()
    await page.getByRole("button", { name: "اليوم" }).click()
    await expect(page.locator("output")).toHaveText("2026-02-15")
    await expect(input).not.toHaveAttribute("aria-invalid", "true")
  })
}
test("recover a range after its start falls below min", async ({ page }) => {
  await page.goto("./tests/hijri.html?range")
  const end = page.getByRole("textbox").last()
  await end.fill("2026-01-12")
  await end.press("Enter")
  await expect(page.locator("output")).toHaveText("2026-01-01,2026-01-10")
  await end.fill("2026-01-13")
  await end.press("Enter")
  await expect(page.locator("output")).toHaveText("2026-01-01,2026-01-10")
  const start = page.getByRole("textbox").first()
  await start.fill("2026-01-06")
  await start.press("Enter")
  await expect(page.locator("output")).toHaveText("2026-01-06,2026-01-13")
})
test("Gregorian birth dates before the table remain editable", async ({
  page,
}) => {
  await page.goto("./tests/hijri.html?date=1937-03-13")
  const input = page.getByRole("textbox")
  await expect(input).toHaveValue("1937-03-13")
  await triggers(page).click()
  await day(page, "1937-03-12").click()
  await expect(page.locator("output")).toHaveText("1937-03-12")
})
