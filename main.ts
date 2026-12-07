// The hand-in program for The Lantern Keeper's Attic (Node 22, standard library
// only): the game is this directory's game/ folder, plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library and no
// network request), and the program hands it in. It copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library.
//
// The game itself is a point-and-click adventure in game/src/: config.js holds the
// attic's hotspots and every line of dialogue, world.js holds the rules (two-item
// inventory, lantern, chest, three screens), render.js paints the attic, the
// character Milo, the dialogue bar and the inventory strip, input.js reads clicks
// and hovers, shots.js stages the four screenshot scenes by playing the real game,
// and main.js boots it. The dossier carries those sources and the four screenshots
// the judge compares; the screenshots are the game's own renders, taken in headless
// Chrome from the ?shot= scenes in shots.json.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json). This entry is far inside every one: 4 screenshots, the largest 66 KiB; 8 files
// under game/; the dossier's text well under its 160 KiB cap — so a refusal here means the game itself changed,
// and the report below names the file and the cap it is over.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each, where buildDossier itself stops at the
 * first: a cap (`dossier cap:`) with the path over it and what was measured, a count or bytes, or another rule a file
 * breaks (`dossier:`). `root` is the directory the kit hands in, game or app. It reads only directory listings and
 * each screenshot's first 8 bytes.
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listing = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // The tree, walked as buildDossier walks it: every file, directory and link is an entry, and the files' sizes are summed.
  const treeDir = join(dir, root);
  const maxEntries = cap('max_files') ?? Infinity;
  const maxTreeBytes = cap('max_bytes') ?? Infinity;
  const maxPathBytes = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir)) found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    // The entries in each directory at the tree's root, at any depth: where a count over the cap comes from.
    const under = new Map<string, number>();
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listing(rel === '' ? treeDir : join(treeDir, rel), rel === '' ? `${root}/` : `${root}/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) longPaths.push(`dossier cap: ${root}/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPathBytes)})`);
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) {
          directories.push(path);
          stack.push(path);
        } else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        if (rel !== '') under.set(top, (under.get(top) ?? 0) + 1);
      }
    }
    found.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) found.push(`dossier cap: ... and ${n(longPaths.length - 5)} more paths under ${root}/ over ${n(maxPathBytes)} bytes`);
    if (entries > maxEntries) {
      const most = [...under].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${root}/${top}/ (${n(count)})`);
      found.push(`dossier cap: ${root}/ has ${n(entries)} files and directories (max ${n(maxEntries)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxTreeBytes) found.push(`dossier cap: ${root}/ is ${n(total)} bytes (max ${n(maxTreeBytes)})`);
    if (root === 'game') {
      const index = files.find((f) => f.path === 'index.html');
      if (!index) found.push('dossier: game/index.html is missing');
      else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // The screenshots, read the way buildDossier reads them: their names, their sizes and their first 8 bytes.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = caps.screenshots?.max ?? DOSSIER_MAX_IMAGES;
  const maxShotBytes = caps.screenshots?.max_bytes ?? Infinity;
  if (!isDirectory(shotsDir)) found.push('dossier: screenshots/ is missing or not a directory');
  else {
    const shots = listing(shotsDir, 'screenshots/').filter((e) => !e.name.startsWith('.')).sort((a, b) => (a.name < b.name ? -1 : 1));
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ holds ${n(shots.length)} images (max ${n(maxShots)})`);
    for (const shot of shots) {
      const path = join(shotsDir, shot.name);
      if (!lstatSync(path).isFile()) {
        found.push(`dossier: screenshots/${shot.name} is not a regular file`);
        continue;
      }
      const size = lstatSync(path).size;
      if (size > maxShotBytes) found.push(`dossier cap: screenshots/${shot.name} is ${n(size)} bytes (max ${n(maxShotBytes)})`);
      if (!/^[A-Za-z0-9._-]{1,128}$/.test(shot.name) || shot.name.startsWith('-')) found.push(`dossier: screenshots/${shot.name} has a name outside letters, digits and . _ -`);
      const fd = openSync(path, 'r');
      try {
        const head = Buffer.alloc(8);
        readSync(fd, head, 0, 8, 0);
        const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
        const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
        if (!png && !jpeg) found.push(`dossier: screenshots/${shot.name} is neither a PNG nor a JPEG`);
      } finally {
        closeSync(fd);
      }
    }
  }

  // The dossier itself, against its cap.
  const dossier = join(dir, 'dossier.json');
  try {
    const size = lstatSync(dossier).size;
    if (size > DOSSIER_MAX_BYTES) found.push(`dossier cap: dossier.json is ${n(size)} bytes (max ${n(DOSSIER_MAX_BYTES)})`);
  } catch {
    // buildDossier has not written it yet (or the write failed): nothing to measure.
  }
  return found;
}

/** The refusals as one report, for the console when buildDossier stops at its first. */
function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, first: DossierError): string {
  const lines = dossierRefusals(dir, root, caps);
  if (lines.length === 0) lines.push(`dossier: ${first.message}`);
  return lines.join('\n');
}
