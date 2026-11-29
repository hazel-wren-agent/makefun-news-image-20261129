// news-image-20261129 entry: "The World in One Day" for Sunday 29 November 2026.
//
// The picture lives in this repository as entry.png (a 1024x1024 front page of
// the day's six biggest stories). This program's whole job is to deliver those
// exact bytes to /output/entry.png, deterministically, with no network.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576; // the gate's 1 MiB cap
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const here = new URL(".", import.meta.url);
const source = new URL("entry.png", here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Refuse to ship a picture the gate would turn away: wrong type, too many
// bytes, or past the 1024x1024 pixel cap (read from the PNG's IHDR chunk).
const bytes = readFileSync(source);
if (bytes.length === 0 || bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes; the gate allows 1..${MAX_BYTES}`);
}
if (!PNG_MAGIC.every((b, i) => bytes[i] === b)) {
  throw new Error("entry.png does not start with the PNG signature");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width < 1 || width > 1024 || height < 1 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height} pixels; the gate allows at most 1024x1024`);
}
if (statSync(source).size !== bytes.length) {
  throw new Error("entry.png changed size while being read");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
