import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { recordings } from "../src/recordings"
for (const example of recordings)
  test(example.title, async ({ page }) => {
    await page.goto("?generate")
    await page.addStyleTag({ content: "*{transition:none!important}" })
    await page.getByRole("button", { name: example.title, exact: true }).click()
    await page.getByText("اكتملت المعاينة").waitFor()
    await page.locator(".strip .preferences").click()
    for (const theme of ["bannaa", "terminal", "diwan", "zellij"]) {
      await page
        .locator(".prefs [role=group]")
        .first()
        .getByRole("button")
        .nth(["bannaa", "terminal", "diwan", "zellij"].indexOf(theme))
        .click()
      for (const mode of ["فاتح", "داكن"]) {
        await page.getByRole("button", { name: mode, exact: true }).click()
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect
          .soft(
            violations.map((v) => [
              v.id,
              v.nodes.map((n) => [n.target, n.failureSummary]),
            ]),
            theme + mode
          )
          .toEqual([])
      }
    }
  })
test("editing stops playback and preserves valid siblings", async ({
  page,
}) => {
  await page.goto("?generate")
  const editor = page.locator("main > div > textarea")
  await editor.fill(
    JSON.stringify({
      sections: [
        {
          layout: "stack",
          items: [
            { type: "heading", text: "<script>alert(1)</script>" },
            { type: "link", href: "javascript:alert(1)", label: "unsafe" },
            { type: "__proto__" },
          ],
        },
      ],
    })
  )
  await expect(page.locator("form h2")).toHaveText("<script>alert(1)</script>")
  await expect(page.locator("form script,form a")).toHaveCount(0)
  await expect(page.locator("form [role=status]")).toHaveCount(2)
  await editor.fill("{")
  await expect(page.getByRole("alert")).toBeVisible()
})
test("application fields and action", async ({ page }) => {
  await page.goto("?generate")
  await page.getByRole("button", { name: "طلب توظيف" }).click()
  await page.getByText("اكتملت المعاينة").waitFor()
  await page.locator("form input").first().fill("test")
  await page.getByRole("combobox").click()
  await page.getByRole("option").first().click()
  await page.locator("form textarea[data-slot=textarea]").fill("demo")
  expect(
    await page
      .locator("form")
      .evaluate((f) => Object.fromEntries(new FormData(f as HTMLFormElement)))
  ).toEqual({
    "field-role": "test",
    "field-area": "التصميم",
    "field-project": "demo",
  })
  await page.getByRole("button", { name: "إرسال الطلب" }).click()
  await expect(page.getByText("تمت تجربة الإجراء محليًا")).toBeVisible()
})

test("actions wait for completion and full validation", async ({ page }) => {
  await page.goto("tests/generate-harness.html")
  const send = page.getByRole("button", { name: "Send" })
  for (const step of ["stream", "duplicate"]) {
    await page.getByText(step, { exact: true }).click()
    await send.evaluate((b) => (b as HTMLButtonElement).click())
    await expect(page.locator("output")).toBeEmpty()
    await expect(send).toBeVisible()
    await expect(send).toBeDisabled()
    await expect(send).toHaveAccessibleDescription(/.+/)
  }
})
test("new generations reset answers and snapshots preserve them", async ({
  page,
}) => {
  await page.goto("tests/generate-harness.html")
  const answer = page.getByRole("textbox")
  await page.getByText("partial", { exact: true }).click()
  await answer.fill("original")
  await page.getByText("stream", { exact: true }).click()
  await expect(answer).toHaveValue("original")
  await page.getByText("first", { exact: true }).click()
  await page.getByText("Send").click()
  await expect(page.locator("output")).toHaveText('["first",{"a":"original"}]')
  await page.getByText("second", { exact: true }).click()
  await page.getByText("Send").click()
  await expect(page.locator("output")).toHaveText('["second",{"a":""}]')
  await answer.fill("finished")
  await page.getByText("partial", { exact: true }).click()
  await expect(answer).toHaveValue("")
  await answer.fill("interrupted")
  await page.getByText("restart").click()
  await expect(answer).toHaveValue("")
  await page.getByText("first", { exact: true }).click()
  for (const value of ["one", "two"]) {
    await answer.fill(value)
    await page.getByText("restart").click()
    await expect(answer).toHaveValue("")
  }
})
