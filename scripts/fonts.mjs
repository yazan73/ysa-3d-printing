// Downloads the self-hosted font files (woff2, Arabic + Latin subsets) into public/fonts.
// Run once with `npm run fonts`. The files are committed, so this is only needed to refresh them.
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("public/fonts");
const CDN = "https://cdn.jsdelivr.net/fontsource/fonts";
// [output name, fontsource path]
const FILES = [
  ["alexandria-arabic.woff2", "alexandria:vf@latest/arabic-wght-normal.woff2"],
  ["plex-arabic-400.woff2", "ibm-plex-sans-arabic@latest/arabic-400-normal.woff2"],
  ["plex-arabic-500.woff2", "ibm-plex-sans-arabic@latest/arabic-500-normal.woff2"],
  ["plex-arabic-600.woff2", "ibm-plex-sans-arabic@latest/arabic-600-normal.woff2"],
  ["aref-ruqaa-700.woff2", "aref-ruqaa@latest/arabic-700-normal.woff2"],
  ["amiri-700.woff2", "amiri@latest/arabic-700-normal.woff2"],
  ["space-grotesk-latin.woff2", "space-grotesk:vf@latest/latin-wght-normal.woff2"],
  ["inter-latin.woff2", "inter:vf@latest/latin-wght-normal.woff2"],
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
