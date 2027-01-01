// Order tracker for yazan and yousef. Plain JS, no build step. Data: /api/orders (netlify/functions/orders.mts).
const NAMES = { yazan: "يزن", yousef: "يوسف" };
const OTHER = { yazan: "yousef", yousef: "yazan" };
// Every status says whose turn it is and the one next step.
const STATUS = {
  new: { label: "طلب جديد", turn: "yazan", hint: "بدو تصميم وكلفة" },
  design: { label: "عم يتجهز التصميم", turn: "yazan", hint: "بدو تصميم وكلفة" },
  review: { label: "ناطر رد الزبون", turn: "yousef", hint: "ابعت التصميم للزبون وخبّرنا شو قال" },
  approved: { label: "الزبون وافق", turn: "yazan", hint: "بدو طباعة" },
  ready: { label: "جاهز للتسليم", turn: "yousef", hint: "سلّمو للزبون" },
  done: { label: "تسلّم" },
  cancelled: { label: "ملغي" },
};
const NEXT = {
  new: [["review", "ابعت التصميم ليوسف"], ["design", "بلشت فيه"]],
  design: [["review", "ابعت التصميم ليوسف"]],
  review: [["approved", "الزبون وافق"], ["design", "بدو تعديل"]],
  approved: [["ready", "خلصت الطباعة"]],
  ready: [["done", "تسلّم"]],
  done: [["design", "رجّع افتحو"]],
  cancelled: [["design", "رجّع افتحو"]],
};
const PART = 3_500_000, MAX = PART * 5;

const $app = document.getElementById("app");
const state = { who: null, orders: [], version: "", tab: "mine", q: "", view: "", order: null };
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("ysa-orders:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem("ysa-orders:" + k) : localStorage.setItem("ysa-orders:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
// This tab's person. A new tab starts as whoever used their link last on this device.
const tabWho = {
  get() { try { const w = sessionStorage.getItem("ysa-orders:who"); if (w) return w; } catch { /* private mode */ } return store.get("who", null); },
  set(w) { try { sessionStorage.setItem("ysa-orders:who", w); } catch { /* private mode */ } },
};
const mine = (k) => `${state.who}:${k}`;
const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");

// Values always go in as text, never as markup.
function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split(".");
  const el = document.createElement(name);
  if (cls.length) el.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}
const num = (n) => h("bdi.n.num", { dir: "ltr" }, "#" + n);
const money = (n) => Number(n).toLocaleString("en-US") + " ليرة جديدة";
// 2.5 hours -> "2 س 30 د"
function printTime(hours) {
  const m = Math.round(hours * 60);
  return [m >= 60 && `${Math.floor(m / 60)} س`, m % 60 && `${m % 60} د`].filter(Boolean).join(" ") || "0 د";
}
const printFacts = (x) => [x.hours != null && `وقت الطباعة: ${printTime(x.hours)}`, x.grams != null && `الوزن: ${Number(x.grams).toLocaleString("en-US")} غرام`].filter(Boolean);
// Arabic digits, 1,700 and 2:30 (hours:minutes) are all fine.
function readNumber(text) {
  const t = text.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".").replace(/[,٬\s]/g, "");
  const clock = t.match(/^(\d+):([0-5]?\d)$/);
  return clock ? +clock[1] + clock[2] / 60 : t ? Number(t) : NaN;
}
const pad = (n) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
function when(t) {
  const d = new Date(t), mins = Math.round((Date.now() - t) / 60000);
  if (mins < 1) return "هلأ";
  if (mins < 60) return `قبل ${mins} د`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return d.toDateString() === new Date().toDateString() ? `اليوم ${time}` : `${d.getDate()}/${d.getMonth() + 1} ${time}`;
}
const due = (d) => { const [, m, day] = d.split("-"); return `${+day}/${+m}`; };
let toastTimer;
function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.textContent = ""), 4500);
}

async function api(path, opts = {}) {
  let res;
  const who = state.who ?? tabWho.get();
  if (who && path !== "login") opts = { ...opts, headers: { ...opts.headers, "X-Order-Who": who } };
  try { res = await fetch("/api/orders/" + path, opts); } catch { throw new Error("النت مقطوع أو ضعيف. ما ضاع شي، جرّب مرة تانية."); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") { state.who = null; login(); throw new Error("افتح رابطك الخاص من جديد."); }
  if (!res.ok) throw Object.assign(new Error("ما زبطت، جرّب مرة تانية."), { code: res.status });
  return data;
}
const post = (path, body) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/* ---------- files ---------- */
// Print time and weight from a sliced Bambu Studio file (.gcode.3mf), summed over its plates.
// A 3mf is a zip: only its index and one small entry are read. Resolves null when the file was never sliced.
async function readSliced(file) {
  const bytes = async (from, to) => new DataView(await file.slice(from, to).arrayBuffer());
  const tailAt = Math.max(0, file.size - 65_557);
  const tail = await bytes(tailAt, file.size);
  let end = tail.byteLength - 22;
  while (end >= 0 && tail.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return null;
  const dirAt = tail.getUint32(end + 16, true);
  const dir = await bytes(dirAt, dirAt + tail.getUint32(end + 12, true));
  for (let p = 0; p + 46 <= dir.byteLength && dir.getUint32(p, true) === 0x02014b50;) {
    const nameLen = dir.getUint16(p + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(dir.buffer, p + 46, nameLen));
    if (name === "Metadata/slice_info.config") {
      const at = dir.getUint32(p + 42, true), size = dir.getUint32(p + 20, true);
      const local = await bytes(at, at + 30);
      const from = at + 30 + local.getUint16(26, true) + local.getUint16(28, true);
      let data = file.slice(from, from + size).stream();
      if (dir.getUint16(p + 10, true) === 8) data = data.pipeThrough(new DecompressionStream("deflate-raw"));
      const xml = new DOMParser().parseFromString(await new Response(data).text(), "text/xml");
      const plates = [...xml.querySelectorAll("plate")];
      const sum = (key) => plates.reduce((n, pl) => n + (parseFloat(pl.querySelector(`:scope > metadata[key="${key}"]`)?.getAttribute("value")) || 0), 0);
      const seconds = sum("prediction"), grams = sum("weight");
      return seconds && grams ? { seconds, grams: Math.round(grams * 100) / 100, plates: plates.length } : null;
    }
    p += 46 + nameLen + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
  }
  return null;
}
async function shrink(file, max, quality) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = h("canvas", { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, "image/jpeg", quality));
  } finally { URL.revokeObjectURL(url); }
}
async function put(id, blob, name, type) {
  const parts = Math.ceil(blob.size / PART);
  for (let i = 0; i < parts; i++) {
    const q = new URLSearchParams({ name, type, parts });
    await api(`file/${id}/${i}?${q}`, { method: "PUT", body: blob.slice(i * PART, (i + 1) * PART) });
  }
  return { id, name, type, size: blob.size, parts };
}
// A picker keeps its own files. Uploads happen on send and are remembered, so a retry never sends one twice.
function picker(onfile) {
  const items = [];
  const chips = h("div.chips");
  const input = h("input", { type: "file", multiple: true, hidden: true, onchange() { add([...input.files]); input.value = ""; } });
  const button = h("button", { type: "button", onclick: () => input.click() }, "صور وملفات");
  function add(list) {
    for (const file of list) {
      onfile?.(file); // before the size limit: a sliced file is often too big to send but can still be read
      if (file.size > MAX && !file.type.startsWith("image/")) { toast(`${file.name} كبير. الحد 17 ميغا، حط رابطو بالملاحظة.`); continue; }
      items.push({ file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null });
    }
    draw();
  }
  function draw() {
    chips.replaceChildren(...items.map((it) => h("div.chip", {}, it.url && h("img", { src: it.url, alt: "" }), h("span", { dir: "auto" }, it.file.name),
      h("button", { type: "button", "aria-label": "شيل " + it.file.name, onclick() { items.splice(items.indexOf(it), 1); draw(); } }, "×"))));
  }
  async function upload(progress) {
    const out = [];
    for (const [i, it] of items.entries()) {
      progress(`عم يرفع ${i + 1} من ${items.length}`);
      if (!it.ref) {
        it.id ??= uid();
        let blob = null;
        if (it.url) blob = await shrink(it.file, 1800, 0.85).catch(() => null);
        if (blob) {
          const ref = await put(it.id, blob, it.file.name.replace(/\.\w+$/, "") + ".jpg", "image/jpeg");
          ref.t = (await put(it.id + "-t", await shrink(it.file, 200, 0.75), "thumb.jpg", "image/jpeg")).id;
          it.ref = ref;
        } else {
          if (it.file.size > MAX) throw new Error(`${it.file.name} كبير كتير.`);
          it.ref = await put(it.id, it.file, it.file.name, it.file.type || "application/octet-stream");
        }
      }
      out.push(it.ref);
    }
    return out;
  }
  const clear = () => { items.length = 0; draw(); };
  return { button, input, chips, add, upload, clear, get count() { return items.length; } };
}
async function busy(btn, work) {
  const label = btn.textContent, all = [...document.querySelectorAll("#order button")];
  all.forEach((b) => (b.disabled = true));
  try { await work((t) => (btn.textContent = t)); }
  catch (e) { toast(e.message); }
  finally { btn.textContent = label; all.forEach((b) => (b.disabled = false)); }
}

/* ---------- WhatsApp ---------- */
const waLink = (text, phone = "") => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
function waPhone(p) {
  const d = p.replace(/\D/g, "").replace(/^00/, "");
  return /^09\d{8}$/.test(d) ? "963" + d.slice(1) : /^9\d{8}$/.test(d) ? "963" + d : d.length >= 10 && d[0] !== "0" ? d : "";
}
function notice(o) {
  const s = STATUS[o.status];
  return [`طلب #${o.num} · ${o.customer}`, o.what.split("\n")[0].slice(0, 120), `${s.label}${s.turn ? `، الدور على ${NAMES[s.turn]}` : ""}`,
    o.price != null && `الكلفة: ${money(o.price)}`, ...printFacts(o), `${location.origin}/orders/#${o.num}`].filter(Boolean).join("\n");
}
const wa = (text, label, phone) => h("a.btn.wa", { href: waLink(text, phone), target: "_blank", rel: "noopener noreferrer" }, label);

/* ---------- list ---------- */
const turnOf = (o) => STATUS[o.status].turn ?? null;
const isNew = (o) => o.lastBy !== state.who && (store.get(mine("seen"), {})[o.id] ?? 0) < o.updated;
function seen(o) { const s = store.get(mine("seen"), {}); s[o.id] = o.updated; store.set(mine("seen"), s); }
const norm = (s) => s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064B-\u0652]/g, "");

function listView() {
  const q = norm(state.q.trim());
  const groups = { mine: [], theirs: [], closed: [] };
  for (const o of state.orders) groups[!turnOf(o) ? "closed" : turnOf(o) === state.who ? "mine" : "theirs"].push(o);
  const open = (a, b) => (a.due || "9") < (b.due || "9") ? -1 : (a.due || "9") > (b.due || "9") ? 1 : a.num - b.num;
  groups.mine.sort(open); groups.theirs.sort(open); groups.closed.sort((a, b) => b.updated - a.updated);
  for (const b of document.querySelectorAll(".tabs button")) {
    b.setAttribute("aria-pressed", String(!q && b.dataset.tab === state.tab));
    b.querySelector("b").textContent = groups[b.dataset.tab].length || "";
  }
  // Searching looks everywhere, including finished orders.
  const rows = q
    ? state.orders.filter((o) => /^#?\d+$/.test(q) && String(o.num) === q.replace("#", "") || norm([o.customer, o.phone, o.what, o.text].join(" ")).includes(q)).sort((a, b) => b.updated - a.updated)
    : groups[state.tab];
  const empty = q ? "ما في طلب بهالاسم أو الرقم." : { mine: "ما في شي ناطرك. كلو تمام.", theirs: `ما في شي عند ${NAMES[OTHER[state.who]]}.`, closed: "لسا ما في طلبات مسكّرة." }[state.tab];
  document.getElementById("rows").replaceChildren(...(rows.length ? rows.map(card) : [h("p.empty", {}, empty)]));
}
function card(o) {
  const t = turnOf(o);
  return h("button.card", { type: "button", "aria-current": state.order?.id === o.id ? "true" : null, onclick: () => go(o.num) },
    o.thumb ? h("img.pic", { src: `/api/orders/file/${o.thumb}`, alt: "", loading: "lazy" }) : h("span.pic", { "aria-hidden": "true" }, [...o.customer][0] ?? ""),
    h("div", {},
      h("div.name", {}, num(o.num), h("span", { dir: "auto" }, o.customer), isNew(o) && h("i.unread", { role: "img", "aria-label": "في جديد" })),
      h("div.what", { dir: "auto" }, o.what),
      h("div.meta", {}, h("span.st" + (!t ? "" : t === state.who ? ".turn" : ".theirs"), {}, STATUS[o.status].label),
        o.price != null && h("span", {}, money(o.price)),
        o.due && h("span" + (t && o.due <= today() ? ".late" : ""), {}, "التسليم " + due(o.due)),
        h("span", {}, when(o.updated)))));
}
function shell() {
  const search = h("input", { type: "search", id: "q", placeholder: "دوّر باسم الزبون أو رقم الطلب", "aria-label": "بحث بالطلبات", value: state.q, oninput() { state.q = search.value; listView(); } });
  const tab = (id, label) => h("button." + id, { type: "button", "data-tab": id, onclick() { state.tab = id; state.q = search.value = ""; listView(); } }, label + " ", h("b"));
  $app.className = "two";
  $app.replaceChildren(
    h("section", { id: "list", "aria-label": "الطلبات" },
      h("div.top", {},
        h("div.row", {}, h("h1", {}, "أهلين " + NAMES[state.who]), h("button.main", { type: "button", onclick: () => go("new") }, "طلب جديد")),
        search, h("div.tabs", {}, tab("mine", "دورك"), tab("theirs", "عند " + NAMES[OTHER[state.who]]), tab("closed", "خلصوا"))),
      h("div.list", { id: "rows" })),
    h("section", { id: "order", "aria-label": "الطلب" }));
  listView();
}

/* ---------- order form (new + edit) ---------- */
function form(o) {
  const key = o ? null : mine("draft:new");
  const d = o ?? store.get(key, {});
  const id = d.id ?? uid();
  const field = (name, label, props = {}, tag = "input") => h("label", {}, label, h(tag, { name, id: "f-" + name, value: d[name] ?? "", dir: "auto", ...props }));
  const files = o ? null : picker();
  const save = h("button.main", { type: "submit" }, o ? "احفظ التعديل" : `ابعت الطلب`);
  const values = () => Object.fromEntries(new FormData(f));
  const f = h("form.stack.pad.sheet", {
    oninput() { if (key) store.set(key, { ...values(), id }); },
    onsubmit(e) {
      e.preventDefault();
      busy(save, async (progress) => {
        const v = values();
        const saved = o
          ? await post("order/" + o.id, { id: uid(), edit: v })
          : await post("order", { ...v, id, files: await files.upload(progress) });
        if (key) store.set(key, null);
        seen(saved);
        merge(saved);
        if (o) { state.order = saved; orderView(); } else { go(saved.num, saved); }
      });
    },
  },
    field("customer", "اسم الزبون", { required: true, maxLength: 80, autocomplete: "off" }),
    field("what", "شو بدو؟ فيك تلصق رسالة الزبون متل ما هي", { required: true, maxLength: 3000, rows: 5 }, "textarea"),
    files && h("div.stack", {}, h("div.row", {}, files.button, files.input, h("span.sys", {}, "صورة، لوغو، أو أي مثال")), files.chips),
    h("div.row", {}, h("div.grow", {}, field("qty", "العدد (إذا بتعرفو)", { maxLength: 40 })), h("div.grow", {}, field("due", "موعد التسليم (إذا في)", { type: "date", dir: "ltr" }))),
    field("phone", "رقم الزبون (إذا بدك)", { type: "tel", dir: "ltr", maxLength: 30, autocomplete: "off" }),
    save);
  const box = document.getElementById("order");
  box.replaceChildren(h("div.head", {}, h("button.ghost" + (o ? "" : ".back"), { type: "button", onclick: () => (o ? orderView() : go("")) }, "رجوع"), h("h1", {}, o ? ["عدّل الطلب ", num(o.num)] : "طلب جديد")), f);
  window.scrollTo(0, 0);
}

/* ---------- one order ---------- */
function fileList(files) {
  const pics = files.filter((f) => f.type.startsWith("image/") && f.t), rest = files.filter((f) => !pics.includes(f));
  return [
    pics.length > 0 && h("div.pics" + (pics.length === 1 ? ".one" : ""), {}, pics.map((f) => h("a", { href: `/api/orders/file/${f.id}`, target: "_blank" }, h("img", { src: `/api/orders/file/${f.id}`, alt: f.name, loading: "lazy" })))),
    ...rest.map((f) => h("a.file", { href: `/api/orders/file/${f.id}`, download: f.name }, h("span", { dir: "auto" }, f.name), h("small", {}, f.size > 1e6 ? (f.size / 1e6).toFixed(1) + " MB" : Math.ceil(f.size / 1e3) + " KB"))),
  ];
}
function eventView(e, first) {
  const line = first ? "فتح الطلب" : e.to ? STATUS[e.to].label : e.edited ? "عدّل تفاصيل الطلب" : "";
  if (!e.text && !e.files?.length && e.price == null && !printFacts(e).length) return h("p.sys", {}, `${NAMES[e.by]}: ${line} · ${when(e.at)}`);
  return h("article.ev" + (e.by === state.who ? ".me" : ""), {},
    h("small", {}, [NAMES[e.by], line, when(e.at)].filter(Boolean).join(" · ")),
    e.text && h("p", { dir: "auto" }, e.text), e.price != null && h("div.cost", {}, "الكلفة: " + money(e.price)), printFacts(e).map((t) => h("div", {}, t)), fileList(e.files ?? []));
}
function info(o) {
  const s = STATUS[o.status], mine = s.turn === state.who;
  return [
    h("div.state", {}, h("strong" + (!s.turn ? "" : mine ? ".turn" : ".theirs"), {}, s.label),
      s.turn && h("p", {}, mine ? `دورك: ${s.hint}` : `الدور على ${NAMES[s.turn]}`)),
    h("div.pad.stack", {},
      h("p.brief", { dir: "auto" }, o.what),
      h("div.facts", {}, o.qty && h("span", {}, "العدد: ", h("b", { dir: "auto" }, o.qty)), o.due && h("span", {}, "التسليم: ", h("b", {}, due(o.due))),
        o.price != null && h("span", {}, "الكلفة: ", h("b", {}, money(o.price))), printFacts(o).map((t) => h("span", {}, t)), o.phone && h("span", {}, "الزبون: ", h("bdi", { dir: "ltr" }, o.phone)))),
  ];
}
function orderView(sent) {
  const o = state.order, box = document.getElementById("order");
  const draft = mine("draft:" + o.id);
  const files = picker((file) => calc?.read(file));
  const text = h("textarea", { id: "say", rows: 2, dir: "auto", placeholder: `ملاحظة على طلب ${o.customer}`, "aria-label": "ملاحظة", maxLength: 3000, value: store.get(draft, ""), oninput: () => store.set(draft, text.value || null) });
  const price = state.who === "yazan" ? h("input", { id: "price", inputMode: "decimal", dir: "ltr", autocomplete: "off" }) : null;
  const calc = price && calculator(price);
  const typed = () => Object.entries({ price, hours: calc?.hours, grams: calc?.grams }).filter(([, el]) => el?.value.trim());

  const send = (btn, to) => busy(btn, async (progress) => {
    const body = { id: uid(), from: state.order.status, to, text: text.value };
    for (const [k, el] of typed()) {
      body[k] = readNumber(el.value);
      if (!(body[k] >= 0)) { el.focus(); throw new Error({ price: "الكلفة لازم تكون رقم.", hours: "الساعات لازم تكون رقم، متل 2.5 أو 2:30.", grams: "الغرامات لازم تكون رقم." }[k]); }
    }
    if (!to && !text.value.trim() && !files.count && !typed().length) { text.focus(); throw new Error("اكتب شي أو حط صورة أول."); }
    if (to === "design" && state.order.status === "review" && !text.value.trim()) { text.focus(); throw new Error("اكتب شو بدو يعدّل الزبون."); }
    if (to === "review" && body.price == null && state.order.price == null) { price?.focus(); throw new Error("حط الكلفة قبل ما تبعتو."); }
    body.files = await files.upload(progress);
    progress("عم يبعت...");
    let saved;
    try { saved = await post("order/" + o.id, body); }
    catch (e) {
      if (e.code !== 409) throw e;
      await refresh(true);
      throw new Error("حالة الطلب تغيّرت قبل شوي. شوف الجديد وجرّب مرة تانية.");
    }
    store.set(draft, null);
    state.order = saved; seen(saved); merge(saved); orderView(true);
  });
  const step = ([to, label], i) => h(i ? "button" : "button.hot", { type: "button", onclick: (e) => send(e.currentTarget, to) }, label);
  const turn = STATUS[o.status].turn, steps = !turn || turn === state.who ? NEXT[o.status] : [];
  const other = NAMES[OTHER[state.who]];

  const all = h("select", { "aria-label": "غيّر حالة الطلب", onchange() { const to = all.value; all.value = ""; if (to) send(more, to); } },
    h("option", { value: "" }, "غيّر الحالة..."), Object.entries(STATUS).filter(([k]) => k !== o.status).map(([k, s]) => h("option", { value: k }, k === "cancelled" ? "الغي الطلب" : s.label)));
  const more = h("button", { type: "button", onclick: (e) => send(e.currentTarget) }, "ابعت ملاحظة بس");

  box.replaceChildren(
    h("div.head", {}, h("button.ghost.back", { type: "button", onclick: () => go("") }, "رجوع"), h("h1", {}, num(o.num), " ", h("span", { dir: "auto" }, o.customer)), h("button.ghost", { type: "button", onclick: () => form(state.order) }, "عدّل")),
    sent ? h("div.tell", {}, h("p", {}, `انحفظ. خبّر ${other} بكبسة:`), wa(notice(o), `خبّر ${other} على واتساب`)) : "",
    h("div", { id: "info" }, info(o)),
    h("div.feed", { id: "feed" }, o.events.map((e, i) => eventView(e, !i))),
    h("div.say", {},
      o.status === "review" && state.who === "yousef" && wa(`مرحبا ${o.customer}، تصميمك صار جاهز. شوفو وخبرنا إذا مناسب أو بدك تعدّل شي.`, "احكي مع الزبون على واتساب", waPhone(o.phone)),
      text, files.chips,
      h("div.row", {}, files.button, files.input),
      calc ? calc.box : "",
      h("div.row", {}, steps.map(step)),
      h("div.row", {}, more, h("div.grow", {}, all))));
  text.addEventListener("paste", (e) => { const f = [...(e.clipboardData?.files ?? [])]; if (f.length) { e.preventDefault(); files.add(f); } });
  listView();
  (matchMedia("(min-width:960px)").matches ? box : window).scrollTo(0, 0);
}
// Hours and grams go to yousef with the cost. The rates stay on yazan's device: this file and the repo are public.
function calculator(price) {
  const rates = store.get("rates", {});
  const input = (name, value = "", placeholder = "") => h("input", { id: "c-" + name, dir: "ltr", inputMode: name === "hours" ? "text" : "decimal", autocomplete: "off", value, placeholder });
  const hours = input("hours", "", "2.5 أو 2:30"), grams = input("grams"), rh = input("rh", rates.h || ""), rg = input("rg", rates.g || "");
  const mine = h("div.calc", { hidden: true }, h("label", {}, "سعر الساعة", rh), h("label", {}, "سعر الغرام", rg), h("p.sys", {}, "بينحفظو على جهازك بس، ويوسف ما بيشوفهن."));
  let typedPrice = false; // a cost typed by hand is never replaced
  price.addEventListener("input", () => (typedPrice = !!price.value.trim()));
  const v = (el) => readNumber(el.value) || 0;
  function update() {
    store.set("rates", { h: v(rh), g: v(rg) });
    const total = Math.round(v(hours) * v(rh) + v(grams) * v(rg));
    if (!typedPrice) price.value = total || "";
  }
  let typedFacts = false; // hours and grams typed by hand are only replaced when asked to
  const note = h("p.sys", { role: "status" });
  for (const el of [hours, grams, rh, rg]) el.addEventListener("input", update);
  for (const el of [hours, grams]) el.addEventListener("input", () => (typedFacts = true));
  async function read(file, asked) {
    if (!/\.3mf$/i.test(file.name)) return asked && (note.textContent = "اختار ملف 3mf.");
    if (typedFacts && !asked) return;
    const got = await readSliced(file).catch(() => null);
    if (!got) return (note.textContent = `${file.name} مو مقطّع، فما فيه وقت ولا وزن. اكتبهن، أو اختار الملف المقطّع.`);
    const m = Math.round(got.seconds / 60);
    hours.value = `${Math.floor(m / 60)}:${pad(m % 60)}`;
    grams.value = got.grams;
    typedFacts = false;
    note.textContent = `انقرو من ${file.name}${got.plates > 1 ? ` (مجموع ${got.plates} بليتات)` : ""}.`;
    update();
  }
  const sliced = h("input", { type: "file", hidden: true, id: "sliced", onchange() { if (sliced.files[0]) read(sliced.files[0], true); sliced.value = ""; } });
  const box = h("div.stack", {},
    h("div.calc", {}, h("label", {}, "ساعات الطباعة", hours), h("label", {}, "الغرامات", grams),
      h("button.wide", { type: "button", onclick: () => sliced.click() }, "عبّيهن من الملف المقطّع"), sliced, note, h("label.wide", {}, "الكلفة بالليرة الجديدة", price),
      h("button.ghost.wide", { type: "button", onclick() { mine.hidden = !mine.hidden; } }, "أسعاري للحساب التلقائي")), mine);
  return { box, hours, grams, read };
}

/* ---------- sync + routing ---------- */
function merge(o) {
  const { events, ...rest } = o;
  const image = events.flatMap((e) => e.files ?? []).filter((f) => f.t).at(-1);
  const row = { ...rest, thumb: image?.t ?? null, lastBy: events.at(-1).by, text: events.map((e) => e.text ?? "").join(" ") };
  state.orders = [...state.orders.filter((x) => x.id !== o.id), row];
  state.version = "";
  listView();
}
async function refresh(force) {
  const data = await api("list?v=" + (force ? "" : state.version));
  if (data.same) return;
  const changed = state.who !== data.who;
  state.who = data.who; tabWho.set(data.who); state.orders = data.orders; state.version = data.version;
  if (changed || !document.getElementById("rows")) shell(); else listView();
  // Update the open order in place: what is being typed stays as it is.
  const row = state.order && state.orders.find((x) => x.id === state.order.id);
  if (row && row.updated > state.order.updated && state.view === String(row.num)) {
    const o = await api("order/" + row.id);
    const moved = o.status !== state.order.status;
    state.order = o; seen(o);
    if (!document.getElementById("info")) return;
    document.getElementById("info").replaceChildren(...info(o));
    document.getElementById("feed").replaceChildren(...o.events.map((e, i) => eventView(e, !i)));
    if (moved && !document.getElementById("say").value && !document.querySelector(".say .chip")) orderView();
    toast(`في جديد من ${NAMES[o.events.at(-1).by]}`);
    listView();
  }
}
const go = (to, ready) => { state.ready = ready; if (location.hash.slice(1) === String(to)) route(); else location.hash = to; };
async function route() {
  const view = decodeURIComponent(location.hash.slice(1));
  if (view.startsWith("k=")) return start();
  if (!state.who) return;
  state.view = view;
  document.body.dataset.view = view ? "order" : "list";
  const box = document.getElementById("order");
  if (view === "new") { state.order = null; form(); return listView(); }
  const row = state.orders.find((o) => String(o.num) === view);
  if (!row) {
    state.order = null;
    box.replaceChildren(h("p.empty", {}, view ? "ما لقيت هالطلب." : "اختار طلب من القائمة."), view && h("p.empty", {}, h("button", { type: "button", onclick: () => go("") }, "كل الطلبات")));
    return listView();
  }
  const ready = state.ready; state.ready = null;
  if (ready) { state.order = ready; return orderView(true); }
  box.replaceChildren(h("p.wait", {}, "لحظة..."));
  try {
    const o = await api("order/" + row.id);
    if (state.view !== view) return;
    state.order = o; seen(o); orderView();
  } catch (e) { box.replaceChildren(h("p.empty", {}, e.message), h("p.empty", {}, h("button", { type: "button", onclick: route }, "جرّب مرة تانية"))); }
}
function login(message) {
  const input = h("input", { id: "key", type: "text", dir: "ltr", autocomplete: "off", "aria-label": "رابطك الخاص", placeholder: "الصق رابطك هون" });
  $app.className = "";
  $app.replaceChildren(h("form.login", { onsubmit(e) { e.preventDefault(); enter(input.value.trim().split("k=").pop()); } },
    h("h1", {}, "طلبات YSA"), h("p", {}, message ?? "افتح الصفحة من رابطك الخاص، أو الصقو هون. بتعملها مرة وحدة على هالجهاز."), input, h("button.main", {}, "ادخل")));
}
async function enter(key) {
  let who;
  try { ({ who } = await post("login", { key })); } catch (e) { return login(e.code === 401 ? "هالرابط مو مزبوط. اطلبو من يزن." : e.message); }
  store.set("who", who);
  tabWho.set(who);
  Object.assign(state, { who: null, order: null, q: "", tab: "mine", version: "" });
  await start();
}
async function start() {
  const hash = location.hash;
  if (hash.startsWith("#k=")) {
    history.replaceState(null, "", location.pathname); // keep the key out of history and screenshots
    return enter(hash.slice(3));
  }
  try { await refresh(true); await route(); }
  catch (e) { if (state.who || !document.querySelector(".login")) $app.replaceChildren(h("p.empty", {}, e.message), h("p.empty", {}, h("button", { type: "button", onclick: start }, "جرّب مرة تانية"))); }
}
addEventListener("hashchange", route);
document.addEventListener("visibilitychange", () => { if (!document.hidden && state.who) refresh().catch(() => {}); });
setInterval(() => { if (!document.hidden && state.who) refresh().catch(() => {}); }, 30_000);
start();
