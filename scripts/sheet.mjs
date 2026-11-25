// Joins tour screenshots into contact sheets (N per row) for quick review.
//   node scripts/sheet.mjs <name-prefix> [perSheet]
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const [prefix, per = "5"] = process.argv.slice(2);
const dir = path.resolve("shots/tour");
const files = (await readdir(dir)).filter((f) => f.startsWith(prefix) && /-\d\d\.png$/.test(f)).sort();
const n = Number(per);
for (let i = 0; i < files.length; i += n) {
  const group = files.slice(i, i + n);
  const metas = await Promise.all(group.map((f) => sharp(path.join(dir, f)).metadata()));
  const w = metas[0].width, h = metas[0].height, gap = 12;
  await sharp({ create: { width: group.length * (w + gap) - gap, height: h, channels: 3, background: "#ff00ff" } })
    .composite(group.map((f, k) => ({ input: path.join(dir, f), left: k * (w + gap), top: 0 })))
    .jpeg({ quality: 82 })
    .toFile(path.join(dir, `sheet-${prefix}-${String(i / n).padStart(2, "0")}.jpg`));
}
console.log("sheets:", Math.ceil(files.length / n));
