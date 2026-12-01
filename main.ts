// EMBERFALL entry program (Node 22, standard library only). It hands the game
// in: copies game/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with the vendored make.fun
// library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// It never writes into the repository and never changes the output
// directory's own mode — only the files it writes are set to 0644, and a
// read-back check asserts that mode before the program exits.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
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

/** Every plain file under `dir`, as paths relative to it. */
function listFiles(dir: string, rel = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(dir, rel), { withFileTypes: true })) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    if (entry.isDirectory()) found.push(...listFiles(dir, path));
    else if (entry.isFile()) found.push(path);
  }
  return found;
}

/** Set mode 0644 on every file the program wrote, and assert it reads back. */
function assertFileModes644(dir: string): void {
  for (const path of listFiles(dir)) {
    const full = join(dir, path);
    chmodSync(full, 0o644);
    const mode = statSync(full).mode & 0o777;
    if (mode !== 0o644) {
      throw new Error(`main.ts: ${path} in the output reads back as mode ${mode.toString(8)}, not 0644`);
    }
  }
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
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (process.exitCode !== 1) {
  assertFileModes644(out);
  // Read the dossier back: it must be non-empty JSON before the run counts.
  const dossierPath = join(out, 'dossier.json');
  const dossierText = readFileSync(dossierPath, 'utf8');
  const dossier = JSON.parse(dossierText) as unknown;
  if (typeof dossier !== 'object' || dossier === null) {
    throw new Error('main.ts: dossier.json does not read back as a JSON object');
  }
  console.log(`main.ts: wrote game/, screenshots/ and dossier.json (${Buffer.byteLength(dossierText, 'utf8')} bytes) to ${out}`);
}
