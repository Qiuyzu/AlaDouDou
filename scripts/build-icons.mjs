// Deterministic code-native pixel A monogram, with generous maskable safe area.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
const directory = fileURLToPath(new URL("../public/icons/", import.meta.url));
fs.mkdirSync(directory, { recursive: true });
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, bytes) {
  const data = Buffer.concat([Buffer.from(type), bytes]), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(bytes.length); crc.writeUInt32BE(crc32(data)); return Buffer.concat([length, data, crc]);
}
const glyph = ["0011100", "0110110", "1100011", "1100011", "1111111", "1100011", "1100011"];
for (const size of [180, 192, 512]) {
  const rowBytes = size * 3 + 1, raw = Buffer.alloc(rowBytes * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, gx = Math.floor((u - .29) / .06), gy = Math.floor((v - .29) / .06);
    const ink = gx >= 0 && gx < 7 && gy >= 0 && gy < 7 && glyph[gy][gx] === "1";
    const color = ink ? [185, 75, 49] : [255, 249, 237];
    const offset = y * rowBytes + 1 + x * 3; color.forEach((c, i) => raw[offset + i] = c);
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(size); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 2;
  fs.writeFileSync(directory + `icon-${size}.png`, Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
console.log("Generated opaque pixel-monogram PWA icons (180 / 192 / 512).");
