// NOT ME — hand-in program (Node 22, standard library only).
// One editorial cartoon: a golden retriever sits like a statue between
// the two burst halves of a teal cushion, fluff on its head and nose,
// paw resting on the wreckage, eyes sliding sideways in total denial.
// This program checks the picture against the gate (1024x1024 JPEG,
// at most 1 MiB) and writes it to /output/entry.png unchanged.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const cartoon = readFileSync(join(here, 'picture.jpg'));

// Read the dimensions out of the JPEG start-of-frame marker instead of
// trusting the file name, so a bad export is caught before submission.
function frameSize(bytes: Buffer): [number, number] {
  if (bytes.readUInt16BE(0) !== 0xffd8) throw new Error('picture.jpg lacks a JPEG header');
  let at = 2;
  while (at + 9 < bytes.length) {
    const marker = bytes[at + 1];
    const span = bytes.readUInt16BE(at + 2);
    const isFrame = marker >= 0xc0 && marker <= 0xcf
      && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
    at += 2 + span;
  }
  throw new Error('picture.jpg has no frame header');
}

// Against the published brief (comedic clarity, expressive charm,
// one-frame storytelling, editorial craft): burst seam and zipper on
// both cushion halves, fluff footprints leading straight to the dog,
// and that sideways smug look doing the denying.
if (cartoon.readUInt16BE(cartoon.length - 2) !== 0xffd9) {
  throw new Error('picture.jpg is truncated: no end-of-image marker');
}
const [width, height] = frameSize(cartoon);
if (width !== 1024 || height !== 1024) throw new Error(`cartoon is ${width}x${height}, not 1024x1024`);
if (cartoon.length > 1048576) throw new Error(`cartoon is ${cartoon.length} bytes, over the 1 MiB gate`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), cartoon);
console.log(`NOT ME: wrote ${width}x${height} entry.png (${cartoon.length} bytes) to ${outDir}`);
