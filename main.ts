// Lake Semberani — entrypoint.
// Copies game/ and screenshots/ into the output directory, then writes
// dossier.json describing them. Run with Node's type stripping:
//   node main.ts            (output: $MAKEFUN_OUTPUT_DIR or /output)
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Gate caps for this bounty: dossier text, at most 4 screenshots of at
// most 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const dest = join(outDir, name);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(here, name), dest, { recursive: true, dereference: true });
}

if (outDir === here) throw new Error('MAKEFUN_OUTPUT_DIR must not be the source directory');
mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('Lake Semberani: game + screenshots copied, dossier.json written (' + dossier.length + ' bytes) to ' + outDir);
