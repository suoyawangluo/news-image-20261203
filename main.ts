// news-image-20261203 — Sum up 3 December's world news in one image.
// Node 22, standard library only. The entry image is the entry.png beside
// this file; the program copies it byte for byte to the output directory
// and verifies the copy's sha256 before it reports success, so both runs
// the grader performs write exactly the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

// sha256 of the verified entry image (1024x1024 PNG, 102,841 bytes).
const EXPECTED_SHA256 = '025c13ae5263fc86c95970bc410ebaa64b620d154424030d1c11c8661a9c9080';
const SOURCE = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUT_DIR, { recursive: true });
const outPath = join(OUT_DIR, 'entry.png');
copyFileSync(SOURCE, outPath);

const bytes = readFileSync(outPath);
const digest = createHash('sha256').update(bytes).digest('hex');
if (digest !== EXPECTED_SHA256) {
  console.error(`sha256 mismatch: got ${digest}, expected ${EXPECTED_SHA256}`);
  process.exit(1);
}
if (bytes.length > 1048576) {
  console.error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate limit`);
  process.exit(1);
}
// PNG IHDR: width and height are big-endian u32 at bytes 16 and 20.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(PNG_MAGIC) || bytes.toString('ascii', 12, 16) !== 'IHDR') {
  console.error('entry.png is not a PNG');
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  console.error(`entry.png is ${width}x${height}, over the 1024x1024 gate limit`);
  process.exit(1);
}
console.log(`wrote ${outPath} (${bytes.length} bytes, ${width}x${height}, sha256 ${digest})`);
