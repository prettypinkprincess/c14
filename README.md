# ASCEND — Personal System

An original **progression-fantasy style self-improvement app**, inspired by the
"system" game interfaces popular in progression fantasy. It is an independent,
original project — not affiliated with Solo Leveling or any other work, and it
uses an original game-system tone rather than copying any existing dialogue or
characters.

Turn your real life into a game: clear daily quests and missions, earn XP and
gold, level up your attributes, unlock achievements, and spend gold on
real-life rewards.

## Features

- **Player HUD** — level, XP bar, Hunter rank (E → S), gold, and daily streak
- **Six attributes** — Strength, Vitality, Agility, Intellect, Perception,
  Willpower, each with its own leveling progress
- **Daily Quests** — auto-resetting objectives that grant XP, gold, and attribute
  points (resets at midnight with a live countdown)
- **Missions** — your own one-time quests with F–S difficulty tiers
- **Achievements** — unlockable badges for streaks, levels, and totals
- **Reward Shop** — spend gold on real-life rewards you define
- **System voice** — original spoken lines via the browser's speech synthesis
- **Local & offline** — all data stays in your browser (localStorage); the app
  shell is cached by a service worker so it works offline
- **Installable** — add it to your home screen as a PWA

## Run locally

The app is a static site with no build step or dependencies. Serve the folder
over HTTP (service workers and the PWA need `localhost` or HTTPS):

```bash
python3 -m http.server 8080 --bind 0.0.0.0
```

Then open the printed URL. For an installable home-screen app on Android/iOS,
deploy the folder to an HTTPS host and choose **Add to Home Screen** / **Install
app** in the browser.

## Files

| File | Purpose |
|------|---------|
| `index.html` | App markup and layout |
| `styles.css` | Holographic, game-system theming |
| `app.js` | State, persistence, rendering, and game logic |
| `manifest.webmanifest` | PWA metadata |
| `sw.js` | Service worker (offline app shell) |
| `icon.svg` | App icon |

## Privacy

No accounts, no servers, no external APIs. Your progress is stored only in the
browser you use. Use **Settings → Export** to back up your save as JSON, or
**Import** to restore it.
