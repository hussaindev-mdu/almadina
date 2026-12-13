// QA pass for Playwright CLI:  npx playwright cli run-code --filename=tests/qa.js
// Expects the preview server on http://localhost:4310/almadina/ (PORT=4310 npm run preview).
async (page) => {
  const BASE = 'http://localhost:4310/almadina'
  const OUT = '/Users/yasarhussain/Documents/projects/almadina/shots'
  const TEL = 'tel:+966580551304'
  const WA = 'https://wa.me/966580551304'
  const langs = ['ar', 'en', 'ur']
  const viewports = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'desktop', width: 1440, height: 900 },
  ]
  const report = { pages: [], problems: [] }
  const problem = (where, msg) => report.problems.push(`${where}: ${msg}`)
  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${page.url()} :: ${m.text()}`) })
  page.on('pageerror', (e) => consoleErrors.push(`${page.url()} :: pageerror ${e.message}`))

  const wait = (ms) => page.waitForTimeout(ms)
  const heroScroll = async (p) => {
    await page.evaluate((p) => {
      const t = document.querySelector('.hero-track')
      const max = t.offsetHeight - window.innerHeight
      window.scrollTo(0, Math.round(max * p))
    }, p)
    await wait(p === 0 ? 700 : 1600)
  }

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height })
    for (const lang of langs) {
      const where = `${lang}@${vp.width}`
      await page.goto(`${BASE}/${lang}/`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => getComputedStyle(document.querySelector('canvas')).opacity === '1', null, { timeout: 8000 }).catch(() => problem(where, 'canvas never painted'))

      // Hero at 0%, 50%, 100%
      for (const p of [0, 0.5, 1]) {
        await heroScroll(p)
        await page.screenshot({ path: `${OUT}/${lang}-${vp.name}-hero-${Math.round(p * 100)}.png` })
      }

      const info = await page.evaluate(({ TEL, WA }) => {
        const out = {}
        const html = document.documentElement
        out.lang = html.lang
        out.dir = html.dir
        out.title = document.title
        out.scrollWidth = html.scrollWidth
        out.innerWidth = window.innerWidth
        // Elements poking outside the viewport horizontally (ignoring things inside overflow-hidden ancestors)
        const clipped = (el) => {
          for (let a = el.parentElement; a; a = a.parentElement) {
            const s = getComputedStyle(a)
            if (/(hidden|clip)/.test(s.overflowX)) return true
          }
          return false
        }
        out.overflowing = [...document.querySelectorAll('body *')]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            if (!r.width || getComputedStyle(el).position === 'fixed') return false
            return (r.right > window.innerWidth + 1 || r.left < -1) && !clipped(el)
          })
          .slice(0, 8)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 50)}`)
        // Links
        const tels = [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href'))
        out.telCount = tels.length
        out.badTel = tels.filter((h) => h !== TEL)
        const was = [...document.querySelectorAll('a[href*="wa.me"]')].map((a) => a.getAttribute('href'))
        out.waCount = was.length
        out.badWa = was.filter((h) => !h.startsWith(WA + '?text='))
        out.waSamples = [...new Set(was.map((h) => decodeURIComponent(h.split('text=')[1] || '')))].slice(0, 7)
        out.waBlank = [...document.querySelectorAll('a[href*="wa.me"]')].every((a) => a.target === '_blank')
        // Hero intro physically on the LEFT
        const intro = document.querySelector('.hero-intro')
        const ir = intro.getBoundingClientRect()
        out.heroIntroLeft = Math.round(ir.left)
        out.heroIntroRight = Math.round(ir.right)
        // Floating WhatsApp side
        const fl = document.querySelector('.wa-float')
        const fr = fl.getBoundingClientRect()
        out.waFloat = getComputedStyle(fl).display === 'none' ? 'hidden' : fr.left < window.innerWidth / 2 ? 'left' : 'right'
        // Text clipping (Nastaliq): text elements whose content is taller than their box with clipping overflow
        out.clippedText = [...document.querySelectorAll('h1,h2,h3,p,a,button,span,li,label,blockquote')]
          .filter((el) => {
            const s = getComputedStyle(el)
            if (!/(hidden|clip)/.test(s.overflow + s.overflowY)) return false
            return el.scrollHeight > el.clientHeight + 2 && el.textContent.trim()
          })
          .slice(0, 8)
          .map((el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`)
        out.bodyFont = getComputedStyle(document.body).fontFamily.split(',')[0]
        out.fontsOk = html.lang === 'ur' ? document.fonts.check('20px "Noto Nastaliq Urdu"', 'جدہ') : html.lang === 'ar' ? document.fonts.check('20px "IBM Plex Sans Arabic"', 'جدة') : document.fonts.check('20px "Inter Variable"')
        // Sections exist in HTML (pre-rendered) and FAQ JSON-LD
        out.jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)['@type'])
        return out
      }, { TEL, WA })

      if (info.lang !== lang) problem(where, `html lang=${info.lang}`)
      if (info.dir !== (lang === 'en' ? 'ltr' : 'rtl')) problem(where, `html dir=${info.dir}`)
      if (info.scrollWidth > info.innerWidth) problem(where, `horizontal overflow ${info.scrollWidth} > ${info.innerWidth}`)
      if (info.overflowing.length) problem(where, `elements outside viewport: ${info.overflowing.join(', ')}`)
      if (info.badTel.length) problem(where, `bad tel links ${info.badTel}`)
      if (info.badWa.length) problem(where, `bad wa links ${info.badWa}`)
      if (!info.waBlank) problem(where, 'a wa.me link without target=_blank')
      if (vp.width >= 768 && info.heroIntroLeft > vp.width / 2) problem(where, `hero intro not on the left (${info.heroIntroLeft})`)
      if (vp.width >= 768 && info.waFloat !== (lang === 'en' ? 'right' : 'left')) problem(where, `floating WhatsApp on the ${info.waFloat}`)
      if (info.clippedText.length) problem(where, `clipped text: ${info.clippedText.join(', ')}`)
      if (!info.fontsOk) problem(where, `language font not loaded (body: ${info.bodyFont})`)
      if (!info.jsonLd.includes('HVACBusiness') || !info.jsonLd.includes('FAQPage')) problem(where, `JSON-LD: ${info.jsonLd}`)

      // Sticky mobile bar: hidden over hero CTAs, visible later, never covering the end of the page
      if (vp.name === 'mobile') {
        await heroScroll(0)
        const atTop = await page.evaluate(() => document.querySelector('.action-bar').classList.contains('is-hidden'))
        if (!atTop) problem(where, 'sticky bar visible while hero buttons are visible')
        await page.evaluate(() => document.querySelector('#services').scrollIntoView())
        await wait(500)
        const later = await page.evaluate(() => !document.querySelector('.action-bar').classList.contains('is-hidden'))
        if (!later) problem(where, 'sticky bar not shown after the hero')
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
        await wait(500)
        const covered = await page.evaluate(() => {
          const bar = document.querySelector('.action-bar').getBoundingClientRect()
          const last = document.querySelector('footer > div:last-child p').getBoundingClientRect()
          return last.bottom > bar.top + 1
        })
        if (covered) problem(where, 'sticky bar covers the footer')
        await page.screenshot({ path: `${OUT}/${lang}-${vp.name}-bottom.png` })
      }

      // Booking form → WhatsApp (on the Contact page)
      await page.goto(`${BASE}/${lang}/contact/`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.querySelector('#contact form').scrollIntoView())
      await wait(300)
      await page.evaluate(() => {
        window.__opened = []
        window.open = (u) => { window.__opened.push(u); return { opener: 1 } }
      })
      await page.click('#contact button[type=submit]')
      await wait(900)
      const errs = await page.$$eval('#contact [role=alert]', (n) => n.length)
      if (errs < 5) problem(where, `empty form showed only ${errs} errors`)
      await page.fill('#bf-name', 'Test Name')
      await page.fill('#bf-phone', '0580 551 30')
      await page.fill('#bf-district', 'Al Rawdah')
      await page.selectOption('#bf-appliance', 'fridge')
      await page.fill('#bf-problem', 'Not cooling since yesterday')
      await page.selectOption('#bf-time', 'evening')
      await page.click('#contact button[type=submit]')
      await wait(600)
      const phoneErr = await page.$('#bf-phone-err')
      if (!phoneErr) problem(where, 'short phone number was accepted')
      await page.fill('#bf-phone', '٠٥٨٠٥٥١٣٠٤')
      await page.click('#contact button[type=submit]')
      await wait(700)
      const opened = await page.evaluate(() => window.__opened)
      if (!opened.length) problem(where, 'form did not open WhatsApp')
      else {
        const msg = decodeURIComponent(opened[0].split('text=')[1])
        if (!opened[0].startsWith(WA + '?text=')) problem(where, `form opened ${opened[0]}`)
        if (!msg.includes('0580551304')) problem(where, 'normalised phone missing from message')
        info.formMessage = msg
      }
      report.pages.push({ where, ...info })

      // Every sub-page
      for (const slug of ['services', 'how-it-works', 'about', 'contact']) {
        const w2 = `${lang}/${slug}@${vp.width}`
        await page.goto(`${BASE}/${lang}/${slug}/`, { waitUntil: 'networkidle' })
        await page.evaluate(() => document.fonts.ready)
        const sub = await page.evaluate(({ TEL, WA }) => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          h1: document.querySelectorAll('h1').length,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          badTel: [...document.querySelectorAll('a[href^="tel:"]')].filter((a) => a.getAttribute('href') !== TEL).length,
          badWa: [...document.querySelectorAll('a[href*="wa.me"]')].filter((a) => !a.getAttribute('href').startsWith(WA + '?text=')).length,
          barShown: !document.querySelector('.action-bar').classList.contains('is-hidden'),
          canonical: document.querySelector('link[rel=canonical]').href,
        }), { TEL, WA })
        if (sub.lang !== lang || sub.dir !== (lang === 'en' ? 'ltr' : 'rtl')) problem(w2, `lang/dir ${sub.lang}/${sub.dir}`)
        if (sub.h1 !== 1) problem(w2, `${sub.h1} h1 elements`)
        if (sub.overflow) problem(w2, 'horizontal overflow')
        if (sub.badTel || sub.badWa) problem(w2, 'bad tel/wa link')
        if (vp.name === 'mobile' && !sub.barShown) problem(w2, 'sticky bar hidden on a page without hero')
        if (!sub.canonical.endsWith(`/${lang}/${slug}/`)) problem(w2, `canonical ${sub.canonical}`)
        if ((vp.name === 'desktop' && lang === 'en') || (vp.name === 'mobile' && lang !== 'en')) {
          await page.screenshot({ path: `${OUT}/${lang}-${vp.name}-${slug}.png`, fullPage: true })
        }
      }
      if (vp.name === 'desktop' || lang === 'ar') {
        await page.goto(`${BASE}/${lang}/`, { waitUntil: 'networkidle' })
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: `${OUT}/${lang}-${vp.name}-full.png`, fullPage: true })
      }
    }
  }

  // Language switcher keeps the current page
  await page.goto(`${BASE}/en/about/`, { waitUntil: 'networkidle' })
  const switchHrefs = await page.$$eval('.lang-option', (a) => a.map((x) => x.getAttribute('href')))
  if (!switchHrefs.every((h) => h.endsWith('/about/'))) problem('switcher', `hrefs ${switchHrefs}`)

  // Client-side nav: click "Services" in the navbar
  await page.click('header nav a[href$="/en/services/"]')
  await wait(500)
  if (!page.url().endsWith('/en/services/')) problem('nav', `navbar link went to ${page.url()}`)
  const navTitle = await page.title()
  if (!navTitle.startsWith('AC, Fridge')) problem('nav', `title after client nav: ${navTitle}`)

  // Reduced motion: final exploded frame, no scrub
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' })
  await wait(1200)
  const trackH = await page.evaluate(() => document.querySelector('.hero-track').offsetHeight)
  if (trackH > 905) problem('reduced-motion', `hero still ${trackH}px tall`)
  await page.screenshot({ path: `${OUT}/en-desktop-reduced-motion.png` })
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  // Root redirect
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  report.rootRedirect = page.url()
  if (!page.url().endsWith('/almadina/ar/')) problem('root', `/ redirected to ${page.url()}`)

  report.consoleErrors = consoleErrors.slice(0, 15)
  return JSON.stringify(report)
}
