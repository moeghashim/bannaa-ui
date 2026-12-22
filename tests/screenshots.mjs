import { chromium } from "playwright"
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 960 },
    colorScheme: "light",
    reducedMotion: "reduce",
  })
  for (const theme of ["bannaa", "terminal", "diwan", "zellij"]) {
    await page.goto(
      `http://localhost:${process.env.PORT ?? 5173}/bannaa-ui/?dashboard#` +
        theme
    )
    await page
      .locator('html[data-theme="' + theme + '"] .recharts-area')
      .waitFor()
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
    })
    await page.locator('[data-slot="dashboard"]').screenshot({
      path: ".github/assets/" + theme + ".png",
      animations: "disabled",
    })
  }
} finally {
  await browser.close()
}
