# The Lighthouse Keeper's Last Shift

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kizura2003/lighthouse-keepers-last-shift/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kizura2003/lighthouse-keepers-last-shift/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000).

Mara has kept Gullrock Light for eleven years. Tonight is her last shift: a storm is
coming in, the mail ship *Petrel* is due past the reef by midnight, and the great lamp
is dark. Search the rowboat, brave the tide pool, read the logbook, mind the cat — then
fit the wick, pour the oil, crank the lamp up into the lens, and strike the match.
In that order. The logbook is very clear about the order.

## Play

Open `game/index.html` in a desktop browser (or serve the folder with any static
server). It plays fully offline: every scene is hand-placed SVG drawn by `game/game.js`,
with no image assets, no libraries, and no network requests.

- **Click** a brass-ringed hotspot to walk there and use it.
- **Right-click** a hotspot to look at it.
- **Click a satchel item**, then click where to use it (or press `1`–`6`).
- **`H`** marks every usable hotspot; **arrow keys** walk; **Esc** puts an item away.
- Optional generated sound (storm bell, gull, clicks) via the Sound button.

Three painted scenes — the stormy shore, the keeper's cottage, and the lamp room —
a sequential inventory puzzle chain, dialogue with a gull and a cat, and a dawn ending.

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game (`game/index.html?shot=shore|cottage|lamp|ending`
reaches each pictured state instantly).

## License

MIT — see [LICENSE](LICENSE).
