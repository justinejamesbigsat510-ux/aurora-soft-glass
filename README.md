# Aurora — Soft Glass Music

A polished, self-contained music application with a quiet, atmospheric "soft glass" interface. Open **`aurora.html`** in any modern browser — there are no build steps, servers, fonts or CDN requests required at runtime.

## Highlights

- **Soft glass material system** — four restrained glass tokens over a near-black `#090A0D` foundation, artwork-tinted ambient light, and a faint film grain. No opaque panels, neon outlines or heavy borders.
- **Complete navigation** — Home, Search, Your Library, Liked Songs and Settings, plus detail pages for every playlist, album and artist, with back / forward history.
- **Working transport** — play / pause, next / previous (restart after 3 s), shuffle, repeat (off → all → one), seek and volume bars (pointer drag + keyboard), and a live progress clock. Playback state, queue and context follow whatever list you start from.
- **Immersive expanded player** — cross-fading blurred artwork backdrop, glass scrim, synced-by-section lyrics view, queue panel and keyboard focus handling.
- **Curated demo library** — 12 tracks, 7 playlists, 6 albums, 6 artists and 6 mood collections. Every cover, playlist cover and portrait is generated locally as an SVG data URI, so the app is fully offline.
- **Search** — live filtering across songs, playlists, albums and artists, mood chips, and a browse-by-mood landing state.
- **Library and Liked Songs** — tabbed library (Everything / Playlists / Albums / Artists) and a populated Liked Songs collection that updates instantly when you tap a heart.
- **Settings** — ambient atmosphere, reduce motion, crossfade, audio quality, an account panel and an honest "Connect Spotify" explainer. Liked songs, settings and volume persist to `localStorage` (guarded with `try/catch`, so it still works where storage is blocked).
- **Responsive** — full sidebar + mini player on desktop, an icon rail at tablet widths, and a bottom navigation bar + compact mini player + full-screen expanded player on mobile. No horizontal overflow.
- **Accessible and respectful of motion** — semantic buttons, `aria-pressed` / `aria-selected` / `aria-valuenow` state, focus trapping in the modal and expanded player, keyboard shortcuts, visible focus rings, and `prefers-reduced-motion` / manual reduce-motion support.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` or `Ctrl/⌘ K` | Focus search |
| `Space` | Play / pause (when not typing or on a control) |
| `Alt + →` / `Alt + ←` | Next / previous track |
| `Enter` / `Space` on a focused card | Open it |
| `←` `→` on a seek / volume bar | Adjust (hold `Shift` for larger steps) |
| `Home` / `End` on a bar | Jump to start / end |
| `Esc` | Close queue → expanded player → modal |

## Project layout

```
aurora.html              Generated, self-contained deliverable (open this)
build.ps1                Inlines src/* into aurora.html using PowerShell
src/
  index.template.html    Static shell + icon sprite + markup contract
  base.css               Tokens, atmosphere, shell, sidebar, top bar, player, expanded player, queue
  views.css              Home, cards, track tables, search, library, settings, modal, toast, responsive rules
  data.js                Catalog, SVG artwork generator, palettes
  app-1-core.js          State, persistence, player, ambient lighting, routing, shared markup helpers
  app-2-views.js         View builders (home, search, library, liked, playlist/album/artist, settings)
  app-3-wire.js          Event wiring, keyboard shortcuts, boot
README.md
```

### Rebuilding

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

The script concatenates the three `app-*.js` parts inside one IIFE, inlines the CSS and data, and writes `aurora.html`.

### Deploying

The repository is ready for Vercel as a plain static project: no build command, no environment variables. `vercel.json` rewrites `/` to `/aurora.html`, so the site is live at the project root. Import the repo in Vercel (or run `vercel --prod` from this folder) and every push to `main` redeploys.

## Demo vs. production

This build intentionally ships **without** React, Next.js, Tailwind, Framer Motion or a Node toolchain: the working environment had no Node/npm, so the same component model, design tokens and motion language were implemented in dependency-free HTML, CSS and vanilla JavaScript. All CSS custom properties, view builders and the icon sprite map cleanly onto those libraries if the project is later moved to a bundler.

What is real and what is simulated:

- **Real:** navigation, history, search, library filtering, likes and their persistence, settings, queue and context logic, transport clock, seek/volume, keyboard and focus behavior, responsive layout, reduced-motion handling.
- **Simulated:** audio playback. No audio stream is fetched; the progress clock drives UI state. The catalog is a curated demo library, not live Spotify data.
- **Deliberately not faked:** Spotify OAuth. The Settings → "Connect Spotify" dialog explains that streaming a real Spotify library requires a secure server-side OAuth flow (Authorization Code + PKCE, token refresh, secrets kept in server environment variables). No keys, tokens or client secrets exist in this frontend.

To connect the real Spotify Web API later, keep the interface in `src/app-1-core.js` / `src/app-2-views.js` intact and replace `window.AURORA_DATA` with data fetched from your own backend endpoints, which hold the OAuth tokens. The `data.js` shapes (`TRACKS`, `PLAYLISTS`, `ALBUMS`, `ARTISTS`, `PALETTES`, `ART`) are the contract those endpoints need to satisfy.
