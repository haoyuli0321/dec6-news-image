// News-image entry (Node 22, standard library only): the program copies the
// front-page image beside it to the grader's output directory, then reports
// whether the image is inside the competition's gate limits. It uses no
// network, reads nothing outside this repository, and writes the same bytes
// on every run.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, 'entry.png'));

// Local gate check, printed on stderr: the file must be a whole PNG of at
// most 1 MiB and 1024 by 1024 pixels. This only reports; the copy above
// happens either way, and the server's gate makes the final call.
const buf = readFileSync(src);
const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const isPng = buf.length >= 24 && buf.subarray(0, 8).equals(pngSig);
const width = isPng ? buf.readUInt32BE(16) : -1;
const height = isPng ? buf.readUInt32BE(20) : -1;

const problems: string[] = [];
if (!isPng) problems.push('entry.png is not a PNG');
if (buf.length > 1048576) problems.push(`entry.png is ${buf.length} bytes (max 1048576)`);
if (width > 1024 || height > 1024) problems.push(`entry.png is ${width}x${height} px (max 1024x1024)`);
if (width < 1 || height < 1) problems.push(`entry.png is ${width}x${height} px (min 1x1)`);
if (problems.length > 0) {
  for (const p of problems) console.error(`gate: ${p}`);
} else {
  console.error(`ok: entry.png is a PNG, ${buf.length} bytes, ${width}x${height} px`);
}
