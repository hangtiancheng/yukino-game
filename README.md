# Yukino Game

A guideline-style falling-block game. Stack tetrominoes, chase TETRIS lines and back-to-back bonuses, and defend a score-, line-, and level-weighted high score on the local leaderboard across four difficulty tiers, from Low to Hell.

**Play it live:** <https://hangtiancheng.github.io/yukino-game/>

---

## Features

- **Guideline mechanics** — SRS rotation with full wall/floor kick tables, the 7-bag randomizer (seeded and deterministic per run), hold with swap, a five-piece next queue, and ghost piece projection.
- **Modern game feel** — DAS/ARR auto-shift, up to 20× soft-drop acceleration with a 40 ms minimum row interval for accelerated gravity, hard drop, 500 ms lock delay with capped move resets, and the classic gravity curve `(0.8 - (level - 1) * 0.007)^(level - 1)` seconds per row.
- **Guideline scoring** — Single/Double/Triple/TETRIS awards scaled by level, back-to-back TETRIS bonus, combo bonus, soft/hard drop points, and a difficulty multiplier on line awards.
- **Dual renderers, one visual language** — switch at runtime between a CSS-styled DOM renderer and a PixiJS WebGL renderer. Both consume a shared palette and a shared cell-layout description, so switching renderers keeps the same board and previews.
- **Four difficulty tiers** — start level and score multiplier scale from Low (Lv1, x1) to Hell (Lv10, x3).
- **Audio** — Web Audio synthesizes short clicks for movement and drops, and layered chimes for clears and level-ups. Sound effects and looping music have independent switches in Settings.
- **Appearance** — a light orange theme based on Alibaba Orange. Choose System, Light, or Dark in Settings.
- **Installable PWA** — offline-capable via a Workbox service worker; the app shell is precached, and a separate runtime cache handles the background track.
- **Local leaderboard** — scores, lines, level, difficulty, and player name persist in `localStorage`, validated with Zod on every read.

## Controls

| Action     | Keys                   |
| ---------- | ---------------------- |
| Move       | `←` / `→` or `A` / `D` |
| Soft drop  | `↓` or `S`             |
| Hard drop  | `Space`                |
| Rotate CW  | `↑`, `W`, or `X`       |
| Rotate CCW | `Z`                    |
| Hold       | `C` or `Shift`         |
| Pause      | `P` or `Esc`           |
| Restart    | `R`                    |

Touch controls appear automatically on small screens. A distraction-free fullscreen mode is available at `/fullscreen`.

## Scoring

| Clear        | Base × level × tier multiplier         |
| ------------ | -------------------------------------- |
| Single       | 100                                    |
| Double       | 300                                    |
| Triple       | 500                                    |
| Tetris       | 800                                    |
| Back-to-back | ×1.5 on chained Tetrises               |
| Combo        | +50 × (combo − 1) × level × multiplier |
| Soft drop    | +1 per cell                            |
| Hard drop    | +2 per cell                            |

Level rises every 10 cleared lines; gravity follows the guideline curve `(0.8 − (level − 1) × 0.007)^(level − 1)` seconds per row.

---

## Tech Stack

| Layer                          | Technology                                         |
| ------------------------------ | -------------------------------------------------- |
| UI                             | Lit, `@yukino.js/lit-jsx`, Web Awesome, CSS        |
| State                          | Lit reactive controllers and Jotai vanilla storage |
| Rendering                      | DOM and lazy-loaded PixiJS WebGL                   |
| Routing                        | History router from `@yukino.js/lit-jsx/community` |
| Audio                          | Web Audio API and HTML media                       |
| Monitoring                     | `@yukino.js/sentry`                                |
| Build and validation           | Vite, TypeScript, Zod                              |
| PWA                            | Vite PWA and Workbox                               |
| Testing and component previews | Vitest, Testing Library, Playwright, Storybook     |

## Architecture

```
src/
  assets/            Background music track
  components/        UI components (game stage, HUD, selectors, overlays)
    renderers/       DOM and PixiJS renderers (switchable at runtime)
  constants/         Well geometry, input/scoring tuning, tetromino + SRS kick
                     tables, difficulty presets, shared palette
  game/              Lit game-session controller and keyboard/pointer input
  pages/             Route-level pages (home, fullscreen, 404)
  schema/            Zod schemas
  services/          Browser monitoring, music, and synthesized sound effects
  stores/            Jotai atoms with localStorage persistence
  types/             TypeScript type definitions
  utils/             Pure game logic (board, tetromino rotation/kicks, bag RNG,
                     gravity, scoring, lock delay, the state-machine reducer)
```

The `GameSession` Lit controller advances immutable snapshots in a fixed-timestep animation loop. The stage updates when the visible scene changes, while the HUD updates when a displayed statistic changes. Both renderers consume `collectRenderCells` for the board, active piece, ghost, hold, and next queue.

Gameplay rules live in pure functions under `src/utils`. The seeded bag makes runs reproducible for unit tests.

## Development

```sh
pnpm install
pnpm dev          # Start dev server
pnpm test         # Run unit tests
pnpm e2e          # Run Playwright e2e tests (requires pnpm build first)
pnpm storybook    # Component explorer
pnpm typecheck    # TypeScript project check
pnpm lint         # ESLint
pnpm build        # Production build
```

End-to-end tests run against the production build served by `vite preview` under the `/yukino-game/` base path, mirroring the deployed environment.

## Monitoring

Set `VITE_YUKINO_SENTRY_DSN` at build time to a Yukino Sentry ingest endpoint, such as `https://telemetry.example.com/api/log`. Use an endpoint that accepts the SDK's JSON event batches. Existing Sentry.io DSNs use a different protocol. For a cross-origin endpoint, configure the collector to accept requests from the game's origin.

Monitoring initializes only when the endpoint is configured. Set `VITE_YUKINO_SENTRY_SAMPLE_RATE` to a number from 0 to 1 to sample events. The default is 1. Reports include the mode and release.

## Deployment

Every push to `main` (or a manual workflow dispatch) runs unit tests, builds with the `/yukino-game/` base, and publishes to GitHub Pages via `.github/workflows/deploy.yml`. A `404.html` copy of the app shell provides the SPA fallback for deep links.
