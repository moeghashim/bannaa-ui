import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "bannaa",
      JSON.stringify({ digits: "arab", calendar: "islamic-umalqura" })
    )
  )
  await page.goto("tests/data-table.html")
  await expect(page.locator('[data-cell="0:0"]')).toBeVisible()
})
for (const dir of ["rtl", "ltr"]) {
  test("navigation and pin " + dir, async ({ page }) => {
    await page.locator("main").evaluate((el, d) => (el.dir = d), dir)
    const first = page.locator('[data-cell="0:0"]')
    await first.focus()
    await page.keyboard.press(dir === "rtl" ? "ArrowLeft" : "ArrowRight")
    await expect(page.locator('[data-cell="0:1"]')).toBeFocused()
    const x = (await first.boundingBox())!.x
    const viewport = page.locator(".rec-viewport")
    await viewport.evaluate(
      (el, d) => (el.scrollLeft = d === "rtl" ? -300 : 300),
      dir
    )
    expect(
      Math.abs(await viewport.evaluate((el) => el.scrollLeft))
    ).toBeGreaterThan(100)
    expect((await first.boundingBox())!.x).toBeCloseTo(x)
  })
}
test("edit", async ({ page }) => {
  await page.locator('[data-cell="0:2"]').click()
  await page.getByRole("textbox").fill("٢٣٫٥")
  await page.keyboard.press("Enter")
  await expect(page.locator('[data-cell="0:2"]')).toHaveAccessibleName(/٢٣٫٥/)
})
test("filter", async ({ page }) => {
  await page.locator('[data-th="name"] .rec-th-btn').click()
  await page.getByRole("menuitem", { name: "تصفية" }).click()
  await page.getByRole("textbox").fill("احمد")
  await page.getByRole("button", { name: "تطبيق التصفية" }).click()
  await expect(page.locator("tr[data-row-id]")).toHaveCount(1)
  await expect(page.locator('[data-cell="0:1"]')).toHaveAccessibleName(/أَحْمد/)
})
test("filters stay independent after editing and removing", async ({
  page,
}) => {
  const chips = page.locator(".rec-filter-chip")
  const apply = async (value: string) => {
    await page.getByRole("textbox").fill(value)
    await page.getByRole("button", { name: "تطبيق التصفية" }).click()
    await expect(page.getByRole("textbox")).toHaveCount(0)
  }
  const add = async (value: string) => {
    await page.locator('[data-th="amount"] .rec-th-btn').click()
    await page.getByRole("menuitem", { name: "تصفية" }).click()
    await apply(value)
  }
  await add("10")
  await add("100")
  await chips.last().locator(".rec-filter-edit").click()
  await apply("200")
  await chips.first().locator(".rec-filter-x").click()
  await add("100")
  await expect(chips).toHaveCount(2)
  await chips.first().locator(".rec-filter-x").click()
  await expect(chips).toHaveCount(1)
  await expect(chips).toContainText("١٠٠")
})
test("drag", async ({ page }) => {
  const grip = await page.getByLabel("نقل العمود الاسم").boundingBox()
  const next = await page.locator('[data-th="amount"]').boundingBox()
  await page.mouse.move(grip!.x + 5, grip!.y + 5)
  await page.mouse.down()
  await page.mouse.move(next!.x + 10, next!.y + 12, { steps: 16 })
  await page.mouse.up()
  await expect(page.locator('[data-cell="0:1"]')).toHaveAccessibleName(/المبلغ/)
})
test("themes", async ({ page }) => {
  test.setTimeout(90000)
  for (const theme of ["bannaa", "diwan", "terminal", "zellij"])
    for (const dark of [false, true]) {
      await page.evaluate(
        ({ theme, dark }) => {
          document.documentElement.dataset.theme = theme
          document.documentElement.classList.toggle("dark", dark)
        },
        { theme, dark }
      )
      const result = await new AxeBuilder({ page }).analyze()
      expect
        .soft(
          result.violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
          theme + dark
        )
        .toEqual([])
    }
})
test("scroll 10k", async ({ page }) => {
  const result = await page.locator(".rec-viewport").evaluate(async (el) => {
    const times: number[] = []
    for (let i = 0; i <= 90; i++) {
      await new Promise<void>((done) =>
        requestAnimationFrame((t) => {
          times.push(t)
          el.scrollTop = i * 96
          done()
        })
      )
    }
    const frames = times
      .slice(1)
      .map((t, i) => t - times[i])
      .sort((a, b) => a - b)
    const rows = el.querySelectorAll("tr[data-row-id]")
    return {
      fps: 90000 / (times[90] - times[0]),
      p95: frames[85],
      mounted: rows.length,
      first: Number(rows[0].getAttribute("data-row-id")),
    }
  })
  console.log(result)
  expect(result.mounted).toBeLessThan(60)
  expect(result.first).toBeGreaterThan(200)
})
test("drag selection and context menu", async ({ page }) => {
  const first = page.locator("tr[data-ri='0'] .rec-checktd")
  await first.dragTo(page.locator("tr[data-ri='3'] .rec-checktd"))
  await expect(page.locator("tr[aria-selected=true]")).toHaveCount(4)
  await page.locator('[data-cell="0:1"]').click({ button: "right" })
  await expect(page.getByRole("menuitem", { name: "فتح" })).toBeVisible()
})
test("option search", async ({ page }) => {
  await page.locator('[data-cell="0:3"]').click()
  await page.locator(".rec-editor-input").fill("ابها")
  await expect(page.getByRole("option", { name: "أبها" })).toBeVisible()
  await expect(page.getByRole("option", { name: "مكة" })).toHaveCount(0)
})
test("keyboard reorder and column visibility", async ({ page }) => {
  const grip = page.getByLabel("نقل العمود الاسم")
  await grip.focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("Space")
  await expect(page.locator('[data-cell="0:1"]')).toHaveAccessibleName(/المبلغ/)
  await page.locator('[data-th="name"] .rec-th-btn').click()
  await page.getByRole("menuitem", { name: "إخفاء" }).click()
  await expect(page.locator('[data-th="name"]')).toHaveCount(0)
  await page
    .getByLabel(/الأعمدة المخفية/)
    .first()
    .click()
  await page.getByRole("menuitem", { name: /الاسم/ }).click()
  await expect(page.locator('[data-th="name"]')).toBeVisible()
})
test("dashboard order shape and completion", async ({ page }) => {
  await page.goto("tests/data-table.html?orders")
  await page.locator("tbody .rec-check").first().click()
  await page.getByRole("button", { name: "تحديد كمكتمل" }).click()
  await expect(page.locator("tbody .bdg")).toHaveText("مكتمل")
})

test("sort numbers and format dates with the active calendar", async ({
  page,
}) => {
  await expect(page.locator('[data-cell="0:4"]')).toHaveAccessibleName(/١٤٤٨/)
  await page.locator('[data-th="amount"] .rec-th-btn').click()
  await page.getByRole("menuitem", { name: "ترتيب تنازلي" }).click()
  await expect(page.locator('[data-cell="0:2"]')).toHaveAccessibleName(/١٠٬٠٠٠/)
})
test.describe("regression", () => {
  for (const input of [
    "email",
    "tel",
    "url",
    "numeric",
    "decimal",
    "text",
    "number",
  ])
    test("open " + input, async ({ page }) => {
      await page.goto("tests/data-table.html?input=" + input)
      const errors: string[] = []
      page.on("pageerror", (e) => errors.push(e.message))
      await page
        .locator(input === "number" ? '[data-cell="0:2"]' : '[data-cell="0:1"]')
        .click()
      await expect(page.locator(".rec-editor-input")).toBeFocused()
      expect(errors).toEqual([])
    })
  for (const action of ["حذف", "بحث"])
    test("orders " + action, async ({ page }) => {
      await page.goto("tests/data-table.html?orders")
      await page.getByText("إضافة", { exact: true }).click()
      await page.locator("thead .rec-check").click()
      await page.getByText(action, { exact: true }).click()
      const count = await page.locator(".rec-bulk").innerText()
      await page.getByRole("button", { name: "تحديد كمكتمل" }).click()
      await expect(page.locator("output")).toHaveText("10")
      expect(count).toContain("صف واحد")
    })
  test("removed selection", async ({ page }) => {
    await page.locator("tbody .rec-check").first().click()
    await page.getByText("حذف", { exact: true }).click()
    await page.locator("tbody .rec-check").first().click()
    await expect(page.locator("#selection")).toHaveText("1")
  })
  test("click another editor", async ({ page }) => {
    await page.locator('[data-cell="0:2"]').click()
    await page.locator('[data-cell="1:2"]').click()
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
        )
    )
    await expect(page.locator("#commits")).toHaveText("0")
    await expect(
      page.locator('[data-ri="1"] input.rec-editor-input')
    ).toBeFocused()
  })
  test("focus after sort", async ({ page }) => {
    await page.locator('[data-th="amount"] .rec-th-btn').click()
    await page.getByRole("menuitem", { name: "ترتيب تصاعدي" }).click()
    await page.locator('[data-cell="0:2"]').click()
    await page.locator(".rec-editor-input").fill("20000")
    await page.keyboard.press("Enter")
    await expect(
      page.locator('[data-row-id="0"] [data-cell="9999:2"]')
    ).toBeFocused()
  })
  for (const mode of ["none", "active", "filtered"])
    test("tab after scroll " + mode, async ({ page }) => {
      if (mode !== "none") await page.locator('[data-cell="0:0"]').focus()
      if (mode === "filtered")
        await page.getByText("بحث", { exact: true }).click()
      await page
        .locator(".rec-viewport")
        .evaluate((el) => (el.scrollTop = 16000))
      await expect(page.locator('[data-ri="501"]')).toBeVisible()
      const entry = page.locator('[data-cell][tabindex="0"]')
      await expect(entry).toHaveCount(1)
      await expect(entry).toBeInViewport()
    })
  test("shift endpoint", async ({ page }) => {
    const checks = page.locator("tbody .rec-check")
    await checks.first().click()
    await checks.nth(3).click({ modifiers: ["Shift"], delay: 100 })
    await expect(page.locator("#selection")).toHaveText("0,1,2,3")
  })
})

test("a long total stays inside a narrow column", async ({ page }) => {
  for (const width of [110, 80]) {
    await page.goto("tests/data-table.html?amount=" + width)
    const total = page.locator(".rec-calc-val", { hasText: "٥٠٬٠٠٥٬٠٠٠" })
    await expect(total).toBeVisible()
    const cell = page.locator("tfoot td").filter({ has: total })
    const [box, ...parts] = await cell.evaluate((td) =>
      [td, ...td.querySelectorAll(".rec-trunc")].map((item) => {
        const { left, right } = item.getBoundingClientRect()
        return { left, right, cut: item.scrollWidth > item.clientWidth }
      })
    )
    for (const part of parts) {
      expect(part.left).toBeGreaterThanOrEqual(box.left)
      expect(part.right).toBeLessThanOrEqual(box.right)
    }
    if (width === 110) expect(parts[1].cut).toBe(false)
  }
})
