// Gobble Getaway — the hand-in program (Node 22, standard library only).
// The game is the static files under game/ plus the screenshots/ renders;
// this program copies both into the output directory the grader reads.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
// A hand-in without screenshots is invalid on arrival, so fail here,
// loudly, instead of writing a dossier the gate would refuse.
if (!existsSync(join(here, 'screenshots'))) {
  throw new Error('screenshots/ is missing: stage the three shots (shots.json) before handing in');
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier is the judge's view of the entry: the game block, every source
// file, and the screenshots. The caps below mirror the gate's own limits, so
// a hand-in this program writes is one the gate accepts: at most 4 screenshots
// of 256 KiB each, a game/ of at most 993 files and 48 MiB, and a dossier
// text of at most 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
