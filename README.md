# Portfolio – Marek Kramarczyk

My personal site as a fullstack developer: experience, projects, skills and contact, in Polish and English.
The background is space drawn in plain WebGL: my name forms from stars and, as you scroll, turns into a trail
that flies through the section titles all the way to the email address.

Live: [marek-kramarczyk.vercel.app](https://marek-kramarczyk.vercel.app)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Where things live](#where-things-live)
- [How the sky works](#how-the-sky-works)
- [Motion and the pause button](#motion-and-the-pause-button)
- [Accessibility](#accessibility)
- [SEO and metadata](#seo-and-metadata)
- [Deployment](#deployment)

## Features

- Two languages (`/pl` by default, `/en`), switched from the menu
- WebGL sky with no libraries: stars, a name made of particles, a trail driven by scrolling
- Menu drawn as a constellation, with a comet marking where you are on the page
- Featured projects with screenshot galleries and a fullscreen viewer; the rest in an endless carousel
- Skills riding self-scrolling arcs (draggable, with arrow buttons)
- Contact as an orbit: the email in the middle, links circling around it, one-click copy
- A button that pauses every animation, respecting the system "reduce motion" setting
- Accessibility aimed at WCAG 2.2 AA, metadata for search engines and link previews

## Tech stack

| What      | With                                                 |
| --------- | ---------------------------------------------------- |
| Framework | Next.js 15 (App Router, Turbopack in dev)            |
| UI        | React 19, TypeScript                                 |
| i18n      | next-intl 4                                          |
| Graphics  | WebGL 1 with hand-written GLSL shaders, no libraries |
| Styles    | Plain CSS (no Tailwind), one file per section        |
| Images    | `next/image` (WebP)                                  |
| Hosting   | Vercel                                               |

There is no database, API or environment variables: the page is generated statically and
revalidated once a day (so the years of experience keep counting by themselves).

## Getting started

You need Node.js 20+ and pnpm.

```bash
git clone https://github.com/Marcos10PL/portfolio.git
cd portfolio
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) (it redirects to `/pl`).

To preview on a phone in the same network, open `http://<computer-IP>:3000`. Addresses
`192.168.1.*` are allowed in `next.config.ts` (`allowedDevOrigins`); add yours if your subnet differs.

## Scripts

| Command                  | What it does                                     |
| ------------------------ | ------------------------------------------------ |
| `pnpm dev`               | Development server with Turbopack                |
| `pnpm build`             | Production build                                 |
| `pnpm start`             | Serves the production build (after `pnpm build`) |
| `pnpm lint`              | ESLint                                           |
| `pnpm exec tsc --noEmit` | Type check                                       |

> `pnpm build` and `pnpm dev` share the `.next` folder. After a build, stop dev, delete `.next` and start dev again.

## Where things live

| To change                       | File                                                       |
| ------------------------------- | ---------------------------------------------------------- |
| Polish and English texts        | `src/messages/pl.json`, `src/messages/en.json`             |
| page title and description      | `meta` in `src/messages/*.json`                            |
| projects and screenshots        | `src/data/projects.ts`, images in `src/images/projects`    |
| technologies                    | `src/data/skills.ts`, icons in `src/images/tech-icons.svg` |
| experience and education        | `src/data/experience.ts` (descriptions in `messages`)      |
| email, GitHub, LinkedIn         | `src/data/contact.ts`                                      |
| production URL                  | `src/lib/site.ts`                                          |
| colors, fonts, buttons, cursors | `src/style/base.css`                                       |
| look of a section               | `src/style/<section>.css`                                  |
| link preview image              | `src/app/[locale]/opengraph-image.jpg` (1200×630)          |

### Adding a project

1. Put the screenshots in `src/images/projects` (1400 px wide or more, 1400×669 proportions).
2. Add the project to `src/data/projects.ts`: `id`, links, stack and the list of `shots`.
3. In both `messages` files add `projects.items.<id>`: name, description and a caption for each shot under its `key`.

### Adding a technology

1. Add a `<symbol id="...">` to `src/images/tech-icons.svg`.
2. Add its name, symbol id and color to `src/data/skills.ts`.

### Structure

```
src/
├── app/
│   ├── [locale]/          # layout, home page, 404, error page, OG image
│   ├── robots.ts, sitemap.ts
│   └── favicon.ico, icon.png, apple-icon.png
├── components/
│   ├── sections/          # hero, experience, projects, skills, contact
│   ├── projects/          # featured projects, carousel, gallery and viewer
│   ├── skills/            # the arc with icons
│   ├── contact/           # orbit, copying the email
│   ├── space/             # sky layers, titles the trail flies through
│   ├── nav.tsx, motion-toggle.tsx, icons.tsx
├── data/                  # projects, skills, experience, contact
├── i18n/                  # next-intl setup
├── lib/
│   ├── space/             # the sky: WebGL, shaders, trail path, letters
│   ├── belt.ts            # motion of the skill arcs
│   ├── motion.ts, boot.ts # pausing animations
│   └── site.ts
├── messages/              # pl.json, en.json
└── style/                 # CSS: reset, base, one per section
```

## How the sky works

`components/space/sky.tsx` renders the canvases, and `lib/space/sky.ts` draws the frames.

1. `letters.ts` samples points inside the letters of the name. That is where the particles start.
2. `trail.ts` measures the page elements and lays out the trail from the name to the email address.
3. On scroll, `sky.ts` cuts 40 points out of the trail and sends them to the shader.
4. `shaders.ts` moves each particle from its letter into the trail.
5. `headings.ts` lights up the titles as the trail flies through them.
6. `reveal.ts` shows a section's content only once the trail has lit its title.

The trail is built from `data-trail*` attributes in the JSX. Every `data-trail-heading` needs
one `data-trail-gap`: the block with free space under it, before that title.
A new section with such a title means a new pair, and the special cases on the path (weaving
between featured projects, the finale at contact) are decided in `buildTrail`.

The sky state lives in `<html data-sky>`, which the CSS reads:

| Value  | Meaning                                                                          |
| ------ | -------------------------------------------------------------------------------- |
| `wait` | The sky is starting; the first screen is hidden so the plain letters don't flash |
| `lit`  | The stars draw the name; the real text is transparent                            |
| `off`  | No WebGL or an error: the plain violet name and all content are shown            |

If the sky hasn't decided within 2.5 s, the page shows anyway. Without JavaScript the attribute
never appears and everything is visible at once.

Performance: at most ~4M pixels per canvas, fewer particles on phones, ~30 fps after 2 s
without input, and a steady 60 fps on 90/120 Hz screens that start missing frames.

## Motion and the pause button

The button in the bottom left corner stops everything that moves on its own (WCAG 2.2.2).

- The state is `<html data-motion="on|off">`. The script in `lib/boot.ts` sets it before the
  first paint: the choice saved in `localStorage`, or else the system "reduce motion" setting
  (`prefers-reduced-motion`).
- With `data-motion="off"` the CSS turns animations and transitions off. Without JS, the media
  query alone decides.
- Scripts call `isStill()` and listen with `onMotionChange()` from `lib/motion.ts`; components
  use the `useStill()` hook.
- When paused, the sky stands still but still follows scrolling. The skill arcs stay arcs and
  can be moved with the arrows or by hand.
- Scrolling the visitor asks for (menu, arrows) stays smooth. It only becomes instant with the
  system "reduce motion" setting.

## Accessibility

The target is WCAG 2.2 AA. The main points:

- a "Skip to content" link, shown on the first Tab
- full keyboard support: carousel, arcs (arrow buttons instead of dragging, 2.5.7), gallery
- the image viewer is a `<dialog>`: Esc closes it and focus returns to the screenshot that opened it
- screen reader announcements: copied email, gallery image changes
- links that open in a new tab say so in their name
- the name in the hero is read as a whole, not "M arek" around the logo
- text contrast of at least 4.5:1, visible focus (cyan outline)
- forced colors (Windows High Contrast) and print get a plain version of the page

## SEO and metadata

- title and description from `meta` in `messages`, canonical URL and `hreflang` for both languages
- Open Graph and Twitter cards: `opengraph-image.jpg` in the `[locale]` segment (it has to be
  there, because that layout sets its own `openGraph`)
- `robots.txt` and `sitemap.xml` built from `SITE_URL`
- `schema.org/Person` structured data on the home page
- unknown paths (`/en/anything`) render a translated 404 page

The only cookie is `NEXT_LOCALE` (the remembered language). It is strictly necessary, so no consent banner is needed.

## Deployment

The site runs on Vercel: every push to the production branch builds and publishes a new version.
No environment variables are needed.

To change the domain, update `SITE_URL` in `src/lib/site.ts` (canonical URLs, the sitemap and
the preview image depend on it).

In production, `next.config.ts` adds security headers and a Content Security Policy.
The CSP allows inline scripts because Next and the boot script use them; a nonce would force
dynamic rendering instead of static pages.
