# Al Madina Refrigeration Jeddah: website

Static, pre-rendered website in Arabic (default, RTL), English and Urdu (RTL).
React + Vite + TypeScript, Tailwind CSS v4, Motion, vite-react-ssg.

Every page in every language is rendered to plain HTML at build time:

| Page          | Arabic                  | English                 | Urdu                    |
| ------------- | ----------------------- | ----------------------- | ----------------------- |
| Home          | `/ar/`                  | `/en/`                  | `/ur/`                  |
| Services      | `/ar/services/`         | `/en/services/`         | `/ur/services/`         |
| How it works  | `/ar/how-it-works/`     | `/en/how-it-works/`     | `/ur/how-it-works/`     |
| About         | `/ar/about/`            | `/en/about/`            | `/ur/about/`            |
| Contact       | `/ar/contact/`          | `/en/contact/`          | `/ur/contact/`          |

`/` redirects to `/ar/`.

## Quick start

```bash
npm install
npm run dev          # local dev server with SSR
npm run build        # type-check + pre-render all 15 pages into dist/
npm run preview      # serve dist/ under the production base path (http://localhost:4173/almadina/)
```

Node 22 or newer.

## Hero frames: `npm run prepare-frames`

The scroll animation in the hero is a sequence of still frames.

1. Put the original JPG frames in `public/frames/` (any file names; they are sorted in natural number order).
2. Run `npm run prepare-frames`.

The script:

- keeps every frame if there are fewer than 120, otherwise every second frame;
- writes WebP frames to `public/frames/desktop/frame-0001.webp …` (1600px wide, quality 82) and `public/frames/mobile/` (800px, quality 78). Frames are never upscaled, so 1280px sources stay 1280px;
- moves the original JPGs to `source-frames/` (gitignored, never deployed). Running it again re-reads them from there;
- samples the background colour of frame 1 and writes it, with the frame count, to `src/config/frames.json` and `src/styles/frame-tokens.css`. The page background uses this colour, so the animation has no visible edge;
- scans the bottom-right corner of every frame for a small sparkle watermark and lists the affected frames. It never crops or changes the frames;
- regenerates the favicons and the Open Graph image (`public/og-image.jpg`) from the logo and the final frame.

Commit the generated `public/frames/desktop`, `public/frames/mobile` and `src/config/frames.json`.

## Logo and photo

- `public/logo.png`: the logo. After adding or replacing it, run `npm run make-icons` (favicons + OG image), then rebuild. Until it exists, a neutral snowflake mark is shown.
- `public/nasir.jpg`: photo of Engineer Nasir (portrait, roughly 4:5). A placeholder is shown until it exists. Rebuild after adding it.

## Editing business details: `src/config/site.ts`

All facts live in one file: name in three languages, technician, phone, WhatsApp, city, services, districts, reviews and optional claims. Change them there and rebuild; every page, the structured data and the links update.

Before launch, check everything marked `PLACEHOLDER` or `TODO`:

- **WhatsApp number**: confirm it is the same as the phone number.
- **districts**: the list of Jeddah districts served.
- **reviews**: replace the example reviews with real ones (with permission) and set `placeholder: false`. While they are examples, each card is labelled "Example review" on the page. Never add ratings that did not come from customers.
- **claims**: warranty, years of experience, certifications, pricing. Each appears in "Why choose us" only once it has a value. Leave as `null` until confirmed.
- Engineer Nasir's bio (`about.bio` in each language file) and the FAQ answers that depend on business facts (brands, payment, response time).

`npm run build` prints a reminder listing whatever is still open.

## Editing text: `src/i18n/ar.json`, `en.json`, `ur.json`

Every word on the site is in these three files, with the same keys in each. Edit the text, keep the keys. Page titles and descriptions for search engines are under `meta` (home) and `pages.<page>` (other pages). Each language is written natively, so change them together but not word for word.

## Deploying

### GitHub Pages (current setup)

The site is configured for `https://hussaindev-mdu.github.io/almadina/`.

1. Push the project to a GitHub repository named `almadina`.
2. In the repository: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` builds and publishes via `.github/workflows/deploy.yml`.

If the repository or user name is different, change `url` and `basePath` at the top of `src/config/site.ts`.

### Custom domain (later)

1. In `src/config/site.ts` set `url: 'https://your-domain.com'` and `basePath: '/'`.
2. For GitHub Pages, add the domain in Settings → Pages and add a `public/CNAME` file containing the domain.
3. Rebuild and push. Canonical URLs, hreflang, sitemap and Open Graph tags all follow.

### Vercel

1. Set `url` to the Vercel or custom domain and `basePath: '/'` in `src/config/site.ts`.
2. Import the repository in Vercel. `vercel.json` already sets the build command (`npm run build`), the output folder (`dist`) and the `/` → `/ar/` redirect.

## Testing

With the preview server running on port 4310 (`PORT=4310 npm run preview`):

```bash
npx playwright cli open http://localhost:4310/almadina/en/
npx playwright cli run-code --filename=tests/qa.js        # full QA pass + screenshots in shots/
npx playwright cli run-code --filename=tests/hero-sizes.js # hero copy vs. AC position at several sizes
```

`tests/qa.js` checks every page in all three languages at 390px and 1440px. It covers `lang`/`dir`, horizontal overflow, tel: and wa.me links, hero copy placement, the floating WhatsApp side, Nastaliq clipping, structured data, the sticky mobile bar, the booking form, the language switcher, client-side navigation, reduced motion and the root redirect.

## Project structure

```
scripts/            prepare-frames, make-icons, postbuild (sitemap, robots, 404), preview server
src/config/         site.ts (business facts), routes.json (pages), frames.json (generated)
src/i18n/           ar.json, en.json, ur.json
src/components/
  hero/             Hero.tsx + frameSequence.ts (scroll-driven canvas)
  layout/           Navbar, LanguageSwitcher, StickyActionBar, FloatingWhatsApp, Footer
  sections/         Services, HowItWorks, AboutNasir, WhyUs, ServiceAreas, Reviews, Faq, Contact, CtaBand
  seo/              SeoHead (titles, hreflang, canonical, OG, HVACBusiness JSON-LD)
  ui/               Icon, Accordion, TestimonialSlider, Breadcrumb, SectionHeader, Logo
src/pages/          SitePage (page layouts per route), RootRedirect
DESIGN.md           design system (colours, type, spacing, motion)
PRODUCT.md          product facts and open questions
```
