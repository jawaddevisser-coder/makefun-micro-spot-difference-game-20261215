// Twin Lanterns — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules, no
// library, no network request). This program copies game/ and screenshots/ from
// beside this file into the output directory — /output in the grader, or
// MAKEFUN_OUTPUT_DIR locally — and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        # play it locally at http://localhost:8080

import {
  chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, rmSync,
  statSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: only text_max_bytes shapes the dossier bytes; the rest refuse
// an entry the scorer would refuse anyway (over 4 screenshots or one over 256 KiB,
// over 993 entries in game/, over 48 MiB of game files, a game/ path over 1000
// bytes — game/ shares /output's 1000-entry cap with screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy a tree file by file, normalising modes: directories 0755, files 0644. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  try { chmodSync(to, 0o755); } catch { /* best effort on odd filesystems */ }
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(source, target);
    } else if (entry.isFile()) {
      copyFileSync(source, target);
      try { chmodSync(target, 0o644); } catch { /* best effort */ }
    }
    // Anything else (a symlink, a socket) is not part of a static game: skip it
    // here and let buildDossier's own checks report the source tree if needed.
  }
}

// Empty the output directory's contents but never remove the directory itself:
// in the grader it is a mount point the platform owns.
mkdirSync(out, { recursive: true });
try { chmodSync(out, 0o755); } catch { /* best effort: the grader owns /output */ }
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  try { chmodSync(join(out, 'dossier.json'), 0o644); } catch { /* best effort */ }
  const gameBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`Twin Lanterns handed in: game/ + screenshots/ + dossier.json (${gameBytes} bytes) in ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from you, so a local run is where a refusal
  // is read: name it plainly and exit 1.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
