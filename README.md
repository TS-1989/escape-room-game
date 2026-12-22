# The Clockmaker's Study

![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/TS-1989/escape-room-game/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/TS-1989/escape-room-game/reward.svg)

An original escape room game built for the
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600)
bounty on make.fun.

Midnight in a clockmaker's study. The wall clock has stopped, and the door is
held by three locks: a brass padlock, a symbol dial lock, and a crank bolt
with its gear missing. Search one richly detailed room, chain the clues —
a key under the rug, two halves of a safe code, symbols hidden in plain
sight in the window glass — fill your inventory, and get out.

## How to play

- Open `game/index.html` in a desktop browser, or run `node serve.ts` and
  visit http://localhost:8080. No network needed; everything is local.
- Mouse: click objects to search them, click a dial to turn it, click
  inventory items to select them.
- Keyboard: `1`–`9` select items (or type the safe code while the keypad is
  open), `H` for a hint, `Esc` to step back from the keypad.
- The HUD tracks the three locks, your time, and your inventory. Hints only
  nudge; the room itself tells you everything.

## Layout

- `game/index.html` — the room, drawn as one SVG scene
- `game/style.css` — HUD, inventory, keypad and overlay styling
- `game/src/state.js` — items, answers and game state
- `game/src/puzzles.js` — every hotspot and how the clues chain
- `game/src/ui.js` — message bar, inventory, lock chips, timer, keypad
- `game/src/sound.js` — synthesized WebAudio sound effects
- `game/src/main.js` — wiring: hotspots, keyboard, overlays
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes
  `dossier.json` with the vendored make.fun library)
