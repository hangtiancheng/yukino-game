# Yukino Game

A guideline-style falling-block game. Stack tetrominoes, chase TETRIS lines and back-to-back bonuses, and compete for a place on the local top ten. Higher scores rank first. Lines break ties, then earlier entries win.

**Play it live:** <https://hangtiancheng.github.io/yukino-game/>

---

## Features

- **Guideline mechanics** — SRS rotation with full wall/floor kick tables, the 7-bag randomizer (seeded and deterministic per run), hold with swap, a five-piece next queue, and ghost piece projection.
- **Modern game feel** — DAS/ARR auto-shift, up to 20× soft-drop acceleration with a 40 ms minimum row interval for accelerated gravity, hard drop, 500 ms lock delay with capped move resets, and the classic gravity curve `(0.8 - (level - 1) * 0.007)^(level - 1)` seconds per row.
- **Guideline scoring** — Single/Double/Triple/TETRIS awards scaled by level, back-to-back TETRIS bonus, combo bonus, soft/hard drop points, and a difficulty multiplier on line awards.
- **Dual renderers, one visual language** — switch at runtime between a CSS-styled DOM renderer and a PixiJS WebGL renderer. Both consume a shared palette and a shared cell-layout description, so switching renderers keeps the same board and previews.
- **Four difficulty tiers** — start level and score multiplier scale from Low (Lv1, x1) to Hell (Lv10, x3).
- **Audio** — Web Audio synthesizes short clicks for movement and drops, and layered chimes for clears and level-ups. Sound effects and looping music have independent switches in Settings.
- **Appearance** — light and dark daisyUI themes with violet accents. Choose System, Light, or Dark in Settings.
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

Select **Start game** or focus the board and use a movement, rotation, hold, or drop key. Restart returns to Ready. Opening Settings or switching windows pauses a run. Resume explicitly to continue. Changing difficulty resets the run immediately.

On small screens and devices with a coarse pointer, tap **Start game** to reveal the touch controls. Hold an arrow to repeat movement. Spin rotates clockwise and Drop locks the piece. The fullscreen link switches layouts without losing the run. The separate browser fullscreen button requires browser support.

| Difficulty       | Starting level | Clear and combo multiplier |
| ---------------- | -------------: | -------------------------: |
| Low              |              1 |                         1× |
| Medium (default) |              3 |                       1.5× |
| High             |              6 |                         2× |
| Hell             |             10 |                         3× |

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

The level used for scoring is the level before the clear. Every ten lines add one level. Gravity stops accelerating at 1 ms per row. A placement without a clear resets the combo. Only a one-, two-, or three-line clear breaks the back-to-back chain. Drop points have no multiplier.

## Local data and offline play

There is no account or backend. The game stores the top ten finished runs and your preferences under `yukino-game-*` in browser storage. Player names accept 1–16 ASCII letters, digits, spaces, underscores and hyphens after trimming. If storage is blocked or full, changes last in memory for the current page. Clear site data to remove scores, settings and offline caches. Reloading ends the active run.

Open the production site online first and wait for its service worker to activate. Reload to play offline. The music cache depends on a complete audio response and may be empty if the browser requested only part of the track. Pixi loads on demand and falls back to DOM if initialization fails.

---

## Tech Stack

| Layer                          | Technology                                         |
| ------------------------------ | -------------------------------------------------- |
| UI                             | Lit, `@yukino.js/lit-jsx`, Tailwind CSS, daisyUI   |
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

Use Node.js 24.12 or later and pnpm 12.10.1. Run commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. Development serves the game at `/`. Production and preview use `/yukino-game/`. For a fresh production check run the following commands.

```sh
pnpm browser:install
pnpm run ci
```

On Linux, append `--with-deps` to the browser installation command if system libraries are missing. Playwright starts its own preview on 127.0.0.1 port 4173. Stop other servers on that port before testing.

| pnpm                      | Purpose                                                    |
| ------------------------- | ---------------------------------------------------------- |
| dev, start                | Start Vite                                                 |
| build                     | Type-check, bundle into dist and create the Pages fallback |
| pwa                       | Regenerate PWA icons from public/h-icon.svg                |
| preview, preview:test     | Serve the build on the default or fixed test address       |
| storybook, sb             | Explore components                                         |
| build:storybook           | Generate storybook-static                                  |
| lint, lint:fix            | Check or fix lint issues                                   |
| format:check, format      | Check or apply formatting                                  |
| typecheck                 | Check application, stories, tests and tool configuration   |
| test, test:unit           | Run Vitest once                                            |
| test:watch, test:coverage | Watch tests or collect V8 coverage                         |
| browser:install           | Install Chromium headless shell                            |
| e2e                       | Test the existing build                                    |
| test:e2e                  | Build and run Chromium tests                               |
| check                     | Check formatting, lint, types and unit tests               |
| ci                        | Run check, test:e2e and build:storybook                    |

Run `pnpm` to list scripts. Use `pnpm test -- tests/utils/game-state.test.ts` to isolate a failure. Browser tests cover navigation, keyboard input, touch layouts, focus, settings and persistence. For device testing, run `pnpm dev --host` on a trusted network and open the displayed network URL. Service workers require HTTPS or localhost.

## Monitoring

Yukino Sentry runs only on the Vite development server. `pnpm dev` posts reports to the local `/sentry` endpoint. The Vite plugin writes them to `logs/sentry_*.jsonl` and uses development source maps to resolve error locations when available.

Set `VITE_YUKINO_SENTRY_SAMPLE_RATE` to a number from 0 to 1 to sample development events. The default is 1. Monitoring is disabled in production builds and `vite preview`.

## Deployment

The [Pages workflow](.github/workflows/deploy.yml) runs the full CI command for pull requests, pushes to main and manual runs. Only pushes to main and manual runs publish dist. Select GitHub Actions as the Pages source. For another host, update the production base in vite.config.ts, Playwright URLs, homepage and social image URL. Serve index.html for navigation requests including the fullscreen route.

## License

[MIT](LICENSE) covers the project code. Check the licensing of third-party assets before redistribution.
