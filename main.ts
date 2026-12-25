// SPDX-License-Identifier: MIT
// Ship the finished picture, but only after proving it fits the gate:
// a square 1024-pixel PNG weighing no more than one mebibyte.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const folder = path.dirname(fileURLToPath(import.meta.url));
const picturePath = path.join(folder, "entry.png");
const picture = fs.readFileSync(picturePath);

const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (picture.length < 24 || !picture.subarray(0, 8).equals(pngMagic)) {
  throw new Error("expected a PNG picture");
}
const [width, height] = [picture.readUInt32BE(16), picture.readUInt32BE(20)];
if (width !== 1024 || height !== 1024) {
  throw new Error(`picture is ${width}x${height}; the gate wants 1024x1024`);
}
if (picture.length > 1_048_576) {
  throw new Error(`picture is ${picture.length} bytes; the cap is 1048576`);
}

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(destination, { recursive: true });
fs.copyFileSync(picturePath, path.join(destination, "entry.png"));
console.log(`entry.png ready: ${width}x${height}, ${picture.length} bytes`);
