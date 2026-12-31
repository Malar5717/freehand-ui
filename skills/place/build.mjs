#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith("--")) {
      const key = k.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        args[key] = next;
        i++;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

function readImageDimensions(buf) {
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), mime: "image/png" };
  }

  if (
    buf.length >= 30 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h, mime: "image/webp" };
    }
    if (chunk === "VP8 " && buf.length >= 30) {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, mime: "image/webp" };
    }
    if (chunk === "VP8L" && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, mime: "image/webp" };
    }
  }

  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const len = buf.readUInt16BE(offset + 2);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        return {
          width: buf.readUInt16BE(offset + 7),
          height: buf.readUInt16BE(offset + 5),
          mime: "image/jpeg",
        };
      }
      offset += 2 + len;
    }
  }

  return null;
}

const args = parseArgs(process.argv.slice(2));
const outPath = args.out || args.o;
const imagePath = args.image || args.i || "";
const elementsFile = args["elements-file"] || "";
let elementsJson = args.elements || "[]";
const maxDim = Number(args["max-dim"] || 720);

if (!outPath) {
  console.error(
    "Usage: node build.mjs --out <out.html> [--image <screenshot.png>] [--elements-file <els.json> | --elements '[...]']"
  );
  process.exit(1);
}

if (elementsFile && fs.existsSync(elementsFile)) {
  elementsJson = fs.readFileSync(elementsFile, "utf8").trim() || "[]";
}

const tplPath = path.join(__dirname, "template.html");
let html = fs.readFileSync(tplPath, "utf8");

let w = Number(args.w || 880);
let h = Number(args.h || 495);
let dataUri = "";
let portraitStyle = "";

if (imagePath && fs.existsSync(imagePath)) {
  const buf = fs.readFileSync(imagePath);
  const info = readImageDimensions(buf);
  if (!info) {
    console.error(`Unsupported image format: ${imagePath} (use PNG, JPG, or WebP)`);
    process.exit(1);
  }
  const scale = Math.min(1, maxDim / Math.max(info.width, info.height));
  w = Math.max(1, Math.round(info.width * scale));
  h = Math.max(1, Math.round(info.height * scale));
  dataUri = `data:${info.mime};base64,${buf.toString("base64")}`;
  if (h > w) {
    portraitStyle = "max-height: 380px; width: auto; max-width: 100%; margin: 0 auto;";
  }
}

html = html
  .replaceAll("__W__", String(w))
  .replaceAll("__H__", String(h))
  .replaceAll("__BG_DATA_URI__", dataUri)
  .replaceAll("__PORTRAIT_STYLE__", portraitStyle)
  .replaceAll("__INITIAL_ELEMENTS__", elementsJson);

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, html, "utf8");
const size = fs.statSync(outPath).size;
console.log(`OK ${w}x${h} ${size}B`);
