import { readFileSync } from "node:fs"
import { test, expect, type Page } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"

const items = JSON.parse(readFileSync("registry.json", "utf8")).items

async function audit(page: Page) {
  await page.locator("main").waitFor()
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
      await page.goto("./?dashboard#" + theme)
      await page.locator(".strip .preferences").click()
      await page
        .getByRole("button", { name: mode === "dark" ? "داكن" : "فاتح" })
        .click()
      await page.keyboard.press("Escape")
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
      for (const width of [1360, 768, 390]) {
        await page.setViewportSize({ width, height: 920 })
        await audit(page)
      }
      const items = await page.locator(".sb nav a").evaluateAll((buttons) =>
        buttons.map((button) => {
          const rect = button.getBoundingClientRect()
          const icon = button.querySelector("svg")!.getBoundingClientRect()
          return {
            start: rect.x,
            end: rect.x + rect.width,
            width: rect.width,
            offset: Math.abs(icon.x + icon.width / 2 - rect.x - rect.width / 2),
          }
        })
      )
      expect(items.length).toBeGreaterThan(1)
      items.forEach((item, i) => {
        expect(item.width).toBe(items[0].width)
        expect(item.offset).toBeLessThan(1)
        if (i) expect(item.end).toBeLessThanOrEqual(items[i - 1].start)
      })
      await page.goto("./?components")
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
      for (const width of [390, 768, 1360]) {
        await page.setViewportSize({ width, height: 920 })
        await audit(page)
      }
      const tabs = page.getByRole("tab")
      await tabs.first().press("ArrowLeft")
      await expect(tabs.nth(1)).toBeFocused()
      const select = page.locator("#bannaa-components").getByRole("combobox")
      await select.press("Enter")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await expect(select).toContainText("مكة")
      await select.press("Enter")
      await page.getByLabel("بحث في المدن").fill("ابها")
      await expect(page.locator("[data-slot=select-item]:visible")).toHaveText(
        "أبها"
      )
      await page.keyboard.press("Escape")
      const button = page
        .locator("#bannaa-components")
        .getByRole("button", { name: "مراجعة" })
      await button.press("Enter")
      await expect(page.getByRole("dialog")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(button).toBeFocused()
    })
  }
test("time axes, digit and calendar persistence", async ({ page }) => {
  await page.goto("./?components")
  await page.locator(".strip .preferences").click()
  await page.getByRole("button", { name: "١٢٣" }).click()
  await page.getByRole("button", { name: "هجري" }).click()
  await page.keyboard.press("Escape")
  const bars = page.locator("#bannaa-components .recharts-bar-rectangle path")
  await expect(bars).toHaveCount(8)
  for (const bar of await bars.all())
    expect((await bar.boundingBox())!.width).toBeLessThanOrEqual(24)
  for (const rtl of [false, true]) {
    if (rtl)
      await page.getByRole("button", { name: "بدء الرسم من اليمين" }).click()
    for (const chart of await page
      .locator("#bannaa-components [data-slot=chart]")
      .all()) {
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
  await page.goto("./?dashboard")
  await expect(page.locator(".hd p")).toContainText("١٤٤٨")
  await page.getByRole("button", { name: "عرض كجدول" }).click()
  await expect(
    page.getByRole("table", { name: "المبيعات اليومية" })
  ).toHaveAttribute("aria-label", "المبيعات اليومية")
})
test("create an order with Arabic digits", async ({ page }) => {
  await page.goto("./?dashboard")
  await page.getByRole("button", { name: "طلب جديد" }).click()
  const form = page.getByRole("dialog")
  await form.getByLabel("اسم العميل").fill("متجر تجريبي")
  await form.getByLabel("المبلغ").fill("١٢٣٫٥")
  await form.getByRole("button", { name: "إضافة الطلب" }).click()
  await expect(page.locator("tbody tr").first()).toContainText("123.5")
})
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test("public " + theme + " " + mode, async ({ page }) => {
      await page.addInitScript(
        (settings) => localStorage.setItem("bannaa", JSON.stringify(settings)),
        { theme, mode }
      )
      for (const route of ["./", "?install"]) {
        await page.goto(route + "#" + theme)
        if (route === "./")
          await expect(page.locator(".stage form")).toHaveAttribute(
            "aria-busy",
            "false"
          )
        else
          // One entry per registry item, plus the new-project command.
          await expect(page.locator("article")).toHaveCount(items.length + 1)
        for (const width of [390, 768, 1360]) {
          await page.setViewportSize({ width, height: 920 })
          await page.locator(".preferences").press("Enter")
          await expect(page.locator(".prefs")).toBeVisible()
          await audit(page)
          await page.keyboard.press("Escape")
          await expect(page.locator(".preferences")).toBeFocused()
        }
      }
    })
  }
test("English, settings, Arabic interactions and copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  await page.goto("./#terminal")
  await page.getByText("English").click()
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(page.locator(".stage form")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("blockquote")).toHaveText(
    "أنشئ شاشة لحجز موعد في العيادة مع عرض الفترات المتاحة."
  )
  await page.getByRole("button", { name: "For your agent" }).click()
  expect(await clipboard()).toMatch(
    /llms.txt.*SKILL.md\n.*npx shadcn@latest init .*dashboard\n.*start$/
  )
  await page.locator(".command button").click()
  expect(await clipboard()).toMatch(
    /shadcn@latest init .*bannaa-ui\/dashboard$/
  )
  await page
    .locator(".start")
    .getByRole("button", { name: /مشروع قائم|Existing project/ })
    .click()
  await page.locator(".command button").click()
  expect(await clipboard()).toMatch(/bannaa-ui\/start$/)
  await page.getByRole("searchbox").fill("احمد")
  await expect(page.locator(".proof")).toContainText("أحمد")
  await page.getByText("Switch to Hijri").click()
  await page.getByText("Switch digits").click()
  await expect(page.locator(".proof")).toContainText("١٢٬٣٤٥")
  await page.getByRole("button", { name: "فاتورة", exact: true }).click()
  await page.locator(".samples button").last().press("Enter")
  await expect(page.locator(".stage")).toHaveAttribute("data-theme", "zellij")
  await expect(page.locator(".stage")).toContainText("فاتورة خدمات التصميم")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "zellij")
  await page.getByRole("link", { name: "Install", exact: true }).click()
  await page.locator("article button").last().press("Enter")
  expect(await clipboard()).toMatch(/theme-zellij$/)
})
test("playback pauses and changes example and theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("./#bannaa")
  await page.getByRole("button", { name: "إيقاف مؤقت" }).click()
  await expect(page.locator(".stage form")).toHaveAttribute("aria-busy", "true")
  await page.getByRole("button", { name: "متابعة", exact: true }).click()
  await expect(page.locator(".stage")).toHaveAttribute(
    "data-theme",
    "terminal",
    { timeout: 13000 }
  )
  await expect(page.locator("html")).toHaveAttribute("data-theme", "bannaa")
})
test("mobile navigation and theme maker preferences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("./?lang=en#diwan")
  await page.getByRole("button", { name: "Menu" }).press("Enter")
  await page.locator(".mobile-pages").getByText("Theme maker").press("Enter")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "diwan")
  await page.getByRole("button", { name: "Display settings" }).press("Enter")
  await expect(page.locator(".prefs [role=group]")).toHaveCount(2)
  await expect(page.locator(".prefs")).toContainText("Digits")
  await expect(page.locator(".prefs")).toContainText("Calendar")
})

test("site styles leave the dashboard top bar intact", async ({ page }) => {
  await page.setViewportSize({ width: 2000, height: 900 })
  await page.goto("./?dashboard")
  const box = async (selector: string) =>
    (await page.locator(selector).boundingBox())!
  const search = await box("[data-slot=dashboard] .srch")
  const actions = await box("[data-slot=dashboard] .top .end")
  const bar = await box("[data-slot=dashboard] .top")
  expect(search.width).toBe(420)
  expect(search.y + search.height / 2).toBeCloseTo(
    actions.y + actions.height / 2,
    0
  )
  expect(search.x + search.width).toBeCloseTo(bar.x + bar.width, 0)
  expect(actions.x).toBeCloseTo(bar.x, 0)
  const app = await box("[data-slot=dashboard]")
  for (const selector of [".strip", ".site-footer"]) {
    const edge = await box(selector)
    expect([edge.x, edge.width]).toEqual([app.x, app.width])
  }
})

test("the menu stays in the same place on every page", async ({ page }) => {
  for (const width of [1920, 1100, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const places = new Set<string>()
    for (const query of [
      "",
      "?generate",
      "?components",
      "?blocks",
      "?dashboard",
      "?dashboard=assistant",
      "?themes",
      "?install",
    ]) {
      await page.goto("./" + query)
      await page.locator(".strip + *").waitFor()
      await page.evaluate(() => document.fonts.ready)
      places.add(
        await page.locator(".strip").evaluate((strip) =>
          JSON.stringify(
            [strip, ...strip.querySelectorAll("a, button")].map((item) => {
              const { x, y, width, height } = item.getBoundingClientRect()
              return [x, y, width, height].map(Math.round)
            })
          )
        )
      )
    }
    expect([...places], `at ${width}px`).toHaveLength(1)
  }
})

test("dashboard Arabic order search", async ({ page }) => {
  await page.goto("./?dashboard")
  const search = page.getByRole("searchbox")
  await search.fill("احمد")
  await expect(page.locator("tbody")).toContainText("أحمد")
  await search.fill("مكه")
  await expect(page.locator("tbody")).toContainText("مكة")
  await search.fill("۴۲۱۸")
  await expect(page.locator("tbody tr")).toHaveCount(1)
})
