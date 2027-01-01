// Private order tracker used by yazan and yousef at /orders (not linked from the shop).
// Each person has one secret link. Only the SHA-256 of its 128-bit random key is kept here,
// so this public file gives nothing away. To replace a link, replace its hash.
import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

type Who = "yazan" | "yousef";
type FileRef = { id: string; name: string; type: string; size: number; parts: number; t?: string };
type Event = { id: string; by: Who; at: number; text?: string; files?: FileRef[]; price?: number; hours?: number; grams?: number; to?: string; edited?: boolean };
type Fields = { customer: string; phone: string; what: string; qty: string; due: string };
type Order = Fields & { id: string; num: number; status: string; price: number | null; hours?: number; grams?: number; by: Who; at: number; updated: number; events: Event[] };

const KEYS: Record<Who, string> = {
  yazan: "ad21984b470b7332a8d93831a11f47081294b21e26add05f85abe5a075b80339",
  yousef: "a306718a032d666bedb231e83f26e04cb2e5135d303f2ecbbdf5598cd9a198a7",
};
const STATUSES = ["new", "design", "review", "approved", "ready", "done", "cancelled"];
const COOKIE = "ysa_orders";
const PART_MAX = 4_000_000;
const PARTS_MAX = 5;
const ID = /^[a-z0-9-]{8,64}$/;
const IMAGES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
const fail = (status: number, error: string) => json({ error }, status);

function whoIs(key: string): Who | null {
  const hash = createHash("sha256").update(key).digest();
  for (const who of Object.keys(KEYS) as Who[]) {
    const want = Buffer.from(KEYS[who], "hex");
    if (want.length === hash.length && timingSafeEqual(want, hash)) return who;
  }
  return null;
}
// Each person has their own cookie, and each tab says who it is acting for. So one browser can
// hold both people without a tab ever turning into the other person.
function signedIn(req: Request): Who | null {
  const jar = (req.headers.get("cookie") ?? "").split(/;\s*/);
  const valid = (Object.keys(KEYS) as Who[]).filter((who) =>
    jar.some((c) => c.startsWith(`${COOKIE}_${who}=`) && whoIs(c.slice(COOKIE.length + who.length + 2)) === who));
  const wanted = req.headers.get("x-order-who");
  return wanted ? (valid.find((who) => who === wanted) ?? null) : (valid[0] ?? null);
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fields = (b: Record<string, unknown>): Fields => ({
  customer: str(b.customer, 80),
  phone: str(b.phone, 30),
  what: str(b.what, 3000),
  qty: str(b.qty, 40),
  due: /^\d{4}-\d\d-\d\d$/.test(str(b.due, 10)) ? str(b.due, 10) : "",
});
function files(v: unknown): FileRef[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 20).filter((f) => f && ID.test(f.id)).map((f) => ({
    id: f.id,
    name: str(f.name, 120) || "file",
    type: str(f.type, 80),
    size: Number(f.size) || 0,
    parts: Math.min(PARTS_MAX, Math.max(1, Number(f.parts) || 1)),
    ...(ID.test(f.t ?? "") ? { t: f.t } : {}),
  }));
}

// Warm instances only re-read the orders whose etag changed.
const cache = new Map<string, { etag: string; order: Order }>();

function summary(o: Order) {
  const { events, ...rest } = o;
  const image = events.flatMap((e) => e.files ?? []).filter((f) => f.t).at(-1);
  const last = events.at(-1);
  return {
    ...rest,
    thumb: image?.t ?? null,
    lastBy: last?.by ?? o.by,
    text: events.map((e) => e.text ?? "").join(" ").slice(-600),
  };
}

export default async (req: Request, context: { deploy?: { context?: string } }) => {
  const url = new URL(req.url);
  const [head, id, extra] = url.pathname.replace(/^\/api\/orders\/?/, "").split("/");
  const write = req.method !== "GET";
  // Cookies are SameSite=Strict; this also refuses writes sent from any other site.
  const origin = req.headers.get("origin");
  if (write && origin && new URL(origin).host !== url.host) return fail(403, "origin");

  if (head === "login" && req.method === "POST") {
    const key = str((await req.json().catch(() => ({})))?.key, 100);
    const who = whoIs(key);
    if (!who) return fail(401, "key");
    return json({ who }, 200, {
      "Set-Cookie": `${COOKIE}_${who}=${key}; Path=/api/orders; Max-Age=34000000; HttpOnly; Secure; SameSite=Strict`,
    });
  }

  const who = signedIn(req);
  if (!who) return fail(401, "login");

  // Deploy previews get their own store, so trying things there never touches real orders.
  const suffix = context.deploy?.context === "production" ? "" : "-test";
  const orders = getStore({ name: `orders${suffix}`, consistency: "strong" });
  const uploads = getStore({ name: `order-files${suffix}`, consistency: "strong" });

  if (head === "list" && !write) {
    const { blobs } = await orders.list({ prefix: "o/" });
    const version = createHash("sha256").update(who + blobs.map((b) => b.key + b.etag).sort().join()).digest("hex").slice(0, 20);
    if (url.searchParams.get("v") === version) return json({ same: true });
    const all = await Promise.all(
      blobs.map(async ({ key, etag }) => {
        const k = suffix + key;
        const hit = cache.get(k);
        if (hit?.etag === etag) return hit.order;
        const order = (await orders.get(key, { type: "json" })) as Order | null;
        if (order) cache.set(k, { etag, order });
        return order;
      }),
    );
    return json({ who, version, orders: all.filter((o) => o !== null).map(summary) });
  }

  if (head === "file" && ID.test(id ?? "")) {
    if (req.method === "PUT") {
      const part = Number(extra);
      if (!Number.isInteger(part) || part < 0 || part >= PARTS_MAX) return fail(400, "part");
      const body = await req.arrayBuffer();
      if (!body.byteLength || body.byteLength > PART_MAX) return fail(413, "size");
      const metadata = {
        name: encodeURIComponent(str(url.searchParams.get("name"), 120)).slice(0, 1000),
        type: str(url.searchParams.get("type"), 80),
        parts: Number(url.searchParams.get("parts")) || 1,
      };
      // onlyIfNew: a retried upload is harmless and nobody can replace a file already sent.
      await uploads.set(`${id}/${part}`, body, { metadata, onlyIfNew: true });
      return json({ ok: true });
    }
    const first = await uploads.getWithMetadata(`${id}/0`, { type: "arrayBuffer" });
    if (!first) return fail(404, "file");
    const meta = first.metadata as { name?: string; type?: string; parts?: number };
    const parts = Math.min(PARTS_MAX, meta.parts ?? 1);
    const inline = IMAGES.includes(meta.type ?? "");
    const body = new ReadableStream({
      async start(out) {
        out.enqueue(new Uint8Array(first.data));
        for (let i = 1; i < parts; i++) {
          const next = await uploads.get(`${id}/${i}`, { type: "arrayBuffer" });
          if (!next) return out.error(new Error("missing part"));
          out.enqueue(new Uint8Array(next));
        }
        out.close();
      },
    });
    return new Response(body, {
      headers: {
        "Content-Type": inline ? meta.type! : "application/octet-stream",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${(meta.name || "file").replace(/['()*]/g, "")}`,
        "Cache-Control": "private, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (head !== "order") return fail(404, "route");

  if (!write) {
    const order = ID.test(id ?? "") ? await orders.get(`o/${id}`, { type: "json" }) : null;
    return order ? json(order) : fail(404, "order");
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (req.method !== "POST" || !body) return fail(400, "body");
  const now = Date.now();

  if (!id) {
    const newId = str(body.id, 64);
    const f = fields(body);
    if (!ID.test(newId) || !f.customer || !f.what) return fail(400, "fields");
    const existing = await orders.get(`o/${newId}`, { type: "json" });
    if (existing) return json(existing); // the same form sent twice on a bad connection
    // The number is claimed with a create-once key, so two new orders can never share one.
    const { blobs } = await orders.list({ prefix: "n/" });
    let num = blobs.reduce((max, b) => Math.max(max, Number(b.key.slice(2)) || 0), 0) + 1;
    while (!(await orders.set(`n/${num}`, newId, { onlyIfNew: true })).modified) num++;
    const order: Order = {
      ...f, id: newId, num, status: "new", price: null, by: who, at: now, updated: now,
      events: [{ id: newId, by: who, at: now, files: files(body.files), to: "new" }],
    };
    const { modified } = await orders.setJSON(`o/${newId}`, order, { onlyIfNew: true });
    return json(modified ? order : await orders.get(`o/${newId}`, { type: "json" }));
  }

  if (!ID.test(id)) return fail(400, "id");
  const event: Event = { id: str(body.id, 64), by: who, at: now };
  if (!ID.test(event.id)) return fail(400, "id");
  const text = str(body.text, 3000);
  const sent = files(body.files);
  if (text) event.text = text;
  if (sent.length) event.files = sent;
  for (const k of ["price", "hours", "grams"] as const) {
    const v = body[k];
    if (typeof v === "number" && v >= 0 && v < 1e10) event[k] = v;
  }
  if (STATUSES.includes(body.to as string)) event.to = body.to as string;
  const edit = body.edit ? fields(body.edit as Record<string, unknown>) : null;
  if (edit && (!edit.customer || !edit.what)) return fail(400, "fields");
  if (edit) event.edited = true;
  if (!text && !sent.length && [event.price, event.hours, event.grams].every((v) => v === undefined) && !event.to && !edit) return fail(400, "empty");

  // Both people can write to one order at once: re-apply on top of the newest copy.
  for (let i = 0; i < 6; i++) {
    const entry = await orders.getWithMetadata(`o/${id}`, { type: "json" });
    if (!entry) return fail(404, "order");
    const order = entry.data as Order;
    if (order.events.some((e) => e.id === event.id)) return json(order);
    if (event.to && body.from !== order.status) return fail(409, "moved");
    Object.assign(order, edit ?? {});
    order.events.push(event);
    order.updated = now;
    if (event.to) order.status = event.to;
    for (const k of ["price", "hours", "grams"] as const) if (event[k] !== undefined) order[k] = event[k];
    const { modified } = await orders.setJSON(`o/${id}`, order, { onlyIfMatch: entry.etag });
    if (modified) return json(order);
  }
  return fail(503, "busy");
};

export const config = { path: ["/api/orders", "/api/orders/*"] };
