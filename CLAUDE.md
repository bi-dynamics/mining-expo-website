# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Public website for the Mining Expo & Conference (Chamber of Mines of Namibia), built with Next.js 14 App Router + TypeScript + Tailwind + shadcn/ui (Radix). Deployed on Netlify (`netlify.toml`).

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build (also the type-check; there is no separate typecheck script)
- `npm run lint` — ESLint (eslint-config-next)
- There is no test suite.

## Data sources (two of them — this is the main thing to understand)

**1. Event REST API** (`https://event.wemotive.in/api/v1/public/events/slug/<slug>`, one slug per edition in `EVENT_SLUGS` in [src/lib/eventApi.ts](src/lib/eventApi.ts); 2026 is `mining-expo-2026-mpb3pqiq`) — fetched server-side via the shared helper `fetchEventApi(path, edition = EDITION_YEAR)` (5-min ISR revalidate, returns `null` on failure or when the edition has no slug yet, so fetchers fall back to `[]` and pages render their "coming soon" states). Backs:

- **Schedules** ([src/lib/getSessions.ts](src/lib/getSessions.ts), `/sessions`): split rule — sessions in track **"<EDITION_YEAR> Expo Programme"** (the 2026 name; check it for each new event) → `/main-event-programme`; sessions in **any other track** → `/conference-programme`; sessions with **no track are deliberately excluded** (leftover demo data). Use `getExpoSessions()` / `getConferenceSessions()`. `startTime`/`endTime`/`date` arrive as **epoch-milliseconds strings** (e.g. `"1785816000000"`), normalized to `Date`.
- **Exhibitors** ([src/lib/getEventExhibitors.ts](src/lib/getEventExhibitors.ts), `/exhibitors`): powers `/main-event-programme/exhibitors`. Exhibitors without a logo render an initials tile (`ExhibitorLogo.tsx`) instead of being hidden. Past Events also reads it for past editions that ran on the platform (`PAST_EVENT_PLATFORM_EDITIONS`, 2026 onwards): the server `past-presentations/page.tsx` fetches them and passes them to the client `PastPresentations.tsx`.
- **Speakers** ([src/lib/getEventSpeakers.ts](src/lib/getEventSpeakers.ts), `/speakers`): powers the speakers list, the speaker detail page (server component; `getEventSpeaker(id)` + `notFound()`), and the sitemap. `title` and `company` are separate API fields — do not reintroduce the old `title.split("-")` hack.
- Asset URLs (speaker photos, exhibitor logos) are **pre-signed S3 URLs that expire after 1 hour** — the revalidate window (300s) must stay well under 3600s or images break.

**2. Firestore** (`src/lib/firebaseConfig.ts`, project `mining-expo-bc804`) — still backs the **past-presentations page** for 2023–2025 exhibitors (`getExhibitorsByYear` in `getExhibitors.tsx`, collections `exhibitors` / `exhibitors_2024`) and **floor plans** for every year (`getFloorPlans*.tsx`; each venue in `floor_plans_2024` has a `sourceYears` entry per year, and the floor plans page shows the `EDITION_YEAR` ones). Firestore `Timestamp`s are read as `.seconds * 1000`. The Firebase web API key comes from `API_KEY` in `.env.local`. Do not migrate the past-year pages to the API — 2023–2025 history only exists in Firestore.

## Yearly rollover

[src/lib/edition.ts](src/lib/edition.ts) holds the current edition (`EDITION_YEAR`) and its days with public opening and closing times; the hero, navbar, programme pages, floor plans, exhibitors, speakers and presentations read it. At each rollover:

1. Bump `EDITION_YEAR` and `EDITION_DAYS`, add `public/hero-logo-<year>.png` and point `Hero.tsx` at it, and update the home page welcome text and the metadata in `layout.tsx` and `page.tsx`.
2. Add the new edition's slug to `EVENT_SLUGS` once its event exists on the platform. Keep the old slugs: Past Events reads their exhibitors.
3. Move the presentations page's `sections` into `pastPresentations` in `src/app/past-presentations/PastPresentations.tsx`; the PDFs already live in `public/Past-Presentations/<year>/`.
4. Update the registration info page (prices, payment due date, dismantling days, cancellation dates) and the conference registration notice (`REGISTRATION_OPEN` shows the app section).

## Architecture patterns

- **Data-fetching pattern**: server `page.tsx` → `<Suspense fallback={<XSkeleton />}>` → async server component `*WithSuspense.tsx` (awaits the lib fetcher) → `"use client"` renderer receiving data as props. Follow this when adding remote data; there is no SWR/React Query.
- **Shared schedule UI**: both schedule routes render [src/components/EventSchedule.tsx](src/components/EventSchedule.tsx) (day-grouped accordion). Don't fork per-page schedule components again — the old duplicated `MainEventSchedule`/`ProgrammeSchedule` pair was intentionally collapsed into this.
- **Times are always event-local**: format session times with the helpers in [src/lib/eventTime.ts](src/lib/eventTime.ts) (fixed `Africa/Windhoek` via `Intl`), never with visitor-local `date-fns format()`. This is both a product decision and what keeps SSR/client hydration deterministic.
- **Avatars**: [src/components/SpeakerAvatar.tsx](src/components/SpeakerAvatar.tsx) shows the photo, falling back to initials on a brand colour from [src/lib/avatar.ts](src/lib/avatar.ts). The colour pick is a **deterministic hash of the name** — keep it deterministic (no randomness) or SSR hydration mismatches appear.
- **Images**: `next.config.js` sets `images.unoptimized: true` and whitelists remote hosts (`firebasestorage.googleapis.com`, `bpi-events-uploads.s3.af-south-1.amazonaws.com`). New remote image hosts must be added to `remotePatterns`.

## Conventions

- Brand colours are Tailwind tokens `expoOrange` (#F4A637) and `expoBlue` (#041A51) in `tailwind.config.ts`; fonts are `font-poppins` (headings) and `font-rubik` (body), wired in `src/app/layout.tsx`.
- shadcn/ui primitives live in `src/components/ui/`; combine classes with `cn()` from `src/lib/utils.ts`.
- Speaker `title` strings from Firestore sometimes encode "profession - company" and are split on `-` in the speaker detail page (`conference-programme/speakers-list/[speakerId]`).
