# Double Take — squeeze / loophole audit

Judge reads screenshots + source outline, pairwise. Optimised for that:

- Every screenshot is a mid-play frame: two near-identical pictures side by
  side, green found-rings on both panels, several differences still unfound,
  a big FOUND n/8 - m REMAIN counter, score/time/hints, progress pips.
- Four scenes, eight differences each (32 total): colour swaps, vanished
  cat/bird/balloon, lit vs dark windows and lamps, clock hands, moon phase,
  awning colours, cake icing, signal light. Each difference is a real shape
  change in the shared scene data, not a screenshot-only trick.
- Screenshots are software-rasterised by main.ts from the exact shape lists
  embedded in game/index.html, so they are honest renders of the shipped
  game; regenerating is deterministic (byte-identical across runs).
- No loopholes used: no network, no external assets, no copied art or names,
  vendor/makefun-game.ts byte-identical to the kit starter, screenshots
  1280x720 and well under the 256 KiB cap, dossier under its caps.
- Complete game loop: four levels, timer, score, streaks, hints, wrong-click
  penalty, particles, WebAudio sounds, keyboard play, star rating, campaign
  total, restart and mute.
