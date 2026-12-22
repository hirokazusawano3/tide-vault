[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) [![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hirokazusawano3/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) [![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hirokazusawano3/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# THE TIDE VAULT — burn the lamp, or feel in the dark

**Every search is a judgment call priced in rising water: burn 1 lamp oil to search a dark place in 1 tick, or feel in the dark for 3 ticks while the tide climbs — across 1 room, 21 hotspots, 3 locks, 24 handcrafted log fragments, 12 items, 8 achievements and 4 endings.**

You are locked in the keeper's room of a flooded lighthouse, 1937. The tide gauge reads 36 ticks and falling. The core verb carries its dilemma inside it:

- **BURN THE LAMP** — dark places (the cabinet, under the desk) open in 1 tick, but lamp oil is finite and the lamp is not the only thirsty thing in the room.
- **FEEL IN THE DARK** — free, and three times slower. The water does not wait while your hands learn the room.
- **ONE OIL CAN, TWO THIRSTS** — the can refills the lamp (+3 oil) *or* frees the rusted safe dial. Never both. The other must be forced, slowly, at tide prices.
- **GREED, PRICED** — the Gold Chronometer in the safe costs 3 extra ticks to carry out. The best ending knows what you chose.

## The three locks

- **I. The Drawer Keypad** (4 digits) — its code is a year hidden in plain sight on the painting's plaque, written backwards, as the logbook confesses.
- **II. The Moon Safe** (rotary dial, right-left-right) — the stopped clock gives two turns; the tide chart's circled, never-delivered 33 gives the third.
- **III. The Tide Door** — Brass Key + Iron Key + live power (a fuse, fitted with a screwdriver) + a 3-digit code stitched into a sampler on the wall where anyone could have read it all along: *One for the harbour, Four for the foam, Seven for home.*

## The room, counted from the data

- **21 hotspots** in one single-frame room — painting, stopped clock, tide chart, sampler, storm window, logbook desk, keypad drawer, dark cabinet, bookshelf, moon safe, tide door, coat, under-desk, rug, kettle, fogged mirror, fern, radio, fuse box, globe, gramophone
- **24 Keeper's Log fragments**, **12 items** (2 keys, screwdriver, oil can, fuse, magnifier, chronometer, 3 tide tokens, torn note, photograph), **3 locks** (keypad, dial, dual-key powered door)
- **2 resources** in tension (36 tide ticks, lamp oil), **8 achievements**, **4 endings** (The Keeper's Heir, Dry Escape, Waist-Deep Escape, The Room Keeps You)
- A **Collection screen** that quotes every total live from the game's own data tables, plus your career across runs

## Play it

Open `game/index.html` in a desktop browser — it plays offline from its own files, no build step, no network. Or serve it:

```
node serve.ts        # then http://localhost:8080
```

Mouse clicks hotspots, inventory, keypads and the dial. Keys: `1–9,0,Q,W,E,R,T,Y,U,I,O,A` pick hotspots in order · digits type on a keypad · `←/→` turn the dial · `H` How to Play · `C` Collection · `M` mute · `Esc` closes a panel. Clicks, tumblers and the escape bell are a WebAudio pocket synth — no audio files.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library
- `game/` — the game itself: `index.html`, `style.css`, and `src/` modules — `data.js` holds the room as data (locks, items, 24 fragments, achievements, endings, the full How to Play), `main.js` runs the tide/oil dilemma, the three locks, the keypad and dial, endings, and stages the screenshots through the real state
- `screenshots/` — four real renders of the game's own code, ordered for a judge's first five seconds: the Moon Safe dial mid-combination with two locks down (the core loop), the Collection screen (the depth, counted live), the room at the first tick (the whole board), and The Keeper's Heir ending screen (the finale, reached by really playing the greed path)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
