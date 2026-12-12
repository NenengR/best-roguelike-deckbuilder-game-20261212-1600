# The Night Tram

A roguelike deckbuilder for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You conduct the last tram through a fogbound city. Eight stops branch ahead of
you: battles, elites, kiosks, depot rests and mystery passengers, ending at the
Terminus where The Timetable waits. Your deck is a stack of tickets that grows
after every fight. Every passenger shows their intent before they act, so each
turn is a plan: spend your Steam, block what is coming, mark what must fall.

## Play

Static files, no build step, no network. Serve the folder and open it:

    node serve.ts
    # open http://localhost:8080

Or open `game/index.html` from any static server. Keyboard and mouse:
1-9 play cards, arrow keys choose a target, Enter confirms, E ends the turn,
H help, M mute. Add `?seed=12345` for a repeatable route.

## What is inside

- 29 cards: attacks, skills, powers, exhausts, AoE, Marked, Weak, Soot, draw,
  Steam and healing, each with an upgraded form.
- 8 passenger kinds with readable intent patterns, elites and a boss.
- A branching route map of 8 stops that ends the run, relics, a kiosk with
  card removal, depot rests with card upgrades, and mystery-passenger events.
- Hand-drawn inline SVG art and a WebAudio synth. No libraries, no assets.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

MIT licensed. Original idea, art, names and sounds.
