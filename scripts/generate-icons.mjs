// Renders the PNG icons from the SVG logos made by generate-logo.py.  Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFile, writeFile } from "fs/promises";

const mark = await readFile("public/logo-mark.svg");
const word = await readFile("public/wordmark.svg");
const png = (svg, size) => sharp(svg, { density: 600 }).resize(size, size).png().toBuffer();

await writeFile("public/icon-192.png", await png(mark, 192));
await writeFile("public/icon-512.png", await png(mark, 512));
await writeFile("src/app/apple-icon.png", await png(mark, 180));
// Maskable: the mark on a full cream square with room around it for round and squircle crops
const inner = await sharp(mark, { density: 600 }).resize(360, 360).png().toBuffer();
await writeFile("public/icon-maskable.png", await sharp({ create: { width: 512, height: 512, channels: 4, background: "#fdfcf9" } }).composite([{ input: inner, gravity: "center" }]).png().toBuffer());
// Email header logo at twice its shown height (32px)
const meta = await sharp(word).metadata();
const h = 64, w = Math.round((meta.width / meta.height) * h);
await writeFile("public/email-logo.png", await sharp(word, { density: 600 }).resize(w, h).png().toBuffer());
// favicon.ico: a single 32px PNG inside an ICO wrapper
const p32 = await png(mark, 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
await writeFile("src/app/favicon.ico", Buffer.concat([head, p32]));
console.log("icons ok; email logo", w / 2, "x", h / 2);
