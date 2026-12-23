import { test, expect } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"

const examples = [
  "name=palm&second=%23ae6430",
  "name=ink&brand=%2368378d&structure=grid&font=plex&corners=square&second=%23208579&warmth=neutral",
  "name=sumac&brand=%23a83334&structure=lines&font=naskh&corners=square",
  "name=sea&brand=%23154db3&second=%23ffca64&structure=sidebar&font=alexandria&warmth=cool&corners=round",
  "name=saffron&brand=%23ffff00&structure=sidebar&font=plex",
  "name=plum&brand=%23a23557&font=alexandria&warmth=cool",
]
for (const example of examples)
  for (const mode of ["light", "dark"]) {
    const name = new URLSearchParams(example).get("name")
    test(`theme maker ${name} ${mode}`, async ({ page }, info) => {
      await page.goto("./?themes&" + example + "&mode=" + mode)
      const preview = page.locator("#theme-preview")
      await expect(preview).toHaveAttribute("data-theme", name!)
      await expect(preview.locator(".recharts-surface").first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const axis = preview.locator(".recharts-surface text").first()
      await expect(axis).toBeVisible()
      expect(
        await axis.evaluate((el) => {
          const style = getComputedStyle(el)
          const color = style.getPropertyValue("--mu").trim()
          const rgb = color
            .slice(1)
            .match(/../g)!
            .map((x) => parseInt(x, 16))
          return style.fill === "rgb(" + rgb.join(", ") + ")"
        })
      ).toBe(true)
      await page.screenshot({
        path: info.outputPath(name + "-" + mode + ".png"),
      })
      const { violations } = await new AxeBuilder({ page })
        .include("#theme-preview")
        .analyze()
      expect(
        violations.map((v) => [
          v.id,
          ...v.nodes.map((n) => [n.target, n.failureSummary]),
        ])
      ).toEqual([])
    })
  }
test("edit, share and export", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("./?themes")
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click()
  await click("بحر")
  await click("داكن")
  await page.locator(".maker-tools input").first().fill("orchid")
  const warmth = page.getByRole("combobox", { name: "درجة الخلفية" })
  await warmth.click()
  await page.getByRole("option", { name: "محايدة" }).click()
  await click("نسخ الرابط")
  const read = () => page.evaluate(() => navigator.clipboard.readText())
  await page.goto(await read())
  await expect(page.locator("#theme-preview")).toHaveClass("dark")
  await expect(warmth).toHaveText("محايدة")
  await click("نسخ التنسيق")
  const css = await read()
  expect(css).toContain("[data-theme=orchid]")
  await click("نسخ أمر التثبيت")
  expect(await read()).toBe("npx shadcn@latest add ./theme-orchid.json")
  const download = page.waitForEvent("download")
  await click("تنزيل ملف السمة")
  const file = await download
  expect(file.suggestedFilename()).toBe("theme-orchid.json")
  const stream = await file.createReadStream()
  let json = ""
  for await (const chunk of stream) json += chunk
  expect(JSON.parse(json).files[0].content).toEqual(css)
  await click("فاجئني")
  await page.setViewportSize({ width: 390, height: 844 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(390)
})

test("dropdowns follow the site theme and keep their arrow inside", async ({
  page,
}) => {
  for (const theme of ["bannaa", "terminal", "diwan", "zellij"])
    for (const mode of ["light", "dark"]) {
      await page.goto("./?themes")
      await page.evaluate(
        (value) => localStorage.setItem("bannaa", value),
        JSON.stringify({ theme, mode })
      )
      await page.reload()
      const trigger = page.getByRole("combobox", { name: "درجة الخلفية" })
      await trigger.click()
      const list = page.getByRole("listbox")
      await expect(list).toBeVisible()
      // A browser-drawn list would ignore the theme.
      expect(
        await list.evaluate((el) => {
          const probe = document.body.appendChild(document.createElement("i"))
          probe.style.background = "var(--popover)"
          const same =
            getComputedStyle(el).backgroundColor ===
            getComputedStyle(probe).backgroundColor
          probe.remove()
          return same
        }),
        theme + " " + mode
      ).toBe(true)
      const box = (await trigger.boundingBox())!
      const arrow = (await trigger.locator("svg").boundingBox())!
      expect(arrow.x - box.x, theme + " " + mode).toBeGreaterThanOrEqual(8)
      const { violations } = await new AxeBuilder({ page })
        .include(".maker-tools")
        .analyze()
      expect(
        violations.map((v) => [v.id, ...v.nodes.map((n) => n.failureSummary)]),
        theme + " " + mode
      ).toEqual([])
    }
})
