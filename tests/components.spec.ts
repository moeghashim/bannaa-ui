import { test, expect, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { readFileSync } from "node:fs"

const ids = Array.from(
  readFileSync("src/component-examples.tsx", "utf8").matchAll(
    /\bid: "([\w-]+)"/g
  ),
  (m) => m[1]
)
async function open(page: Page) {
  await page.goto("?components")
  await expect(page.locator("[data-demo]")).toHaveCount(ids.length)
  await page.evaluate(() => document.fonts.ready)
}
for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
  for (const mode of ["light", "dark"]) {
    test.describe(`Arabic components ${theme} ${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.addInitScript(
          (settings) =>
            localStorage.setItem("bannaa", JSON.stringify(settings)),
          { theme, mode }
        )
      })
      test("layout, focus and axe", async ({ page }) => {
        const errors: string[] = []
        page.on("pageerror", (e) => errors.push(e.message))
        page.on("console", (m) => {
          if (m.type() === "error") errors.push(m.text())
        })
        await page.addInitScript(
          (settings) =>
            localStorage.setItem("bannaa", JSON.stringify(settings)),
          { theme, mode, digits: "arab" }
        )
        await open(page)
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
        expect(
          await page
            .locator("html")
            .evaluate((n) => n.classList.contains("dark"))
        ).toBe(mode === "dark")
        await expect(page.locator("#table td").last()).toHaveText(
          new Intl.NumberFormat("ar-u-nu-arab").format(12)
        )
        const demos = page.locator("[data-demo]")
        expect(
          await demos.evaluateAll((nodes) =>
            nodes.map((n) => n.getAttribute("data-demo"))
          )
        ).toEqual(ids)
        for (const width of [360, 1280]) {
          await page.setViewportSize({ width, height: 850 })
          await page.evaluate(() => document.fonts.ready)
          // ResponsiveContainer observes resize after layout.
          await expect
            .poll(() =>
              page
                .locator("[data-demo=chart]")
                .evaluate((n) => n.scrollWidth - n.clientWidth)
            )
            .toBeLessThanOrEqual(1)
          expect
            .soft(
              await demos.evaluateAll((nodes) =>
                nodes
                  .filter(
                    (n) =>
                      n.scrollWidth > n.clientWidth + 1 ||
                      getComputedStyle(n).direction !== "rtl" ||
                      Array.from(
                        n.querySelectorAll(
                          "button, label, [data-slot=badge],input:not([type=range])"
                        )
                      ).some(
                        (el) =>
                          el.clientHeight > 0 &&
                          el.scrollHeight > el.clientHeight + 2 &&
                          getComputedStyle(el).overflowY === "hidden"
                      )
                  )
                  .map((n) => n.getAttribute("data-demo"))
              ),
              String(width)
            )
            .toEqual([])
        }
        const { violations } = await new AxeBuilder({ page })
          .include("main")
          .analyze()
        expect
          .soft(violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
          .toEqual([])
        await page.keyboard.press("Tab")
        const focusFailures = await demos.evaluateAll((nodes) =>
          nodes.flatMap((n) =>
            Array.from(
              n.querySelectorAll<HTMLElement>(
                "button, input, textarea, a, select, [tabindex='0']"
              )
            ).flatMap((el) => {
              if (!el.getClientRects().length || el.tabIndex < 0) return []
              el.focus({ preventScroll: true })
              return el.matches(":focus-visible") &&
                parseFloat(getComputedStyle(el).outlineWidth) < 2
                ? [n.getAttribute("data-demo")]
                : []
            })
          )
        )
        expect(focusFailures).toEqual([])
        const mirrored = page.locator(
          "#breadcrumb svg,#pagination svg,#carousel svg"
        )
        await expect(mirrored).toHaveCount(5)
        expect(
          await mirrored.evaluateAll((nodes) =>
            nodes.every((n) => getComputedStyle(n).rotate === "180deg")
          )
        ).toBe(true)
        expect(errors).toEqual([])
      })
      test("RTL arrows move focus and values in visual order", async ({
        page,
      }) => {
        await open(page)
        for (const [id, selector] of Object.entries({
          "radio-group": "button",
          tabs: "button",
          "toggle-group": "button",
          menubar: "button",
          "navigation-menu": "a",
          questionnaire: "input",
        })) {
          const list = page.locator(`[data-demo="${id}"] ${selector}`)
          await list.first().focus()
          await page.keyboard.press("ArrowLeft")
          await expect.soft(list.nth(1), id).toBeFocused()
          await page.keyboard.press("ArrowRight")
          await expect.soft(list.first(), id).toBeFocused()
        }
        for (const [selector, attr] of [
          ["[role=slider]", "value"],
          ["[data-slot=resizable-handle]", "aria-valuenow"],
        ]) {
          const handle = page.locator(selector)
          const before = Number(await handle.getAttribute(attr))
          await handle.press("ArrowLeft")
          await expect
            .poll(async () => Number(await handle.getAttribute(attr)))
            .toBeGreaterThan(before)
          await handle.press("ArrowRight")
          await expect(handle).toHaveAttribute(attr, String(before))
        }
        const day = page.locator('[role=gridcell][tabindex="0"]')
        const start = await day.getAttribute("data-value")
        await day.press("ArrowLeft")
        await expect
          .poll(async () => Date.parse((await day.getAttribute("data-value"))!))
          .toEqual(Date.parse(start!) + 86400000)
        await day.press("ArrowRight")
        await expect(day).toHaveAttribute("data-value", start!)
        const viewport = page.locator("[data-slot=carousel-viewport]")
        const slides = page.locator("[data-slot=carousel-item]")
        await viewport.press("ArrowLeft")
        await expect(slides.last()).toHaveAttribute("data-active", "")
        await viewport.press("ArrowRight")
        await expect(slides.first()).toHaveAttribute("data-active", "")
      })
      test("folding and snippet copy", async ({ page, context }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"])
        await open(page)
        for (const [id, q] of [
          ["command", "اضافه"],
          ["combobox", "ابها"],
        ]) {
          await page.locator(`#${id} input`).fill(q)
          await expect(
            page.locator(`[data-slot=${id}-item]:visible`)
          ).toHaveCount(1)
          await page.keyboard.press("Escape")
        }
        await page.locator("main input[type=search]").fill("اوامر")
        await expect(page.locator("article")).toHaveCount(1)
        await page.locator("summary").click()
        await page.locator("details button").last().click()
        expect(
          await page.evaluate(() => navigator.clipboard.readText())
        ).toContain("import { arabicFilter }")
      })
      test("RTL submenu keys and placement", async ({ page }) => {
        // Leave room on the left, or the submenu correctly flips to the right.
        await page.setViewportSize({ width: 1600, height: 900 })
        await open(page)
        for (const id of ["dropdown-menu", "context-menu", "menubar"]) {
          const demo = page.locator(`[data-demo="${id}"]`)
          if (id === "context-menu") await demo.click({ button: "right" })
          else await demo.locator("button").first().click()
          const sub = page.getByRole("menuitem", { name: "مشاركة" })
          await sub.press("ArrowLeft")
          const child = page.getByRole("menuitem", { name: "نسخ العنوان" })
          await expect(child).toBeFocused()
          await expect(
            child.locator("xpath=ancestor::*[@data-side][1]")
          ).toHaveAttribute("data-side", "left")
          await page.keyboard.press("ArrowRight")
          await expect(sub).toBeFocused()
          await page.keyboard.press("Escape")
          await expect(sub).toBeHidden()
        }
      })
      test("Arabic OTP slots follow horizontal arrows", async ({ page }) => {
        await open(page)
        const otp = page.locator("#input-otp input")
        await otp.fill("١٢٣")
        const slots = page.locator("[data-slot=otp-input-slot]")
        await expect(slots.nth(2)).toHaveText("٣")
        await otp.press("ArrowRight")
        await expect(slots.nth(2)).toHaveAttribute("data-active", "true")
        await otp.press("ArrowLeft")
        await expect(slots.last()).toHaveAttribute("data-active", "true")
      })
      test("physical edges and logical popup alignment", async ({ page }) => {
        await open(page)
        for (const id of [
          "sheet",
          "drawer",
          "sidebar",
          "popover",
          "dropdown-menu",
          "select",
          "dialog",
          "alert-dialog",
          "tooltip",
          "hover-card",
          "toast",
        ]) {
          const trigger = page
            .locator(`[data-demo="${id}"]`)
            .locator("button,a")
            .last()
          const slot =
            (
              {
                sheet: "dialog-content",
                sidebar: "sidebar-container",
                "dropdown-menu": "menu-content",
                toast: "toast",
              } as Record<string, string>
            )[id] ?? id + "-content"
          if (["tooltip", "hover-card"].includes(id)) await trigger.hover()
          else await trigger.click()
          const popup = page.locator(`[data-slot="${slot}"]:visible`).first()
          await expect(popup, id).toBeVisible()
          await expect(popup).toHaveCSS("direction", "rtl")
          if (["sheet", "drawer", "sidebar"].includes(id)) {
            await expect(popup).toHaveAttribute("data-side", "right")
            await expect
              .poll(async () =>
                Math.abs(
                  await popup.evaluate(
                    (n) => n.getBoundingClientRect().right - innerWidth
                  )
                )
              )
              .toBeLessThan(2)
          }
          if (["popover", "dropdown-menu", "select"].includes(id)) {
            const edge = await trigger.evaluate(
              (n) => n.getBoundingClientRect().right
            )
            await expect
              .poll(async () =>
                Math.abs(
                  (await popup.evaluate(
                    (n) => n.getBoundingClientRect().right
                  )) - edge
                )
              )
              .toBeLessThan(3)
          }
          if (id === "sidebar")
            await page.locator("#sidebar button").first().click()
          else {
            await page.mouse.move(0, 0)
            await page.keyboard.press("Escape")
          }
        }
      })

      test("Chart time axis stays chronological", async ({ page }) => {
        await open(page)
        const chart = page.locator("#chart [role=application]")
        const tip = page.locator("#chart .recharts-tooltip-wrapper")
        await chart.focus()
        await chart.press("ArrowRight")
        await expect(tip).toContainText("12")
        await chart.press("ArrowLeft")
        await expect(tip).toContainText("8")
      })
    })
  }
