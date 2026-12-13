---
version: alpha
name: Al Madina Refrigeration — Cold Navy
description: "Adapted from the Linear reference in awesome-design-md (near-black canvas, surface ladder, hairline borders, one scarce accent), re-tuned to the hero frames: the canvas is the navy sampled from frame 1, the chromatic accent is ice cyan, and a single warm orange from the logo star is reserved for the Call buttons."
pin: "Direction pinned whole by the client brief (2026-12-14): deep navy-black ground sampled from the frames, slightly lighter navy surfaces, ice cyan for highlights, logo orange only on Call buttons, faint frost touches, calm premium type, 0.4–0.8s motion."

colors:
  canvas: "var(--canvas)"        # sampled from frame 1 by prepare-frames (src/styles/frame-tokens.css)
  surface-1: "canvas + 4% white"  # cards, inputs
  surface-2: "canvas + 7% white"  # hovered cards, featured card
  surface-3: "canvas + 11% white" # menus, pressed
  hairline: "rgba(190,215,255,0.10)"
  hairline-strong: "rgba(190,215,255,0.18)"
  hairline-hover: "rgba(190,215,255,0.28)"  # hovered field / secondary button border
  placeholder: "#7c8a9c"  # input placeholder (4.6:1 on surface-1)
  highlight: "rgba(255,255,255,0.25)"  # 1px inner top highlight on the ember button
  shadow: "rgba(0,0,0,0.35)"  # contact shadow under floating elements
  ink: "#F3F7FB"
  ink-muted: "#C3CEDB"
  ink-subtle: "#8D9BAD"
  ice: "#38BDF8"          # accent: icons, focus ring, links, AC theme
  ice-soft: "#7DD3FC"     # accent text on dark (AA on canvas)
  ice-wash: "rgba(56,189,248,0.10)"
  ember: "#F7941D"        # logo star orange: ONLY primary Call buttons
  ember-hover: "#FFA53D"
  on-ember: "#1A0E02"     # dark label on orange (contrast 8.9:1)
  whatsapp: "#25D366"     # official green: WhatsApp float + WhatsApp icon only
  danger: "#FCA5A5"       # form errors

typography:
  families:
    display-en: "Bricolage Grotesque Variable"   # English headlines only
    body-en: "Inter Variable"
    ar: "IBM Plex Sans Arabic"                    # display + body
    ur: "Noto Nastaliq Urdu"                      # display + body, tall line-height
  scale:                     # size / weight / line-height / tracking (EN); AR & UR never take letter-spacing
    display-xl: "clamp(2.5rem, 5.2vw, 4.5rem) / 600 / 1.04 / -0.03em"
    display-lg: "clamp(2rem, 3.6vw, 3.25rem) / 600 / 1.08 / -0.025em"
    headline:   "clamp(1.375rem, 2vw, 1.75rem) / 600 / 1.2 / -0.015em"
    card-title: "1.25rem / 600 / 1.3 / -0.01em"
    body-lg:    "1.125rem / 400 / 1.6"
    body:       "1rem / 400 / 1.6"
    body-sm:    "0.875rem / 400 / 1.55"
    label:      "0.8125rem / 500 / 1.3 / +0.04em"
  urdu: "line-height ×1.45 over the scale (body 2.15, display 1.75), sizes −6%, no tracking, no overflow clipping on text boxes"
  arabic: "line-height body 1.8, display 1.3, weight 600–700 for display"

rounded:
  sm: 6px
  md: 10px    # buttons, inputs
  lg: 14px    # cards
  xl: 20px    # large panels (AC card, map, form)
  full: 9999px

spacing:
  base: 4px
  scale: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
  section-y: "clamp(5rem, 10vw, 8rem)"
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  container: 1280px

shadows:
  lift: "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 12px 32px -12px rgba(0,0,0,0.55)"
  ember: "0 10px 28px -10px rgba(247,148,29,0.55)"

motion:
  ease-out: "cubic-bezier(0.16, 1, 0.3, 1)"
  durations: { fast: 0.18s, base: 0.45s, slow: 0.7s }
  rules: "Only transform/opacity/clip. Hero is the one authored moment (scroll-scrubbed frames). Sections do not fade in on scroll. prefers-reduced-motion: static final frame, fades only."
---

## Overview

The page is the AC's own world. The hero frames show a white split AC in a deep navy room lit by cold blue air, and every surface after it continues that room. The canvas is the frame's own navy (sampled by `npm run prepare-frames`), so the canvas has no edge. Linear's discipline carries everything else: a surface ladder instead of shadows, 1px hairlines, one chromatic accent (ice cyan) used sparingly, and large confident type.

One warm colour exists: the orange of the logo star. It appears **only** on primary "Call now" buttons, so the one action that matters is the one warm thing on a cold page.

## Colour rules

- Canvas is never pure black; surfaces are canvas mixed with white (`color-mix`) so the ladder follows whatever navy the frames have.
- Ice cyan: icons, focus rings, inline links, small highlights. Never a section background, never gradient text.
- Ember (orange): primary Call buttons only, label in dark `on-ember`.
- WhatsApp green: the floating WhatsApp button and WhatsApp glyphs only. Secondary WhatsApp buttons are surface buttons with a green glyph.
- Frost: at most one faint radial ice wash per section edge, plus a very fine noise grain on the hero edge fade. No glass cards.

## Typography rules

- Each language gets its own type system, selected by `:lang()` on `<html>`: Inter + Bricolage Grotesque (en), IBM Plex Sans Arabic (ar), Noto Nastaliq Urdu (ur).
- Arabic and Urdu never get letter-spacing (it breaks joining).
- Nastaliq needs vertical room: tall line-height, no `overflow: hidden` on text, buttons with generous block padding.
- Body measure ≤ 68ch. Headings `text-wrap: balance`.

## Layout

- Container 1280px, gutters `clamp(16px, 4vw, 40px)`, equal start/end edges.
- Logical properties everywhere (`ps/pe/ms/me/start/end`), so RTL mirrors without extra rules. The hero's opening overlay is the deliberate exception: it is physically on the LEFT in every language, because the AC sits on the right of frame 1.
- Section rhythm: `section-y` padding, heading block then content, more space above headings than below.

## Components

- **Button primary (Call):** ember fill, on-ember label, radius md, min-height 52px (56px hero), phone glyph leading.
- **Button secondary (WhatsApp):** surface-2 fill, hairline-strong border, ink label, green WhatsApp glyph.
- **Button ghost / link:** ice-soft text, underline draws on hover.
- **Card:** surface-1, 1px hairline, radius lg, padding 24–32px; hover lifts 2px and moves to surface-2.
- **Services:** bento. The AC card spans two rows and two columns on desktop and carries symptom chips; the four others are compact.
- **Steps:** a horizontal rail with numbered nodes (the numbers carry sequence), stacked on mobile.
- **Accordion (FAQ):** full-width rows separated by hairlines, chevron rotates, content stays in HTML for SEO and animates on grid rows.
- **Testimonial slider:** one quote at a time, prev/next and dots, direction-aware slide, no ratings, no avatars until real ones exist.
- **Form:** surface-1 inputs, 48px min height, labels above, errors below in `danger` with an icon.
- **Sticky mobile bar:** two equal buttons (Call ember, WhatsApp green-glyph surface), safe-area padding, hidden while the hero CTAs are on screen.
- **Floating WhatsApp (≥768px):** 56px circle, official green, at inline-end bottom (right in LTR, left in RTL).

## Motion

- One authored moment: the scroll-scrubbed hero. Overlays crossfade by scroll range.
- Micro: buttons brighten on hover and press 1px (scale .98); cards lift 2px; the chevron rotates; the slider slides 360ms.
- Durations 0.4–0.8s on entrances, 0.18s on hovers; ease-out-expo.
- `prefers-reduced-motion`: no scrub (final exploded frame, static), crossfades only.

## Don't

- No eyebrow/kicker labels above section headings (the hero's "24/7 · Jeddah" is the brief's one exception).
- No gradient text, no glass, no coloured glows as decoration, no star ratings, no invented claims.
- No orange anywhere except Call buttons.
