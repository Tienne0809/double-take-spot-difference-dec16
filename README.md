# Double Take

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tienne0809/double-take-spot-difference-dec16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tienne0809/double-take-spot-difference-dec16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An entry for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Eight sneaky differences hide in each of four original, procedurally drawn
scenes: Harbor Dawn, Market Morning, Garden Party and Night Station. A cat
keeps vanishing, lamps switch themselves, the moon changes its mind.

## Play

Open `game/index.html` in a desktop browser. No network, no assets, no build
step. Click either picture where the two differ; green rings mark what you
found and the counter shows how many remain. Wrong clicks cost points and
five seconds, hints pulse a golden ring, streaks raise your score, and
clearing a scene fast earns a time bonus and up to three stars.

Controls: mouse/touch, arrow keys + Enter to aim and pick, Tab switches
picture, `H` hint, `R` restart, `1`-`4` level select, `M` mute. Sounds are
generated with WebAudio.

## Build

`main.ts` (Node 22+) holds one scene-building program that both sides share:
it embeds that code into `game/index.html`, software-rasterises the four
screenshots from the exact same shape lists (mid-play frames with found
rings, progress pips and the remaining counter), copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
`dossier.json` there with `buildDossier` from `vendor/makefun-game.ts`.
Two runs produce byte-identical output.

## License

MIT. All artwork, names and sounds are original to this entry.
