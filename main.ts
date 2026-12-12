// THORNVEIL — Cards of the Drowned Orchard (Node 22, standard library only).
// A roguelike deckbuilder for make.fun: climb a branching map of ten
// flooded floors, fight turn-based card battles against enemies whose
// intents you can read, draft cards and relics, and face the Drowned
// Orchardist at the crown. The game itself is the static site under
// game/ (index.html + style.css + ES modules in game/src/, DOM/CSS art,
// WebAudio synth, no network, no library). This program hands it in: it
// copies game/ and screenshots/ beside this file into /output and writes
// /output/dossier.json with the vendored make.fun library, so the judge
// reads the screenshots and source outline exactly as shipped.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text budget, at most 4 screenshots of
// 256 KiB, and the game/ tree limits buildDossier enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = existsSync(join(here, 'screenshots'))
    ? '1-combat (cover), 2-map, 3-reward, 4-boss'
    : 'none';
  console.log(`THORNVEIL handed in: dossier.json written (${dossier.length} bytes) to ${out}; screenshots: ${shots}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
