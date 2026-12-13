async (page) => {
  const OUT = '/Users/yasarhussain/Documents/projects/almadina/shots'
  const sizes = [[1440, 900], [1280, 800], [1920, 1080], [1024, 768], [1536, 864]]
  const res = []
  for (const lang of ['en', 'ar', 'ur']) {
    for (const [w, h] of sizes) {
      if (lang !== 'en' && w !== 1440 && w !== 1280) continue
      await page.setViewportSize({ width: w, height: h })
      await page.goto(`http://localhost:4310/almadina/${lang}/`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(500)
      await page.screenshot({ path: `${OUT}/${lang}-hero-${w}x${h}.png` })
      res.push(await page.evaluate(([w, h]) => {
        const r = document.querySelector('.hero-intro h1').getBoundingClientRect()
        const acLeft = Math.min(0.4 * w, 0.5 * w - 0.178 * h)
        return `${document.documentElement.lang} ${w}x${h}: h1 ${Math.round(r.left)}–${Math.round(r.right)} (font ${getComputedStyle(document.querySelector('.hero-intro h1')).fontSize}), AC starts ${Math.round(acLeft)}`
      }, [w, h]))
    }
  }
  return res.join('\n')
}
