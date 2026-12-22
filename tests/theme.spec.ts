import { test, expect } from "@playwright/test"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { Fixture } from "./theme-fixture"
test("registered themes persist and apply before hydration", async ({
  page,
}) => {
  const html = renderToString(createElement(Fixture))
  await page.route("**/bannaa-ui/", async (route) => {
    const response = await route.fetch()
    const body = (await response.text())
      .replace(
        '<div id="root"></div>',
        '<div id="root">' +
          html +
          "</div><script>window.beforeHydration=document.documentElement.dataset.theme</script>"
      )
      .replace("src/main.tsx", "tests/theme-client.tsx")
    await route.fulfill({ response, body })
  })
  await page.goto("./")
  const button = page.getByRole("button")
  await expect(button).toHaveText("diwan")
  await button.click()
  await expect(button).toHaveText("acme")
  await page.reload()
  await expect(button).toHaveText("acme")
  expect(
    await page.evaluate(() => Reflect.get(window, "beforeHydration"))
  ).toBe("acme")
  await page.evaluate(() =>
    localStorage.setItem("bannaa", JSON.stringify({ theme: "unknown" }))
  )
  await page.reload()
  await expect(button).toHaveText("diwan")
  expect(
    await page.evaluate(() => Reflect.get(window, "beforeHydration"))
  ).toBe("diwan")
})
