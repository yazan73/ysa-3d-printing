// Downloads the self-hosted font files (woff2, Arabic + Latin subsets) into public/fonts.
// Run once with `npm run fonts`. The files are committed, so this is only needed to refresh them.
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("public/fonts");
const CDN = "https://cdn.jsdelivr.net/fontsource/fonts";
// [output name, fontsource path]
const FILES = [
  ["cairo-arabic.woff2", "cairo:vf@latest/arabic-wght-normal.woff2"],
  ["cairo-latin.woff2", "cairo:vf@latest/latin-wght-normal.woff2"],
  ["aref-ruqaa-700.woff2", "aref-ruqaa@latest/arabic-700-normal.woff2"],
  ["amiri-700.woff2", "amiri@latest/arabic-700-normal.woff2"],
  ["jetbrains-mono-latin.woff2", "jetbrains-mono:vf@latest/latin-wght-normal.woff2"],
];

await mkdir(OUT, { recursive: true });
for (const [name, src] of FILES) {
  const res = await fetch(`${CDN}/${src}`);
  if (!res.ok) { console.error(`FAILED ${name}: ${res.status}`); process.exitCode = 1; continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 4).toString("latin1") !== "wOF2") { console.error(`NOT WOFF2 ${name}`); process.exitCode = 1; continue; }
  await writeFile(path.join(OUT, name), buf);
  console.log(`${name}  ${((await stat(path.join(OUT, name))).size / 1024).toFixed(1)} KB`);
}
