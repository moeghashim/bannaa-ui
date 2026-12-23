import { test, expect, type Locator } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"

test.beforeEach(async ({ page }) => {
  await page.goto("?blocks")
  await expect(page.locator("[data-block]")).toHaveCount(5)
})
async function error(field: Locator) {
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveAccessibleDescription(/.+/)
  const id = await field.getAttribute("aria-describedby")
  await expect(
    field
      .page()
      .getByRole("alert")
      .filter({ visible: true })
      .and(field.page().locator('[id="' + id + '"]'))
  ).toBeVisible()
}
test("login accepts Arabic digits and folded country names", async ({
  page,
}) => {
  const root = page.locator('[data-block="login"]')
  const input = root.locator('[name="contact"]')
  await input.press("Enter")
  await error(input)
  await root.getByRole("button", { name: "الهاتف المحمول" }).press("Enter")
  await root.getByPlaceholder(/ابحث/).fill("الامارات")
  const country = root.getByRole("combobox", { name: "مفتاح الدولة" })
  await expect(country).toContainText("الإمارات")
  await root.getByPlaceholder(/ابحث/).fill("")
  await country.click()
  await root.getByRole("option", { name: "الأردن" }).click()
  await expect(country).toContainText("الأردن")
  await root.getByPlaceholder(/ابحث/).fill("الامارات")
  await expect(country).toContainText("الإمارات")
  await expect(input).toHaveAttribute("dir", "ltr")
  await input.fill("٠٠٠٠٠٠٠٠٠")
  await input.press("Enter")
  await expect(root.locator("p bdi")).toHaveText("+971000000000")
  await expect(input).toBeFocused()
  await input.fill("١")
  await input.press("Enter")
  await error(input)
  await input.fill("٠١٢٣٤٥")
  await input.press("Enter")
  await expect(root.getByRole("status")).toContainText("تم التحقق")
})
test("email login", async ({ page }) => {
  const email = page.locator("input[type=email]")
  await email.fill("demo@example.com")
  await email.press("Enter")
  await expect(page.getByLabel("رمز التحقق")).toBeVisible()
})
test("settings validates profile, changes preferences and confirms deletion", async ({
  page,
}) => {
  const root = page.locator('[data-block="settings"]')
  const name = root.getByLabel("الاسم المعروض")
  await name.fill(" ")
  await name.press("Enter")
  await error(name)
  await name.fill("دار الخيال")
  await name.press("Enter")
  await expect(root.getByRole("status")).toContainText("حُفظ")
  await root.getByRole("switch").press("Space")
  await expect(root.getByRole("switch")).not.toBeChecked()
  await root.getByRole("button", { name: "ديوان" }).press("Enter")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "diwan")
  await root.getByText("حذف الحساب", { exact: true }).press("Enter")
  await page.getByRole("button", { name: /احذف حسابي/ }).press("Enter")
  await expect(root.getByRole("status")).toContainText("تأكيد")
})
test("invoice totals, digits and print", async ({ page }) => {
  const root = page.locator('[data-block="invoice"]')
  await expect(root).toContainText("2,032.63")
  await page.locator(".preferences").press("Enter")
  await page.locator(".prefs").getByText("١٢٣").press("Enter")
  await page.keyboard.press("Escape")
  await expect(root).toContainText("٢٬٠٣٢٫٦٣")
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printed = "yes")
  })
  await root.getByRole("button").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-printed", "yes")
  await page.emulateMedia({ media: "print" })
  await expect(page.locator("[data-block]:visible")).toHaveCount(1)
})
test("chat validates, streams, stops and handles mixed directions", async ({
  page,
}) => {
  const root = page.locator('[data-block="chat"]')
  await expect(root.locator("pre")).toHaveCSS("direction", "ltr")
  await expect(root.getByText(/Set the document/)).toHaveCSS("direction", "ltr")
  const input = root.getByRole("textbox")
  await input.press("Enter")
  await error(input)
  await input.fill("كيف؟")
  await input.press("Enter")
  await expect(root.getByRole("log")).toContainText("استخدم")
  await root.getByText("إيقاف الرد").press("Enter")
  await expect(root.getByRole("log")).toHaveAttribute("aria-busy", "false")
})
test("states provide keyboard actions", async ({ page }) => {
  const root = page.locator('[data-block="states"]')
  await expect(root.locator("h2")).toHaveCount(6)
  await root.getByText("إعادة المحاولة").press("Enter")
  await expect(root).toContainText("تم تنفيذ")
})
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test(theme + " " + mode, async ({ page }) => {
      await page.evaluate(
        ({ theme, mode }) =>
          localStorage.setItem("bannaa", JSON.stringify({ theme, mode })),
        { theme, mode }
      )
      await page.reload()
      await expect(page.locator("[data-block]")).toHaveCount(5)
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
      await expect(page.locator("html")).toHaveClass(
        mode === "dark" ? "dark" : ""
      )
      for (const width of [390, 768, 1360]) {
        await page.setViewportSize({ width, height: 900 })
        await page.evaluate(() => document.fonts.ready)
        expect(
          await page
            .locator("[data-block], [data-slot=table-container],html")
            .evaluateAll((nodes) =>
              nodes
                .filter((n) => n.scrollWidth > n.clientWidth + 1)
                .map((n) => [
                  n.tagName,
                  n.getAttribute("data-block"),
                  n.scrollWidth,
                  n.clientWidth,
                ])
            )
        ).toEqual([])
      }
      const results = await new AxeBuilder({ page }).include("main").analyze()
      expect(
        results.violations.map((v) => [
          v.id,
          v.nodes.map((n) => [n.target, n.failureSummary]),
        ])
      ).toEqual([])
    })
  }
