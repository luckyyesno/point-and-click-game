# The Last Light of Lampwick Cove

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/luckyyesno/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/luckyyesno/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A hand-painted point-and-click adventure in one stormy night. The lighthouse lamp
has gone out, and the mail boat rounds the point at midnight. You are Pip, the
keeper's apprentice: talk to Wren by her fire, take the brass key from its hook,
fetch the oil from the locked store room, and climb to the lamp room in time.

## How to play

Serve the game folder with any static file server (or run `node serve.ts` here
and open http://localhost:8080), then open `game/index.html` in a desktop browser.
It plays entirely offline — no network requests, no build step.

- **Click** the floor to walk. **Click** a person, object or door to look, take,
  talk or travel — the line at the bottom of the screen names what the cursor is
  touching.
- **Click an item** in the strip to arm it, then click where it belongs: the key
  wants its lock, the oil wants the lamp, the matches want the wick.
- **Talk to Wren.** She remembers what you have done, and answers differently
  once you carry the key, and again once you carry the oil.
- `M` mutes the rain. `Esc` puts an item away.

## How it is built

Plain ES modules under `game/src/`, one clear job each: `paint.js` paints the
three rooms and the cove, `character.js` draws Pip and Wren, `scenes.js` holds
the hotspots and what they answer, `dialogue.js` is Wren's memory, `inventory.js`
the three keepsakes, `render.js` the frame and the interface, `audio.js` a small
synthesized soundscape (rain included), and `main.js` the loop that walks Pip
between a click and its answer. `main.ts` hands the game in: it copies `game/`
and `screenshots/` to the output and writes the dossier with the vendored
make.fun library.

## Screenshots

`screenshots/` holds four frames of the game itself: the cottage with Wren's
warning, the conversation, the lamp room, and the light lit.
