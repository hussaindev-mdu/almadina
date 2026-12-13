// Throttled mobile load (4x CPU, ~slow 4G): LCP, CLS, total blocking time from long tasks.
async (page) => {
  const out = []
  for (const lang of ['ar', 'ur']) {
    await page.setViewportSize({ width: 390, height: 844 })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, tbt: 0 }
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__perf.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__perf.cls += e.value })).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__perf.tbt += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true })
    })
    const t0 = Date.now()
    await page.goto(`http://localhost:4310/almadina/${lang}/`, { waitUntil: 'load' })
    const loadMs = Date.now() - t0
    await page.waitForTimeout(4000)
    const p = await page.evaluate(() => window.__perf)
    const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0))
    out.push(`${lang}: LCP ${Math.round(p.lcp)}ms · CLS ${p.cls.toFixed(3)} · TBT ${Math.round(p.tbt)}ms · load ${loadMs}ms · ${(bytes / 1024).toFixed(0)} KB transferred in 4s`)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    await cdp.detach()
  }
  return out.join('\n')
}
