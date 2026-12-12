// The Night Tram: a roguelike deckbuilder for make.fun (Node 22, stdlib only).
// You conduct the last tram through a fogbound city: an eight-stop branching
// route, a deck of tickets that grows after every battle, passengers whose
// intents are shown before they act, elites with relics, kiosks, depot rests,
// mystery passengers, and The Timetable waiting at the Terminus.
// The game is the static site in game/ (offline, keyboard and mouse, no
// network request, no library). This program hands it in: it copies game/ and
// screenshots/ beside this file to /output and writes /output/dossier.json
// with the vendored make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text budget, screenshot count and size, and the
// game/ tree limits that share /output's platform cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('The Night Tram: game, screenshots and dossier.json written to', out);
