async (page) => {
  const OUT = '/Users/yasarhussain/Documents/projects/almadina/shots'
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:4310/almadina/ar/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/logo-nav-ar.png`, clip: { x: 0, y: 0, width: 1440, height: 80 } })
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(600)
  const f = await page.$('footer')
  await f.screenshot({ path: `${OUT}/logo-footer-ar.png` })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://localhost:4310/almadina/en/services/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/logo-nav-mobile-en.png`, clip: { x: 0, y: 0, width: 390, height: 80 } })
  return 'ok'
}
