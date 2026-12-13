// The Gilded Observatory v3 — entry point for the make.fun deckbuilder bounty.
//
// The playable game is the static site in game/ (index.html plus ES modules in
// game/src/, no build step, no network). This program is only the courier: it
// copies game/ and screenshots/ into the output directory and writes
// dossier.json with the vendored make.fun library, under this bounty's caps.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    serve game/ statically, then open /?seed=vesper-418
//             (or ?auto=cover for the staged cover state)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Bounty gate: at most 4 screenshots of 256 KiB, game/ within 993 entries and
// 48 MiB, dossier text capped so the judge's contact sheet stays readable.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The cover is the first thing the judge sees; fail loudly if it is missing.
if (!existsSync(join(here, 'screenshots', '1-cover.jpg'))) {
  console.error('Gilded Observatory: screenshots/1-cover.jpg missing — restage with ?auto=cover&seed=vesper-418');
  process.exitCode = 1;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Gilded Observatory v3: dossier written (${dossier.length} bytes) to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Gilded Observatory: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
