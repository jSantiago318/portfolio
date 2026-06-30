# Joshua Santiago Ibarra — Portfolio

A clean, fast, single-page portfolio. Built with **Vite + React + TypeScript + Tailwind CSS v4**.
All copy lives in one typed file so it's easy to edit; components render from it.

## Quick start

```bash
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build → dist/
npm run preview  # preview the production build locally
npm run lint     # oxlint
```

## Editing content (the important part)

**All text lives in [`src/content.ts`](src/content.ts).** There is no copy hardcoded in the
components — edit that one file and everything updates. Types are in
[`src/types.ts`](src/types.ts) (you'll get autocomplete + errors if a field is missing).

Things to fill in before launch (they're marked `todo` in `content.ts` and show a visible
`TODO:` note on the site):

- [x] **LinkedIn URL** — added (`www.linkedin.com/in/josantiagoiba`).
- [x] **8bit-snake / Dinner-dash** — GitHub links added & verified.
- [x] **Web platform contribution** — described generally, unnamed (private repo → no public link).
- [x] **Oxford Tutors** — dates kept intentionally vague (private).
- [x] **GitHub stat strip** — removed (real repo count didn't match; unverifiable).
- [x] **TKIT link** — added (live at `typingkitties.com`).
- [x] **Resume** — `public/resume.pdf` added; "Résumé" download button wired into the hero.
- [ ] **Social image** — add `public/og-image.png` (1200×630) and set the real URL in the
      `og:url` / `twitter` tags in [`index.html`](index.html).

**Phone number** is intentionally hidden. To show it, set `SHOW_PHONE = true` in `content.ts`.

**UPRM** is phrased exactly as *"Completed coursework toward a B.S."* — the degree was not
completed; please keep it accurate.

### Theme / colors

The look is a **contemporary editorial** style — Bricolage Grotesque display + Inter, clean
off-white paper, one vermilion accent. All design tokens (colors + fonts) are CSS variables at
the top of [`src/index.css`](src/index.css), so it's fully re-skinnable: change `--accent`
(light) and the `html.dark` block (dark), or the `--font-*` tokens. Light/dark is automatic
(respects your OS) with a manual toggle in the header; the choice is saved to `localStorage`.

## Project structure

```
src/
  content.ts          ← ★ all your content (edit here)
  types.ts            ← content types
  index.css           ← Tailwind + theme tokens (colors, fonts)
  App.tsx             ← page composition
  hooks/useTheme.ts   ← light/dark toggle
  lib/icons.tsx       ← inline SVG icons (no icon library)
  components/
    ui.tsx            ← Section / Panel / Card / HudLabel / IconLink / TodoNote
    BackgroundFX.tsx  ← animated canvas background (off/field/grid/Game of Life)
    Customize.tsx     ← one menu: background + card-effect controls
    EasterEggs.tsx    ← hidden eggs (console, Konami, typed words)
    Reveal.tsx        ← on-scroll fade
    Header.tsx Hero.tsx About.tsx Experience.tsx Projects.tsx
    Skills.tsx Education.tsx Awards.tsx Contact.tsx
```

## Easter eggs & background

**Customize menu** (bottom-right) — one control for two things, both saved to `localStorage`:

- **Background animation** — a lightweight `<canvas>` (no game-engine dependency) in
  [`src/components/BackgroundFX.tsx`](src/components/BackgroundFX.tsx): *Off · Flow field · Pulse
  grid · Game of Life* (default). Theme-aware (recolors on the light/dark toggle) and
  reduced-motion-safe (one static frame if the OS prefers reduced motion).
- **Card hover effect** — Projects render as cards; switch between 10 effects (Lift, Top rule,
  Left bar, Title + arrow, Underline, Spotlight, Border draw, Fill wipe, Corner ticks, Invert),
  applied globally via `html[data-cardfx]`. Keyboard-safe (`:focus-within`) + reduced-motion-safe.

**Easter eggs** — in [`src/components/EasterEggs.tsx`](src/components/EasterEggs.tsx); all
discoverable-only and reduced-motion-safe:

- Open **DevTools** → a styled console greeting.
- **Konami code** (`↑ ↑ ↓ ↓ ← → ← → B A`) → a quiet note.
- Type **`kitty`** → a link to typingkitties.com.
- Type **`coqui`** → a coquí 🐸 hops across the screen.
- Type **`wepa`** → a big **¡Wepa! 🇵🇷** flash.
- Type **`boricua`** / **`borinquen`** → a "desde Borinquen" note.
- Type **`estrella`** (or `boricua`) on the **Game of Life** background → stamps Puerto Rico's
  **lone star ⭐** into the automaton, holds it a beat, then lets Conway's rules animate it away.

## Deploy

### Vercel (primary)

The repo includes [`vercel.json`](vercel.json). Either:

- **Dashboard:** import the repo at vercel.com — it auto-detects Vite (build `npm run build`,
  output `dist`). Click Deploy.
- **CLI:**
  ```bash
  npm i -g vercel
  vercel          # preview deploy
  vercel --prod   # production deploy
  ```

### GitHub Pages (`jSantiago318.github.io`)

A workflow is included at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. Push this project to your `jSantiago318.github.io` repo's `main` branch.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` builds and deploys automatically.

> Because `jSantiago318.github.io` is a **user page** (served at the domain root), the default
> `base: '/'` is correct. If you ever deploy to a **project page**
> (e.g. `username.github.io/portfolio/`), set `base: '/portfolio/'` in
> [`vite.config.ts`](vite.config.ts).

## Notes

- No backend, no analytics, no CMS — one static page.
- Minimal dependencies: React + Tailwind only; icons are inline SVG.
- Accessible: semantic landmarks, skip link, keyboard nav, visible focus, AA-minded contrast.
