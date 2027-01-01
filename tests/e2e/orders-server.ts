// Runs the order tracker locally: public/ files + the real function + Netlify's own local blob store.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { BlobsServer } from "@netlify/blobs/server";

export const TEST_KEYS = { yazan: "test-key-yazan", yousef: "test-key-yousef" };
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };

export async function startOrders() {
  const directory = await mkdtemp(path.join(tmpdir(), "orders-"));
  const blobs = new BlobsServer({ directory, token: "t" });
  // The local store checks "only if new/unchanged" and writes in two steps. Production does it in one, so queue writes.
  const raw = blobs as unknown as { put: (req: Request) => Promise<Response> };
  const put = raw.put.bind(blobs);
  let queue: Promise<unknown> = Promise.resolve();
  raw.put = (req) => { const next = queue.then(() => put(req)); queue = next.catch(() => {}); return next; };
  const { port } = await blobs.start();
  const edgeURL = `http://localhost:${port}`;
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL, uncachedEdgeURL: edgeURL, siteID: "local", token: "t" })).toString("base64");

  // The same function with test keys in place of the real hashes.
  let source = await readFile("netlify/functions/orders.mts", "utf8");
  for (const [who, key] of Object.entries(TEST_KEYS)) source = source.replace(new RegExp(`${who}: "[0-9a-f]{64}"`), `${who}: "${createHash("sha256").update(key).digest("hex")}"`);
  await mkdir(".netlify", { recursive: true });
  const file = path.resolve(`.netlify/orders-test-${process.pid}.mts`);
  await writeFile(file, source);
  const { default: handler } = await import(pathToFileURL(file).href);

  const server = createServer(async (req, res) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    if (url.pathname.startsWith("/api/orders")) {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const out: Response = await handler(
        new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body: req.method === "GET" ? undefined : Buffer.concat(chunks) }),
        {},
      );
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    const name = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    const body = await readFile(path.join("public", path.normalize(name))).catch(() => null);
    res.writeHead(body ? 200 : 404, { "Content-Type": TYPES[path.extname(name)] ?? "application/octet-stream" });
    res.end(body);
  });
  await new Promise<void>((r) => server.listen(0, () => r()));
  const address = server.address() as { port: number };
  return {
    url: `http://localhost:${address.port}`,
    stop: async () => { server.closeAllConnections(); server.close(); await blobs.stop(); },
  };
}
