// Local preview of dist/ that behaves like the real host (Netlify):
// /printers -> dist/printers/index.html, unknown addresses -> dist/404.html (status 404).
//   npm run preview            http://localhost:4173
//   npm run preview -- --host  also reachable from your phone on the same Wi-Fi
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { networkInterfaces } from "node:os";
import path from "node:path";

const DIST = path.resolve("dist");
const PORT = Number(process.env.PORT || 4173);
const HOST = process.argv.includes("--host") ? "0.0.0.0" : "127.0.0.1";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

function resolve(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).split(path.sep).filter(Boolean).join(path.sep);
  const file = path.join(DIST, clean);
  if (!file.startsWith(DIST)) return null;
  if (existsSync(file) && statSync(file).isFile()) return file;
  const index = path.join(file, "index.html");
  if (existsSync(index)) return index;
  if (existsSync(file + ".html")) return file + ".html";
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let file = resolve(url.pathname);
  let status = 200;
  if (!file) {
    file = path.join(DIST, "404.html");
    status = 404;
    if (!existsSync(file)) {
      res.writeHead(404).end("Not found. Run npm run build first.");
      return;
    }
  }
  const ext = path.extname(file);
  const immutable = /^\/(assets|images|fonts)\//.test(url.pathname);
  res.writeHead(status, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache", "X-Content-Type-Options": "nosniff" });
  createReadStream(file).pipe(res);
}).listen(PORT, HOST, () => {
  console.log(`YSA preview: http://localhost:${PORT}`);
  if (HOST === "0.0.0.0") for (const list of Object.values(networkInterfaces())) for (const a of list ?? []) if (a.family === "IPv4" && !a.internal) console.log(`On your phone:  http://${a.address}:${PORT}`);
});
