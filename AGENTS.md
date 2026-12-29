# AGENTS.md — scmaster4-remake

## Overview
- Offline single-player 2×3 tactical card battle TCG (`index.html`, `style.css`, `cards.js`, `engine.js`, `game.js`).
- Must remain directly runnable by opening `index.html` in a browser (`file://`) without a build step or server.

## Module Boundaries
- `cards.js`: Card, pack, starter deck, story stage, and item data definitions (classic script + CommonJS export).
- `engine.js`: Pure battle rules and profile calculation helpers (no DOM/localStorage access; classic script + CommonJS export).
- `game.js`: Browser UI, audio, `localStorage` persistence, and AI turn controller.

## Verification
- Syntax check: `npm run check`
- Unit tests: `npm test` (uses Node built-in `node --test`)
