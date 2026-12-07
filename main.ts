// The Lighthouse Keeper's Last Shift — make.fun entry program (Node 22).
//
// The game itself is the static site in game/ (index.html + style.css + game.js,
// hand-drawn SVG scenes, no assets and no network). This program hands it in:
// it copies game/ and screenshots/ from beside this file into the output
// directory (/output in the grader, or $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with buildDossier from the vendored make.fun library,
// using the scorer's caps so an over-limit entry fails here first, loudly.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    console.error('game/index.html is missing — nothing to hand in.');
    process.exitCode = 1;
    return;
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`handed in: game/ + screenshots/ + dossier.json -> ${out}`);
}

handIn();
