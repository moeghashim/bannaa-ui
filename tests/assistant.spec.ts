import { test, expect, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
async function ask(page: Page, text: string) {
  const input = page.getByLabel("اكتب رسالتك")
  await input.fill(text)
  await input.press("Enter")
  await expect(page.getByRole("log")).toContainText(text)
  await expect(page.getByRole("log")).toHaveAttribute("aria-busy", "false")
}
test.beforeEach(async ({ page }) => {
  await page.goto("tests/assistant.html")
})
test("keyboard, abort, retry and reset", async ({ page }) => {
  const input = page.getByLabel("اكتب رسالتك")
  await input.fill("a")
  await input.press("Shift+Enter")
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true })
  await expect(input).toHaveValue("a\n")
  await input.fill("wait")
  await input.press("Enter")
  await page.getByText("إيقاف الرد").click()
  await expect(page.locator("output")).toHaveText("aborted")
  await expect(input).toBeFocused()
  await ask(page, "invalid")
  await expect(page.getByText("إعادة المحاولة")).toBeVisible()
  await ask(page, "fail")
  await page.getByText("إعادة المحاولة").click()
  await expect(page.getByRole("log")).toContainText("يمكنني عرض")
  await page.getByText("محادثة جديدة").click()
  await expect(input).toBeFocused()
  await expect(page.getByRole("log")).not.toContainText("fail")
})
test("a question from the page is sent once, even with id 0", async ({
  page,
}) => {
  await page.goto("tests/assistant.html?ask")
  const log = page.getByRole("log")
  await expect(log).toContainText("يمكنني عرض")
  await ask(page, "sales")
  await expect(log.getByText("سؤال من الصفحة")).toHaveCount(1)
})
test("order form updates the store", async ({ page }) => {
  await page.getByText("أضف طلبًا").click()
  await page.getByLabel("العميل").fill("سجل")
  await page.getByLabel("المدينة").fill("أبها")
  await page.getByLabel("المبلغ").fill("54")
  await page.getByText("إنشاء الطلب").click()
  await expect(page.getByRole("log")).toContainText("تم تنفيذ الإجراء")
  await ask(page, "طلبات سجل")
  await expect(page.getByRole("table")).toContainText("أبها")
})
test("only follows at the end", async ({ page }) => {
  await ask(page, "late orders")
  const view = page.locator('[data-slot="message-scroller-viewport"]')
  await expect
    .poll(() =>
      view.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)
    )
    .toBeLessThan(5)
  await view.hover()
  await page.mouse.wheel(0, -1200)
  await expect.poll(() => view.evaluate((e) => e.scrollTop)).toBe(0)
  await ask(page, "sales")
  await expect(view).toHaveJSProperty("scrollTop", 0)
})
for (const width of [360, 390])
  test("phone " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await ask(page, "late orders")
    await expect(page.getByRole("table")).toBeVisible()
    await ask(page, "sales")
    await expect(page.locator(".recharts-wrapper")).toBeVisible()
    await expect(page.getByLabel("اكتب رسالتك")).toBeInViewport()
    expect(
      await page.evaluate(() =>
        Math.max(
          ...[
            document.documentElement,
            document.querySelector('[data-slot="message-scroller-viewport"]')!,
          ].map((e) => e.scrollWidth - e.clientWidth)
        )
      )
    ).toBe(0)
  })
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  test("contrast " + theme, async ({ page }) => {
    for (const mode of ["light", "dark"]) {
      await page.evaluate(
        (settings) => localStorage.setItem("bannaa", JSON.stringify(settings)),
        { theme, mode }
      )
      await page.reload()
      await ask(page, "add order")
      // Measure settled colours, not a button halfway between two modes.
      await page.evaluate(() =>
        Promise.allSettled(document.getAnimations().map((a) => a.finished))
      )
      const { violations } = await new AxeBuilder({ page })
        .withRules(["color-contrast"])
        .analyze()
      expect(violations).toEqual([])
    }
  })
test("streaming form stays inactive until completion", async ({ page }) => {
  await page.goto("tests/assistant.html?hold")
  await page.getByText("المخزون", { exact: true }).click()
  const action = page.getByText("تجديد المخزون")
  await expect(action).toBeDisabled()
  await page.evaluate(() => window.dispatchEvent(new Event("finish")))
  await expect(action).toBeEnabled()
  await page.getByRole("combobox").click()
  await page.getByRole("option", { name: "دفتر" }).click()
  await action.click()
  await expect(page.locator("output")).toHaveText(
    JSON.stringify(["restock", { product: "دفتر" }])
  )
})

test("a translated dashboard translates the whole assistant", async ({
  page,
}) => {
  await page.goto("tests/assistant.html?translated")
  const assistant = page.locator("[data-slot=assistant]")
  const composer = assistant.getByRole("textbox")
  async function check() {
    const text = await assistant.evaluate((root) =>
      [root, ...root.querySelectorAll("*")]
        .flatMap((el) => [
          el.getAttribute("aria-label"),
          el.getAttribute("placeholder"),
          ...Array.from(el.childNodes, (n) =>
            n.nodeType === Node.TEXT_NODE ? n.textContent : ""
          ),
        ])
        .filter((s) => s && /\p{Script=Arabic}{2}/u.test(s))
    )
    expect(text).toEqual([])
  }
  await check()
  for (const question of ["sales by city", "stock", "unknown"]) {
    await composer.fill(question)
    await composer.press("Enter")
    await expect(assistant.getByRole("log")).toHaveAttribute(
      "aria-busy",
      "false"
    )
    await check()
  }
})
