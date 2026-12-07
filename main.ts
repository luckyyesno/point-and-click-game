// Entry point for the Lampwick Cove point-and-click entry (Node 22, standard library only).
//
// The deliverable is the static game in game/ plus its screenshots in screenshots/. This
// program stages both into the output directory and asks the vendored make.fun library to
// summarise the staged tree into dossier.json, the file the judges read. Run it locally with
// MAKEFUN_OUTPUT_DIR set to a scratch folder to preview exactly what gets handed in:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const ownDir = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's limits for a game entry, mirrored here so a bad tree is refused locally with the
// same numbers the scorer applies: dossier text budget, at most 4 screenshots of 256 KiB,
// at most 993 game entries totalling 48 MiB, and no game path longer than 1000 bytes.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

stageAndSummarise();

function stageAndSummarise(): void {
  mkdirSync(targetDir, { recursive: true });
  cpSync(join(ownDir, 'game'), join(targetDir, 'game'), { recursive: true });
  mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
  const shotsSource = join(ownDir, 'screenshots');
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, join(targetDir, 'screenshots'), { recursive: true });
  }

  try {
    const dossier = buildDossier(targetDir, limits);
    writeFileSync(join(targetDir, 'dossier.json'), dossier);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier reports only the first problem it meets. For a local run it is kinder to
    // list every problem at once, so re-check the staged tree ourselves before giving up.
    console.error(describeRefusals(targetDir, err));
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// Refusal report: walk the staged tree and collect every way it breaks the
// gate's limits, in plain lines a human can act on.
// ---------------------------------------------------------------------------

function describeRefusals(root: string, firstError: Error): string {
  const problems: string[] = [];
  collectGameProblems(join(root, 'game'), problems);
  collectScreenshotProblems(join(root, 'screenshots'), problems);
  if (problems.length === 0) {
    return `main.ts: no dossier.json written: ${firstError.message}`;
  }
  const noun = problems.length === 1 ? 'reason' : 'reasons';
  return [
    `main.ts: no dossier.json written: this entry breaks the gate in ${problems.length} ${noun}:`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier itself stopped at the first: ${firstError.message})`,
  ].join('\n');
}

function collectGameProblems(gameDir: string, problems: string[]): void {
  const fmt = (v: number): string => v.toLocaleString('en-US');
  if (!isDir(gameDir)) {
    problems.push('game/ is missing or not a directory (it must hold the static game, index.html at its root)');
    return;
  }

  let entryCount = 0;
  let byteTotal = 0;
  let indexBytes: number | null = null;
  let indexIsDir = false;
  const overlongPaths: string[] = [];

  const walk = (dir: string, prefix: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
      entryCount += 1;
      if (Buffer.byteLength(rel) > (limits.game_path_max_bytes ?? 1000)) overlongPaths.push(rel);
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (rel === 'index.html') indexIsDir = true;
        walk(full, rel);
      } else if (entry.isFile()) {
        const size = lstatSync(full).size;
        byteTotal += size;
        if (rel === 'index.html') indexBytes = size;
      } else {
        problems.push(`game/${rel} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  };
  walk(gameDir, '');

  for (const rel of overlongPaths.slice(0, 5)) {
    problems.push(`game/${rel} is a path of ${fmt(Buffer.byteLength(rel))} bytes (max ${fmt(limits.game_path_max_bytes ?? 1000)})`);
  }
  if (overlongPaths.length > 5) {
    problems.push(`... and ${fmt(overlongPaths.length - 5)} more paths under game/ over the path limit`);
  }
  if (entryCount > (limits.game_max_files ?? Infinity)) {
    problems.push(`game/ has ${fmt(entryCount)} files and directories (max ${fmt(limits.game_max_files ?? 0)})`);
  }
  if (byteTotal > (limits.game_max_bytes ?? Infinity)) {
    problems.push(`game/ files come to ${fmt(byteTotal)} bytes in total (max ${fmt(limits.game_max_bytes ?? 0)})`);
  }
  if (indexIsDir) problems.push('game/index.html is a directory, not the page');
  else if (indexBytes === null) problems.push('game/index.html is missing (the page a browser opens, at game/ root)');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }
}

function collectScreenshotProblems(shotsDir: string, problems: string[]): void {
  const fmt = (v: number): string => v.toLocaleString('en-US');
  if (!isDir(shotsDir)) {
    problems.push('screenshots/ is missing or not a directory (it holds the PNG or JPEG screenshots, first by name is the cover)');
    return;
  }
  const names = readdirSync(shotsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (names.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
  if (names.length > maxShots) {
    problems.push(`screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)}): ${names.join(', ')}`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const full = join(shotsDir, name);
    const size = lstatSync(full).size;
    if (size > maxShotBytes) {
      problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = readFileSync(full).subarray(0, 8);
    const isPng = head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const isJpeg = head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images)`);
    }
  }
}

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}
