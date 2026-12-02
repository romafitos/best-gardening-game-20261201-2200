// main.ts — LASTLIGHT GARDEN r2 hand-in (Node 22, standard library only).
// The program copies this repository's game/ and screenshots/ beside it into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes the dossier
// the judge reads, using the vendored make.fun library unchanged.
// It runs twice in the grader; both runs must write identical bytes, so it
// never reads the clock, the network, or the working directory: every path
// comes from import.meta.url, next to this file.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function clearDir(dir) {
  mkdirSync(dir, { recursive: true });
  // Sorted so the clear order is deterministic on every filesystem.
  for (const name of readdirSync(dir).sort()) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

clearDir(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  // The bounty dossier text cap (RULES.txt): 160 KiB, not the library default.
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodSync(join(out, 'dossier.json'), 0o644);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
