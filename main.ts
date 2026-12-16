// Entry point for "Lampu Kota, Beda Tipis" (best-spot-the-difference-game-20261216-0400).
//
// The game itself is the static site under game/ (index.html + ES modules,
// no build step, no network). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory and writes
// dossier.json there with buildDossier from the vendored make.fun library.
//
// Output directory: /output in the grader, MAKEFUN_OUTPUT_DIR locally, e.g.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader rules honoured here:
//  - the output directory itself is never deleted; only the entries inside
//    it are cleared before copying (deleting /output breaks the grader);
//  - everything written is a plain relative name directly in the output
//    folder (game/, screenshots/, dossier.json) — no nested junk, no
//    .gitkeep placeholders;
//  - two runs over the same repo write byte-identical output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition gate: text_max_bytes shapes the dossier text;
// the rest refuse an entry the scorer would refuse anyway (more than 4
// screenshots or one over 256 KiB; game/ over 993 entries, 48 MiB, or a
// path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearInside(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  // Sorted so the copy order (and any directory listing of the result) is
  // deterministic across runs and filesystems.
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) continue;
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) cpSync(src, dst);
  }
}

// A plain-language list of every cap this entry breaks, so a local run says
// exactly what to fix instead of stopping at buildDossier's first refusal.
function refusalReport(err: Error): string {
  const lines: string[] = [];
  const gameDir = join(out, 'game');
  const shotsDir = join(out, 'screenshots');

  let gameEntries = 0;
  let gameBytes = 0;
  const walk = (dir: string, rel: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      gameEntries += 1;
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
        lines.push(`  dossier cap: game/${path} path is over ${caps.game_path_max_bytes} bytes`);
      }
      if (entry.isDirectory()) walk(join(dir, entry.name), path);
      else if (entry.isFile()) gameBytes += statSync(join(dir, entry.name)).size;
      else lines.push(`  dossier: game/${path} is not a plain file or directory`);
    }
  };
  if (existsSync(gameDir)) {
    walk(gameDir, '');
    if (!existsSync(join(gameDir, 'index.html'))) lines.push('  dossier: game/index.html is missing');
    if (gameEntries > (caps.game_max_files ?? 993)) {
      lines.push(`  dossier cap: game/ has ${gameEntries} entries (max ${caps.game_max_files})`);
    }
    if (gameBytes > (caps.game_max_bytes ?? 50331648)) {
      lines.push(`  dossier cap: game/ files total ${gameBytes} bytes (max ${caps.game_max_bytes})`);
    }
  } else {
    lines.push('  dossier: game/ is missing');
  }

  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) lines.push('  dossier: screenshots/ holds no image');
    if (shots.length > (caps.screenshots?.max ?? 4)) {
      lines.push(`  dossier cap: screenshots/ has ${shots.length} files (max ${caps.screenshots?.max}): ${shots.join(', ')}`);
    }
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > (caps.screenshots?.max_bytes ?? 262144)) {
        lines.push(`  dossier cap: screenshots/${name} is ${bytes} bytes (max ${caps.screenshots?.max_bytes})`);
      }
      if (!/\.(png|jpe?g)$/i.test(name)) {
        lines.push(`  dossier: screenshots/${name} is not a PNG or JPEG`);
      }
    }
  } else {
    lines.push('  dossier: screenshots/ is missing');
  }

  if (lines.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length} reason${lines.length === 1 ? '' : 's'}):`,
    ...lines,
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

clearInside(out);
copyTree(join(here, 'game'), join(out, 'game'));
copyTree(join(here, 'screenshots'), join(out, 'screenshots'));

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote game/, screenshots/ and dossier.json to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(err));
  process.exitCode = 1;
}
