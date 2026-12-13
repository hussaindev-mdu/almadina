# Product

<!-- impeccable:product-schema 1 -->
<!-- Inferred from the client brief (chat, 2026-12-14). Items marked OPEN are not confirmed. -->

## Platform

web

## Stack

React + Vite + TypeScript, Tailwind CSS v4, Motion (framer-motion), vite-react-ssg static pre-rendering, react-hook-form + zod. Hosted on GitHub Pages under a project sub-path for now; a custom domain will be bought later (one line in `src/config/site.ts`).

## Users

Households in Jeddah, Saudi Arabia, with a broken AC or home appliance, often urgently (an AC failing in summer heat, a fridge that stopped cooling). Arabic speakers first, then English-speaking expatriates and Urdu-speaking residents. Most arrive on a phone, from a Google search such as "تصليح مكيفات جدة", and want to call or WhatsApp a technician within a minute.

## Product Purpose

A local repair service, Al Madina Refrigeration Jeddah, run around one expert technician, Engineer Nasir. The site's job is to turn a search into a phone call or WhatsApp message, and to rank for appliance-repair searches in Jeddah in three languages.

## Positioning

A named, reachable engineer (Engineer Nasir) available 24/7 across Jeddah who handles AC, fridges, washing machines, ovens and vacuum cleaners: one number for every appliance in the home.

## Capabilities and Constraints

- Services: AC repair, refrigerator repair, washing machine repair, oven repair, vacuum cleaner repair.
- 24/7 availability, home visits in Jeddah.
- Contact: phone 0580551304 (+966 58 055 1304); WhatsApp on the same number (OPEN: confirm with the client).
- No backend: bookings go out as a prefilled WhatsApp message.
- OPEN: warranty terms, years of experience, prices, certifications, payment methods, brands, exact service districts, response time.

## Brand Commitments

- Name: Al Madina Refrigeration Jeddah · المدينة للتبريد جدة · المدینہ ریفریجریشن جدہ.
- Logo: orange star with a blue mosque emblem and wrenches (`public/logo.png`, client-supplied).
- Hero: a client-supplied frame sequence of a white split AC exploding into parts on a dark navy ground.
- Arabic is the default language (RTL); English and Urdu are equal versions, written natively, not translated literally.

## Evidence on Hand

- Hero frames and logo: supplied by the client (pending at time of writing).
- No customer reviews, ratings, certifications, warranty terms or prices exist yet. They must not be invented. Reviews ship as labelled examples until real ones arrive.
- Photo of Engineer Nasir: pending (`public/nasir.jpg`).

## Product Principles

1. Contact in one tap from anywhere on the page.
2. Say only what is true; mark every unconfirmed fact.
3. Each language reads as if written by a native speaker.
4. Calm and premium, never a flyer.

## Accessibility & Inclusion

Full RTL support for Arabic and Urdu, readable Nastaliq (no clipped ascenders or descenders), WCAG AA contrast, 44px tap targets, keyboard access, and reduced-motion support.
