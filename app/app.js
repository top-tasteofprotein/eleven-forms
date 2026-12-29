// The Eleven Daily App (EBI-6; the founder, 20 Dec 2026: "we will use this single pinned app only"). One page for EB Team
// and the two kitchens. What it shows comes ready from the bot (bot/app.py, through the forms inbox); every tap goes back
// the same way and takes up to about a minute: the page says "Saving" until the bot has answered, never "done" before.
// In test (D.test) only founders get in and nothing they tap is real: the page then plays the result itself.
// Old phones: no "??", "?." or CSS "inset" here.
(function () {
"use strict";
const tg = window.Telegram && window.Telegram.WebApp, INBOX = ((window.ELEVEN && window.ELEVEN.INBOX) || "").replace(/\/$/, "");
const root = document.getElementById("root"), KN = { HSR: "HSR", BEL: "Bellandur" }, KS = ["HSR", "BEL"];
let BASE = null, D = null, IT = {}, FOUNDER = false, ME = "", LANG = "en", timer = 0, toastT = 0;
const S = { wk: null, tp: "day", wd: null, rk: "ALL", more: "", role: "", page: "home", k: "HSR", tab: "in", q: "", sheet: null, open: null, skip: false, pack: false, toast: "", hist: [], err: "", sure: "", tried: false, sid: "" };
// The taps on their way: [{id, a, ref, at, apply, ok}]. What the page shows is always the bot's last word (BASE) with these
// played on top, in order: a tap that fails is taken out and only its own change goes. `ref`: what it belongs to (a kitchen, a
// list, a delivery, a card). In test the bot changes nothing, so a tap that went through stays on top (ok).
const W = [];
const F = { cnt: {}, ub: {}, fix: {}, fxd: {}, fxr: {}, send: {}, got: {}, gsig: {}, keep: {}, dif: {}, cost: {}, cc: {} };       // what is being filled, kept on the phone at every touch, until the bot has it
const DRAFT = "eleven-app-draft", ONWAY = "eleven-app-wait", KEEP_MS = 20 * 36e5;

const ICON = { home: "M3 11l9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5", back: "M15 5l-7 7 7 7", stock: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8",
  send: "M2 6h12v10H2zM14 9h4l4 4v3h-8M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", power: "M12 3v8M6.5 6.5a8 8 0 1 0 11 0",
  count: "M9 6h11M9 12h11M9 18h11M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2", bun: "M3 12c0-4.5 4-7 9-7s9 2.5 9 7c0 1-.6 1.6-1.5 1.6h-15C3.6 13.6 3 13 3 12zM4 14c.3 3 3 5 8 5s7.700-2 8-5M8 9.500h.1M12 8h.1M15.500 10h.1",
  tub: "M5 8h14l-1.500 12h-11zM4 5h16v3H4zM9 12h6", cake: "M4 20h16M5 20v-8h14v8M5 15c2 1.600 3.500-.6 5 .4s3 1 4.500 0S17.500 16 19 15M12 12V7M12 4v.5", bark: "M5 4h14v16H5zM5 9.300h14M5 14.600h14M12 4v16",
  box: "M5 8h14l-1 13H6zM9 11V6a3 3 0 0 1 6 0v5", chart: "M4 20h16M7 20v-7M12 20V5M17 20v-10", chat: "M4 5h16v11H11l-5 4v-4H4zM8 9.500h8M8 12.500h5", bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5", star: "M12 3.600l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z", share: "M12 15V3M7.500 7.500L12 3l4.500 4.500M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7" };
const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const GR = [["berliner", "Berliner and donut"], ["slice", "Slices"], ["bento", "Bento cakes"], ["600g", "600 g cakes"], ["other", "Brownies and barks"], ["filling", "Fillings, in tubs"], ["packaging", "Packaging"]];
const FOOD = GR.slice(0, 6), GI = { berliner: "bun", filling: "tub", slice: "cake", bento: "cake", "600g": "cake", other: "bark", packaging: "box" };
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], WH = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"], MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (en, hi) => LANG === "hi" ? hi : en, eb = () => S.role === "ELEVEN", copy = (o) => JSON.parse(JSON.stringify(o));
const round = (x) => Math.round(x * 100) / 100, sum = (a) => round(a.reduce((x, y) => x + y, 0)), nm = (id) => { const x = IT[String(id).split("~")[0]]; return esc(x ? x.n : id); };
const dt = (s) => new Date(s + "T12:00:00Z"), add = (s, n) => new Date(+dt(s) + n * 864e5).toISOString().slice(0, 10), gap = (a, b) => Math.round((dt(a) - dt(b)) / 864e5);
const dn = (s) => { const d = dt(s), g = gap(s, D.today); return g > 60 || g < -60 ? `${d.getUTCDate()} ${MO[d.getUTCMonth()]} ${d.getUTCFullYear()}` : g > 6 || g < -6 ? `${d.getUTCDate()} ${MO[d.getUTCMonth()]}` : `${(LANG === "hi" ? WH : WD)[d.getUTCDay()]} ${d.getUTCDate()}`; };
const full = (s) => { const d = dt(s); return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}`; };
const UN = { piece: ["piece", "pieces"], tub: ["tub", "tubs"], packet: ["packet", "packets"], roll: ["roll", "rolls"] }, unit = (id, q) => (UN[IT[id].u] || UN.piece)[q === 1 ? 0 : 1];
const rs = (x) => "₹" + Number(x || 0).toLocaleString("en-IN"), sees = () => !!(D.report && D.report.weeks.length && (D.report.eb || FOUNDER)), wkNow = () => S.wk == null ? D.report.show || 0 : S.wk, wkName = (w) => w.now ? "This week" : "Last week";      // the week report, Friday to Thursday; `show`: the one that opens first
const ids = (g) => D.items.filter((x) => x[2] === g).map((x) => x[0]), foods = () => [].concat(...FOOD.map(([g]) => ids(g))), half = (id) => IT[String(id).split("~")[0]].u === "tub";

// ---- what a kitchen has
const row = (k, id) => D.stock[k].rows[id] || { n: 0, b: [] }, n = (k, id) => row(k, id).n;
const have = (k) => foods().filter((id) => n(k, id) > 0), done = (k) => foods().filter((id) => !n(k, id));
const expiring = (k) => have(k).filter((id) => row(k, id).b.some((b) => b[0] && b[0] <= D.today)), guess = (k) => expiring(k).some((id) => row(k, id).b.some((b) => b[0] && !b[2] && b[0] <= D.today));
const off = (k, id) => D.off[k][id] || null, isOff = (k, id) => !!off(k, id) && ["off", "wait", "was"].indexOf(off(k, id).s) >= 0;
const offCount = (k) => Object.keys(D.off[k]).filter((id) => IT[id] && isOff(k, id)).length;
const own = (k) => (D.came && D.came[k]) || null, isOwn = (s) => !!s && String(s.id).indexOf("came:") === 0;   // EB never tapped Sent: the kitchen writes what came
const cur = () => { const o = own(S.k); return o && o.id === S.sid ? o : D.sends.filter((s) => s.id === S.sid && s.k === S.k && s.status === "sent")[0]; }, openSends = (k) => D.sends.filter((s) => s.k === k && s.status === "sent"), sentTo = (k) => D.sends.filter((s) => D.list && s.day === D.list.day && s.k === k), isToday = () => !!D.list && D.list.day === D.today && !!(D.sends_on || D.test),
  asks = (k) => !!D.list && D.list.lines[k].some((x) => x[1] > 0 || x[2] > 0), toSend = () => isToday() ? KS.filter((k) => asks(k) && !sentTo(k).length) : [], todaySends = () => D.sends.filter((s) => s.day === D.today);
// deliveries where a kitchen got something else than EB marked: EB says here what it really sent (24 Dec 2026), never asked in the group
const other = (s) => Object.keys(s.got).filter((id) => !IT[id] || IT[id].g !== "packaging").length, diffs = () => D.diff || [], dcur = () => diffs().filter((x) => x.id === S.sid)[0] || diffs()[0], dif = (d) => F.dif[d.id] || (F.dif[d.id] = {}), many = (q, id) => half(id) ? `${q} ${unit(id, q)}` : q;
// the live boxes that cannot be made with these items out: they go off too (D.follow), or stay open until the team closes them
const boxes = (k, more) => { const gone = {}; Object.keys(D.off[k]).filter((id) => isOff(k, id)).concat(more || []).forEach((id) => { gone[id] = 1; }); const hit = (l) => l.some((i) => gone[i]);
  return D.boxes[k].filter(([, fixed, opts, min]) => hit(fixed) || (min > 0 && opts.filter((o) => !hit(o)).length < min)).map((b) => b[0]); };

// ---- what is being filled, kept on the phone
function keep() { try { localStorage.setItem(DRAFT, JSON.stringify({ at: Date.now(), day: D.today, test: !!D.test, f: F })); } catch (e) { /* private mode */ } }
function bring() { try { const d = JSON.parse(localStorage.getItem(DRAFT) || "null"); if (d && Date.now() - d.at < KEEP_MS && !!d.test === !!D.test) { if (d.day !== D.today) { d.f.cnt = {}; d.f.ub = {}; d.f.fix = {}; d.f.fxd = {}; d.f.fxr = {}; } Object.keys(F).forEach((k) => { F[k] = d.f[k] || {}; }); } } catch (e) { /* a broken draft is left */ } }
const cnt = (k) => F.cnt[k] || (F.cnt[k] = {}), ubs = (k) => F.ub[k] || (F.ub[k] = {});
// one item set right, or the packaging alone, without the whole count (the founder, 29 Dec 2026): only what was changed goes to the bot
const fx = (k) => F.fix[k] || (F.fix[k] = {}), fxd = (k) => F.fxd[k] || (F.fxd[k] = {}), fxs = (k) => Object.keys(fx(k)).filter((id) => IT[id] && fx(k)[id] !== n(k, id));
const noDay = (k, id, v) => v > 0 && IT[id].l && IT[id].g !== "packaging" ? round(v - Math.min(v, sum(row(k, id).b.filter((b) => b[2]).map((b) => b[1])))) : 0;
// the date of every piece of one item, read off its boxes (the founder, 29 Dec 2026): [[day, "past" or "" = not picked, how many]]. Kept in fxr once touched
const cake = (id) => IT[id].l && IT[id].g !== "packaging", fxr = (k) => F.fxr[k] || (F.fxr[k] = {}), dts = (k) => Object.keys(fxr(k)).filter((id) => IT[id]), chg = (k) => fxs(k).filter((id) => !fxr(k)[id]).concat(dts(k));
const good_ = (r) => sum(r.filter((x) => x[0] !== "past").map((x) => x[1])), past_ = (r) => sum(r.filter((x) => x[0] === "past").map((x) => x[1]));
function pcs(k, id) {
  if (fxr(k)[id]) return fxr(k)[id]; let left = fx(k)[id] == null ? n(k, id) : fx(k)[id]; const out = [];
  row(k, id).b.filter((b) => b[2]).sort((x, y) => x[0] < y[0] ? 1 : -1).forEach((x) => { const q = Math.min(left, x[1]); if (q > 0) { out.unshift([x[0] < D.today ? "past" : x[0], q]); left = round(left - q); } });
  if (left > 0 || !out.length) out.unshift(["", left || 1]); return out;
}
const touch_ = (id) => { const k = S.k; if (!fxr(k)[id]) { fxr(k)[id] = copy(pcs(k, id)); delete fx(k)[id]; delete fxd(k)[id]; } S.err = ""; S.sure = ""; return fxr(k)[id]; };
const log_ = (k) => (D.fixes && D.fixes[k]) || [], when_ = (x) => (x[0] === D.today ? t("today", "आज") : dn(x[0])) + " " + esc(x[1]), last_ = (k, id) => log_(k).filter((x) => x[3] === id)[0];
function lines(k) {                                               // EB's numbers: what they changed, else what they said, else what we asked
  const L = D.list, key = L.id + "|" + k; if (!F.send[key]) F.send[key] = {}; const ch = F.send[key];
  return L.lines[k].map(([id, asked, said, why]) => { const c = ch[id] || {}; return { id, asked, said, why, q: c.q == null ? said : c.q, ub: c.ub || (IT[id] && IT[id].l && IT[id].g !== "packaging" ? add(L.day, Math.max(IT[id].l, 1) - 1) : null) }; }).filter((x) => IT[x.id]);
}
const pieces = (ls) => { const a = ls.filter((x) => x.q > 0 && IT[x.id] && IT[x.id].g !== "packaging"), p = sum(a.filter((x) => IT[x.id].u === "piece").map((x) => x.q)), tub = sum(a.filter((x) => IT[x.id].u === "tub").map((x) => x.q));
  return `${a.length} ${a.length === 1 ? "item" : t("items", "item")}, ${p} ${p === 1 ? t("piece", "पीस") : t("pieces", "पीस")}${tub ? ` + ${tub} ${tub === 1 ? "tub" : "tubs"}` : ""}`; };
const sentLines = (s) => s.lines.map(([id, q, ub]) => ({ id, q, ub }));
// a delivery EB did not mark is filled again when its lines changed (the kitchen typed its list, EB changed the day's list); one EB marked,
// when the kitchen typed its list in the group: what is on it, good and damaged, and none of what is not on it
const got = (s) => {
  const ty = !isOwn(s) && s.typed, sig = isOwn(s) ? JSON.stringify([!!s.typed, s.lines]) : ty ? JSON.stringify(ty.l) : "";
  if (!F.got[s.id] || (sig && F.gsig[s.id] !== sig)) {
    const g = F.got[s.id] = {}; if (sig) F.gsig[s.id] = sig;
    s.lines.forEach(([id, q]) => { g[id] = !ty ? [q, 0] : (ty.l[id] || [0, 0]).slice(); });
    if (ty) Object.keys(ty.l).forEach((id) => { if (!g[id] && ty.l[id][0] > 0) g[id] = [ty.l[id][0], 0]; });
  }
  return F.got[s.id];
};

// ---- a tap on its way to the bot
const newId = () => { const r = new Uint32Array(3); (window.crypto || window.msCrypto).getRandomValues(r); return Date.now().toString(36) + "-" + Array.prototype.map.call(r, (x) => x.toString(36)).join(""); };
function post(path, body) { return fetch(INBOX + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json().catch(() => ({ ok: false }))); }
const waiting = () => W.filter((w) => !w.ok).length, busy = (a, ref) => W.some((w) => !w.ok && w.a === a && w.ref === ref);
function rebuild() { D = copy(BASE); index(); W.forEach((w) => { try { if (w.apply) w.apply(w); } catch (e) { /* the bot's numbers changed under it */ } }); }
function onway() { try { localStorage.setItem(ONWAY, JSON.stringify(W.filter((w) => !w.ok).map((w) => ({ id: w.id, a: w.a, ref: w.ref, at: w.at })))); } catch (e) { /* private mode */ } }
function wipe(w) {                                                // the bot has it: only now what was filled goes from the phone
  if (w.a === "count") { delete F.cnt[w.ref]; delete F.ub[w.ref]; } if (w.a === "fix") { delete F.fix[w.ref]; delete F.fxd[w.ref]; delete F.fxr[w.ref]; } if (w.a === "came") { delete F.got[w.ref]; delete F.gsig[w.ref]; } if (w.a === "shelf") delete F.keep[w.ref]; if (w.a === "told") delete F.dif[w.ref]; if (w.a === "cost") F.cost = {}; if (w.a === "cc") delete F.cc[w.ref];
  if (w.a === "sent") delete F.send[w.ref.slice(0, -3) + "|" + w.ref.slice(-3)]; keep();                // its ref: the list and the kitchen
}
function act(a, ref, body, apply, then) {
  const w = { id: newId(), a, ref, at: Date.now(), apply }, page = S.page; W.push(w); onway(); rebuild(); if (then) then(); draw(S.page !== page);
  post("/send", { init: tg.initData, data: Object.assign({ f: "app", id: w.id, a }, body) }).then((r) => {
    if (r && r.ok) return look();
    drop(w, r && r.why === "too_old" ? t("Please close the app and open it again.", "App बंद करके फिर खोलें।") : t("Not sent. Please try again.", "नहीं गया। फिर कोशिश करें।"));
  }, () => drop(w, t("No internet. Please try again.", "Internet नहीं है। फिर कोशिश करें।")));
}
function drop(w, msg) { const i = W.indexOf(w); if (i >= 0) W.splice(i, 1); onway(); rebuild(); say(msg, 6000); buzz("error"); }
function settle() {                                                 // what came of our taps
  W.filter((w) => !w.ok).forEach((w) => {
    const d = BASE.done[w.id];
    if (d && d[0]) { wipe(w); if (BASE.test) w.ok = true; else W.splice(W.indexOf(w), 1); onway(); rebuild(); if (d[1]) say(t(d[1], d[2]), 3500); buzz("success"); }
    else if (d) drop(w, d[1] ? t(d[1], d[2]) : t("Not saved. Please try again.", "Save नहीं हुआ। फिर कोशिश करें।"));
    else if (Date.now() - w.at > 24e4) drop(w, t("No answer from the bot. What you filled is kept: please look again in a few minutes.", "Bot से जवाब नहीं आया। जो भरा है वो रखा है: कुछ मिनट बाद देखें।"));
  });
}
function look() {                                                  // ask for fresh numbers: every few seconds while a tap is on its way
  clearTimeout(timer);
  return post("/form", { init: tg.initData }).then((r) => {
    const fresh = r && r.ok && (r.app || r.data);
    if (fresh && fresh.app) { BASE = fresh; BASE.own = r.own || null; BASE.cc = r.cc || null; settle(); rebuild(); if (quiet()) draw(); else bar(); }
  }, () => { /* no internet: tried again below */ }).then(() => { clearTimeout(timer); timer = setTimeout(look, waiting() || picWait() ? 6000 : 60000); });
}
const quiet = () => !document.activeElement || !root.contains(document.activeElement) || ["INPUT", "SELECT", "TEXTAREA"].indexOf(document.activeElement.tagName) < 0;
function buzz(k) { try { tg.HapticFeedback.notificationOccurred(k); } catch (e) { /* an older Telegram */ } }
function say(m, ms) { S.toast = m; draw(); clearTimeout(toastT); toastT = setTimeout(() => { S.toast = ""; const e = root.querySelector(".ts"); if (e) e.remove(); }, ms || 2800); }

// ---- pieces of a page
const pic = (id) => window.EF_IMG && window.EF_IMG[id] ? `<img class="pc" src="../img/${window.EF_IMG[id]}" alt="" loading="lazy">` : `<span class="pc ${IT[id].g === "packaging" ? "pk" : ""}">${ico(GI[IT[id].g] || "cake")}</span>`;
const seg = (a, now, act_) => `<div class="tb n${a.length}">${a.map(([v, l]) => `<button data-a="${act_}|${v}" aria-pressed="${v === now}">${l}</button>`).join("")}</div>`;
const btn = (a, label, cls, dis) => `<button class="bt ${cls || ""}" data-a="${a}" ${dis ? "disabled" : ""}>${label}</button>`;
const two = (act_, cur, label) => `<div class="tb">${KS.map((k) => `<button data-a="${act_}|${k}" aria-pressed="${cur === k}">${label ? label(k) : KN[k]}</button>`).join("")}</div>`;
const step = (a, id, v, note, odd) => `<div class="st ${odd ? "odd" : ""}"><button data-a="${a}|${id}|-1" aria-label="${t("One less", "एक कम")}">−</button><input type="text" inputmode="${half(id) ? "decimal" : "numeric"}" maxlength="5" data-n="${a}|${id}" value="${v == null ? "" : v}" placeholder="–" aria-label="${nm(id)}"><button data-a="${a}|${id}|1" aria-label="${t("One more", "एक ज़्यादा")}">+</button>${note ? `<small>${note}</small>` : ""}</div>`;
function chip(b, many) {
  const q = many ? b[1] + ": " : "", ub = b[0];
  if (!ub) return `<span class="pl q">${q}${t("no date", "तारीख नहीं")}</span>`;
  if (!b[2]) return ub < D.today ? `<span class="pl wn">${q}${t("may be past, check the box", "शायद पुराना, box देखें")}</span>` : ub === D.today ? `<span class="pl wn">${q}${t("about today, check the box", "लगभग आज तक, box देखें")}</span>` : `<span class="pl q">${q}${t("about " + dn(ub), "लगभग " + dn(ub))}</span>`;
  const g = gap(ub, D.today); return `<span class="pl ${g <= 0 ? "bd" : g === 1 ? "wn" : "ok"}">${q}${g < 0 ? t("past its day", "तारीख निकल गई") : !g ? t("use today", "आज तक") : t("use by " + dn(ub), dn(ub) + " तक")}</span>`;
}
function days(a, id, sel, label, past) {
  const L = [0, 1, 2, 3].map((i) => add(D.today, i)), other = sel && sel !== "past" && L.indexOf(sel) < 0;
  return `<div class="dt"><span>${label || t("Use-by day on the box", "Box पर लिखी तारीख")}</span><div>${past ? `<button class="ps" data-a="${a}|${id}|past" aria-pressed="${sel === "past"}">${t("Past: throw", "पुराना: फेंकें")}</button>` : ""}${L.map((d, i) => `<button data-a="${a}|${id}|${d}" aria-pressed="${sel === d}">${i ? dn(d) : t("Today", "आज")}</button>`).join("")}<label aria-pressed="${!!other}">${other ? dn(sel) : t("Later", "बाद की")}<input type="date" data-d="${a}|${id}" min="${D.today}" max="${add(D.today, 400)}" value="${sel === "past" ? "" : sel || ""}" aria-label="${t("Pick a day", "तारीख चुनें")}"></label></div></div>`;
}
const tri = (k, tabs) => [["in", "", have(k).length, t("in stock", "stock में")], ["old", "wn", expiring(k).length, guess(k) ? t("may expire", "शायद पुराना") : t("expiring", "expiry पास")], ["out", "bd", done(k).length, t("finished", "खत्म")]]
  .map(([a, c, x, l]) => tabs ? `<button class="${c}" data-a="filt|${a}" aria-pressed="${S.tab === a}"><strong>${x}</strong><small>${l}</small></button>` : `<span class="${x ? c : ""}"><strong>${x}</strong><small>${l}</small></span>`).join("");
const counted = (k) => busy("count", k) ? t("Saving the count…", "Count save हो रहा है…") : !D.stock[k].at ? t("Not counted yet", "अभी गिना नहीं") : (D.stock[k].src === "count" ? t("Counted ", "गिना: ") : "Petpooja: ") + esc(D.stock[k].at);
// what the numbers stand on, in full: never "less what sold" when those sales are not read yet
const basis = (k) => { const s = D.stock[k]; if (!s.at || busy("count", k)) return counted(k); return counted(k) + (s.came ? t(", plus what came", ", आया माल जोड़कर") : "") + (s.sold_to ? t(", less what sold till ", ", बिक्री घटाकर, ") + esc(s.sold_to) + t("", " तक") : "") + t(". Sales after that are not taken off yet.", "। उसके बाद की बिक्री अभी नहीं घटाई।") + (s.old ? ` <b style="color:var(--bd)">${t("Old numbers: please count.", "पुराने number: stock गिनें।")}</b>` : ""); };

// ---- the list as a PDF: both kitchens, the numbers on the screen now. An iPhone shares it from here; every other phone opens its own browser for it (pdf/)
function pdfData() {
  const L = D.list, d = dt(L.day), pad = (x) => ("0" + x).slice(-2), now = new Date(Date.now() + 198e5), k = KS.map((x) => {
    const s = sentTo(x)[0], ls = (s ? sentLines(s) : lines(x)).filter((l) => l.q > 0 && IT[l.id]);
    return [KN[x], s ? (s.own ? "Our kitchen wrote what came" : `Sent at ${s.at}`) : `Reach by ${D.reach[x]}`, pieces(ls) + (ls.some((l) => IT[l.id].g === "packaging") ? ", and packaging" : ""), GR.map(([g, l]) => [l, ls.filter((y) => IT[y.id].g === g).map((y) => [IT[y.id].n, y.q, unit(y.id, y.q)])]).filter((g) => g[1].length)];
  }).filter((x) => x[3].length);
  return { d: `${full(L.day)} ${d.getUTCFullYear()}`, at: `${now.getUTCDate()} ${MO[now.getUTCMonth()]}, ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`, k };
}
const pdfBtn = () => D.list && pdfData().k.length ? `<button class="ln pdf" data-a="pdf"><span>PDF to share on WhatsApp</span>${ico("share")}</button>` : "";

// ---- what was thrown. more: more than we asked, or not asked at all; old: from before the daily list (each: the line, the pill, its colour)
const WY = { asked: ["Sent as asked, did not sell", "not sold", ""], more: ["Sent more than we asked", "more than asked", "bdt"], dmg: ["Came damaged", "came damaged", "bdt"], other: ["Dropped or spoiled in our kitchen", "spoiled with us", ""], old: ["Old stock, from before our daily list", "old stock", ""], odd: ["More than that day's delivery had", "more than came", ""] };
const shelfOk = (v) => typeof v === "number" || v === "x" || (typeof v === "string" && !!v && v !== "k"), kept_ = () => { const id = D.shelf[S.k].id; return F.keep[id] || (F.keep[id] = {}); };
const waste = () => D.wastage || [], wdays = () => D.wdays || [], wrote = (x) => KS.some((k) => x.k[k].s === "ok" || x.k[k].l.length), qty = ([p, b]) => [p ? `${p} ${p === 1 ? "piece" : "pieces"}` : "", b ? `${b} ${b === 1 ? "tub" : "tubs"}` : ""].filter(Boolean).join(", ");
function wasteLines(w, k) {                                        // one line an item, the most first, the tubs after the pieces
  const by = {}; (k === "ALL" ? KS : [k]).forEach((x) => w.k[x].l.forEach(([id, q, c]) => { if (!IT[id]) return; const y = by[id] || (by[id] = { id, q: 0, w: {} }); y.q = round(y.q + q); y.w[c] = round((y.w[c] || 0) + q); }));
  return Object.keys(by).map((id) => by[id]).sort((a, b) => half(a.id) - half(b.id) || b.q - a.q || (IT[a.id].n < IT[b.id].n ? -1 : 1));
}
// the day the page opens on: today once a kitchen has written something, else yesterday
const wdNow = () => { const L = wdays(); return S.wd != null && L[S.wd] ? S.wd : L.length > 1 && !wrote(L[0]) ? 1 : 0; }, dayName = (d) => { const g = gap(D.today, d); return !g ? "Today" : g === 1 ? "Yesterday" : full(d); };
const WS_ = { ok: (x) => [`${x.by ? esc(x.by) + " wrote it" : "Written"}${x.at ? " at " + x.at : ""}`, "ok"], open: () => ["Not written yet", "wn"], never: () => ["Never written", "bd"], none: () => ["Nothing was old", "ok"], "": (x, d) => [d === D.today ? "Comes at 10:45" : "No list that day", ""] };
function dayTop(w, k) {                                            // ‹ day › and who has written it
  const i = wdNow(), L = wdays();
  return `<div class="dst"><button data-a="wd|${i + 1}" aria-label="The day before" ${i + 1 < L.length ? "" : "disabled"}>‹</button><div><b>${dayName(w.d)}</b><small>${gap(D.today, w.d) < 2 ? full(w.d) : ""}</small></div><button data-a="wd|${i - 1}" aria-label="The day after" ${i > 0 ? "" : "disabled"}>›</button></div>`;
}
const dayWho = (w, ks) => ks.map((k) => { const [l, c] = WS_[w.k[k].s](w.k[k], w.d); return `<div class="kv tr"><span>${KN[k]}</span><span class="pl ${c}" style="margin:0">${l}</span></div>`; }).join("");
function dayTable(w, k) {                                          // pieces, the newest day first
  const by = {}, plus = (a, b) => a == null || b == null ? (a == null ? b : a) : round(a + b); (k === "ALL" ? KS : [k]).forEach((x) => (w.k[x].d || []).forEach(([d, c, s, g]) => { const y = by[d] || (by[d] = [null, null, null]); y[0] = plus(y[0], c); y[1] = plus(y[1], s); y[2] = plus(y[2], g); }));
  const a = Object.keys(by).sort().reverse().filter((d) => by[d][0] || by[d][1] || by[d][2]), v = (x) => x == null ? "–" : x, few = S.more === "days" ? a : a.slice(0, 7); if (!a.length) return "";
  return `<h3>Day by day, in pieces</h3><div class="cd dt4"><span></span><small>came</small><small>sold</small><small>thrown</small>${few.map((d) => `<span>${full(d)}</span><b>${v(by[d][0])}</b><b>${v(by[d][1])}</b><b class="${by[d][2] ? "bdt" : ""}">${v(by[d][2])}</b>`).join("")}</div>` + (a.length > 7 && S.more !== "days" ? `<button class="ln" data-a="more|days"><span>Show all ${a.length} days</span><span>⌄</span></button>` : "");
}
function wasteSum(L) {
  const s = { p: 0, t: 0, v: 0, why: {} }; L.forEach((x) => { const i = half(x.id) ? 1 : 0, c = D.own ? D.own.cost[x.id] : 0; if (i) s.t = round(s.t + x.q); else s.p = round(s.p + x.q); s.v += x.q * (c || 0); Object.keys(x.w).forEach((r) => { const y = s.why[r] || (s.why[r] = [0, 0, 0]); y[i] = round(y[i] + x.w[r]); y[2] += x.w[r] * (c || 0); }); });
  return s;
}

// ---- what customers complained about on Zomato and Swiggy (bot/complaints.py). D.cc.open stands only on the lead's and the founders' phones, D.cc.told in a kitchen
const CW = { wrong: ["Wrong item given", "गलत item गया"], missing: ["Something was missing", "Item कम निकला"], quantity: ["Too little", "मात्रा कम"], spill: ["Spilt, broken or badly packed", "गिरा, टूटा या packing खराब"], quality: ["Taste or quality", "स्वाद या quality"], late: ["Late", "देर से पहुँचा"], other: ["Something else", "कुछ और"] };
const CB = { kitchen: ["Our kitchen", "हमारी kitchen की"], eb: ["EB, it came like this", "EB की, ऐसा ही आया"], none: ["Nobody's", "किसी की नहीं"] };
const ccTab = () => S.cct || (FOUNDER || !ccs().open.length ? "num" : "do");      // the lead opens on what waits, a founder on the numbers
const ccs = () => D.cc && D.cc.open ? D.cc : null, ccE = () => (D.cc && D.cc.eb) || null, ccBy = (id) => ccs() && D.cc.open.concat(D.cc.older || [], D.cc.done).filter((c) => c.id === id)[0], ccF = (id) => F.cc[id] || (F.cc[id] = { w: "", n: "" }), cw = (c) => t(CW[c.why][0], CW[c.why][1]);
const tm = (iso, day) => { const d = new Date(Date.parse(iso) + 198e5), p2 = (x) => ("0" + x).slice(-2); return `${d.getUTCDate()} ${MO[d.getUTCMonth()]}${day ? "" : `, ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`}`; };
const picWait = () => { const c = S.pic && ccBy(S.pic.id); return !!c && !c.links && Date.now() - S.pic.at < 24e4; };
const ccPer = (l) => KS.map((k) => [k, l.filter((c) => c.k === k).length]).filter((x) => x[1]).map(([k, x]) => `${KN[k]} ${x}`).join(", ");
const ccMoney = (c) => !c.asked ? "" : c.until && Date.parse(c.until) > Date.now() ? `<span class="pl wn">${rs(Math.round(c.asked))} ${t("asked back, open till " + tm(c.until, 1), "वापस माँगे, " + tm(c.until, 1) + " तक")}</span>` : `<span class="pl">${rs(Math.round(c.asked))} ${t("asked back", "वापस माँगे")}</span>`;
function ccCard(c, whole) {                                         // one complaint; `whole`: on its own page, with the photos and the hint
  const head = `<small class="cch">${KN[c.k]}, ${esc(c.app)}${c.kind === "review" ? " review" : ""}, ${c.order_at ? t("ordered ", "order ") + tm(c.order_at) : tm(c.at, c.kind === "review")}</small>`;
  const said = [c.said].concat(c.also || []).filter(Boolean).map((x) => `<q>${esc(x)}</q>`).join("");
  const pills = (c.bad ? `<span class="pl bd">${t("Food safety", "Food safety")}</span>` : "") + (c.stars ? `<span class="pl">${c.stars} ★</span>` : "") + ccMoney(c) + (c.pics && !whole ? `<span class="pl">${c.pics} ${c.pics === 1 ? "photo" : "photos"}</span>` : "");
  return `${head}<b class="ccw">${cw(c)}</b>${c.items.length ? `<span class="cci">${esc(c.items.join(", "))}</span>` : ""}${said}${pills ? `<div>${pills}</div>` : ""}`;
}
const ccAns = (c) => `<div class="cca"><small>${esc(c.a.by.split(" ")[0])}, ${tm(c.a.at)}: ${t(CB[c.a.w][0], CB[c.a.w][1])}${c.a.w === "kitchen" ? c.seen ? t(`, read by ${esc(c.seen.split(" ")[0])}`, `, ${esc(c.seen.split(" ")[0])} ने पढ़ा`) : t(", not read yet", ", अभी नहीं पढ़ा") : ""}</small>${esc(c.a.n)}</div>`;
function ccHome() {
  const C = ccs(); if (!C || !C.open.length) return ""; const x = C.open.length + (C.more || 0), bad = C.open.some((c) => c.bad);
  return `<h3>Customer complaints</h3><div class="cd kv now"><div><b>${bad ? "🚨 " : ""}${t(`${x} to answer`, `${x} का जवाब बाकी`)}</b><small>${ccPer(C.open)}</small></div>${btn("go|cc", t("Open", "खोलें"), "sm")}</div>`;
}
// complaints for every 100 orders, a kitchen (bot/complaints.py rates): this month, then the last weeks as bars. "x in n" always stands beside the rate: with 20 orders a week one complaint is a jump of 5
const r2 = (r) => r == null ? "–" : r.toFixed(2), xin = (m) => t(`${m.x} in ${m.n} ${m.n === 1 ? "order" : "orders"}`, `${m.n} order में ${m.x}`);
function ccRate(k, R) {
  const m = R.k[k].month, W_ = R.k[k].weeks, all = [].concat(...KS.map((x) => R.k[x].weeks)).filter((w) => w && w.r != null).map((w) => w.r), max = Math.max(1, (R.target || 0) * 1.6, ...all), h = (v) => Math.round(v / max * 52);
  const col = (w, i) => { const now = i === W_.length - 1; return `<div>${w && w.r != null ? `<b>${w.r.toFixed(1)}</b><i class="${now ? "nw" : ""}" style="height:${h(w.r) + 2}px"></i>` : `<b>–</b><i style="height:2px"></i>`}<small>${w && w.n ? `${w.x}/${w.n}` : "–"}</small><small>${now ? t("now", "अभी") : R.weeks[i] ? tm(R.weeks[i][0] + "T00:00:00+05:30", 1) : ""}</small></div>`; };
  const a = (m && m.a) || {}, who = [["kitchen", t("Wrong, missing, packing: ours", "गलत, कम, packing: हमारा")], ["eb", t("Taste and quality: EB", "स्वाद और quality: EB")], ["none", t("Nobody's mistake", "किसी की गलती नहीं")], ["", t("Not clear yet", "अभी साफ़ नहीं")]].filter((x) => a[x[0]]);
  return `<div class="cd"><div class="hx"><strong class="${m && m.x ? "" : "z"}">${r2(m && m.r)}</strong><div><b>${KN[k]}</b><small>${!m || !m.n ? (m && m.gap ? t("orders not counted yet", "order अभी नहीं गिने") : t("no orders", "कोई order नहीं")) : xin(m)}</small></div></div>` +
    (who.length ? `<div class="hr"></div>${who.map(([w, l]) => `<div class="kv tr"><span>${l}<small>${xin({ x: a[w], n: m.n })}</small></span><b>${r2(m.n ? 100 * a[w] / m.n : null)}</b></div>`).join("")}${m.w ? `<div style="margin-top:6px"><span class="pl wn">${t(`${m.w} not answered yet`, `${m.w} का जवाब बाकी`)}</span></div>` : ""}` : "") +
    `<div class="ccg">${R.target ? `<u style="bottom:${h(R.target) + 38}px"></u>` : ""}${W_.map(col).join("")}</div></div>`;
}
// EB's own page: taste and quality only, what customers wrote, and what they liked (bot/complaints.py eb_view)
const tasteTotal = (E) => KS.reduce((a, k) => { const m = E.rate.k[k].month || { x: 0, n: 0 }; return { x: a.x + m.x, n: a.n + m.n }; }, { x: 0, n: 0 });
const tasteCard = (c, good) => `<div class="cd ${c.bad ? "now" : ""}"><small class="cch">${KN[c.k]}, ${esc(c.app)}, ${tm(c.at, 1)}</small>${c.items ? `<b class="ccw">${esc(c.items.join(", "))}</b>` : ""}${[c.said].concat(c.also || []).filter(Boolean).map((x) => `<q>${esc(x)}</q>`).join("") || `<span class="why">Marked "poor taste or quality", without a word.</span>`}${c.bad || c.stars ? `<div>${c.bad ? '<span class="pl bd">Food safety</span>' : ""}${c.stars ? `<span class="pl ${good ? "ok" : ""}">${c.stars} ★</span>` : ""}</div>` : ""}${c.note ? `<div class="cca"><small>${esc(c.by || "Our team")} looked into it</small>${esc(c.note)}</div>` : ""}</div>`;
function ccNums(C) {
  const R = C.rate, rows = Object.keys(CW).map((w) => [w, ...KS.map((k) => C.month.filter((m) => m[1] === w && m[0] === k).length)]).filter((r) => r[1] + r[2]).sort((a, b) => b[1] + b[2] - a[1] - a[2]), money = C.month.reduce((a, m) => a + m[3], 0);
  const gone = ["Zomato", "Swiggy"].filter((a) => R.apps.indexOf(a) < 0), left = KS.reduce((a, k) => a + R.left[k], 0), gap = KS.some((k) => R.k[k].month && R.k[k].month.gap && R.k[k].month.n);
  return `<h3>${t("Complaints per 100 orders", "हर 100 order पर complaint")}</h3><p class="ex" style="margin:0 2px 8px">${tm(R.from + "T00:00:00+05:30", 1)} ${t("to", "से")} ${tm(R.to + "T00:00:00+05:30", 1)}${t(". ", " तक। ")}${R.apps.length ? t(`${R.apps.join(" and ")} orders only.`, `सिर्फ़ ${R.apps.join(" और ")} के order।`) : ""}</p>` +
    (gone.length ? `<div class="strip in">${t(`${gone.join(" and ")} complaints are not read yet, so ${gone.length > 1 ? "their" : "its"} orders are left out too${left ? ` (${left} orders from other apps)` : ""}.`, `${gone.join(" और ")} की complaint अभी नहीं पढ़ी जाती, इसलिए उसके order भी नहीं गिने${left ? ` (बाकी apps के ${left} order)` : ""}।`)}</div>` : "") +
    KS.map((k) => ccRate(k, R)).join("") +
    `<p class="ex">${t("Bars: one week each, Monday to Sunday. The last bar is this week up to yesterday. Below: complaints / orders.", "हर bar एक हफ़्ता, सोमवार से रविवार। आख़िरी bar इस हफ़्ते कल तक। नीचे: complaint / order।")}${R.target ? t(` Dashed line: our target, ${R.target}.`, ` टूटी line: target ${R.target}।`) : ""}${gap ? t(" Days whose orders are not counted by app yet are left out.", " जिन दिनों के order अभी app के हिसाब से नहीं गिने, वे शामिल नहीं।") : ""}</p>` +
    (rows.length ? `<h3>${t("What went wrong, last 30 days", "क्या गलत हुआ, पिछले 30 दिन")}</h3><div class="cd"><div class="dt4"><span></span><small>HSR</small><small>Bell.</small><small>${t("both", "दोनों")}</small>${rows.map(([w, a, b]) => `<span>${t(CW[w][0], CW[w][1])}</span><b>${a || "–"}</b><b>${b || "–"}</b><b class="bdt">${a + b}</b>`).join("")}</div>` +
      (money ? `<div class="hr"></div><div class="kv tr"><span>${t("Customers asked back", "Customers ने वापस माँगे")}</span><b>${rs(Math.round(money))}</b></div>` : "") + `</div>` : "") +
    `<button class="ln" data-a="more|cch"><span>${t("How this is counted", "यह कैसे गिना जाता है")}</span><span>⌄</span></button>` + (S.more === "cch" ? `<div class="cd" style="margin-top:8px"><small class="ft2" style="margin:0">${t("Every complaint the app puts to us, and every review of 1 to 3 stars with words. One order counts once, on the day it was ordered. Cancelled orders are left out. All complaints count, whoever's mistake it was. Whose it was: taste and quality is EB's; wrong, missing, too little, badly packed or late is ours, until the answer in the first tab says something else. An order with both counts for both.<br><br>One complaint in 20 orders is already 5.00, so look at the complaints and orders too. The newest days can still go up: a customer may complain days later.<br><br>Zomato's own report shows more: it also counts complaints it closed without a refund, and those it does not show us.", "App जो भी complaint हमें दिखाता है, और 1 से 3 star के review जिनमें कुछ लिखा है। एक order एक बार, जिस दिन order हुआ। Cancel order नहीं गिने। हर complaint गिनी है, गलती किसी की भी हो; जवाब आने पर किसकी थी, वह number के नीचे दिखता है।<br><br>20 order में एक complaint भी 5.00 है, इसलिए complaint और order भी देखें।")}</small></div>` : "");
}
const ccTold = (k) => ((D.cc && D.cc.told) || []).filter(() => S.role === k).map((c) => `<div class="cd now"><small class="cch">${t("A customer complained, ", "Customer ने शिकायत की, ")}${tm(c.day, 1)}</small><b class="ccw">${cw(c)}</b>${c.items.length ? `<span class="cci">${esc(c.items.join(", "))}</span>` : ""}${c.said ? `<q>${esc(c.said)}</q>` : ""}<div class="cca"><small>${esc(c.by.split(" ")[0])}:</small>${esc(c.n)}</div><div class="gap"></div>${btn("ccSeen|" + esc(c.id), t("Understood", "समझ गए"), "", waiting())}</div>`).join("");

// ---- pages
const P = {
  cc() {
    const C = ccs(); if (!C) return `<div class="cd">${t("This page is not open for you.", "यह page आपके लिए नहीं खुला है।")}</div>`;
    const apps = Object.keys(C.read), bad = apps.filter((a) => C.read[a][1]), x = C.open.length + (C.more || 0), tab = ccTab(), old = C.older || [];
    const card_ = (c) => `<div class="cd ${c.bad ? "now" : ""}">${ccCard(c)}<div class="gap"></div>${busy("cc", c.id) ? `<small>${t("Saving…", "Save हो रहा है…")}</small>` : btn("ccOpen|" + esc(c.id), t("Answer", "जवाब दें"), "gh")}</div>`;
    const top = (C["try"] ? `<div class="strip in">${t("Trying it out: only founders see this page, and nobody gets a message.", "Try: यह page सिर्फ़ founders को दिखता है।")}</div>` : "") + seg([["do", t("To answer", "जवाब दें") + (x ? ` (${x})` : "")], ["num", t("Per 100 orders", "हर 100 order पर")]], tab, "ccTab");
    if (tab === "num") return top + ccNums(C);
    return top + bad.map((a) => `<div class="strip bad in">${a}: ${C.read[a][0] ? t("not read since ", "नहीं पढ़ा गया, आख़िरी बार ") + tm(C.read[a][0]) : t("not read yet", "अभी नहीं पढ़ा गया")}${t(". There may be more complaints.", "। और complaint हो सकती हैं।")}</div>`).join("") +
      (x ? "" : `<div class="cd">${t("Nothing to answer.", "कोई जवाब बाकी नहीं।")}</div>`) +
      C.open.map(card_).join("") +
      (old.length ? `<button class="ln" data-a="more|old"><span>${t(`Older, not answered (${old.length})`, `पुरानी, जवाब नहीं आया (${old.length})`)}</span><span>${S.more === "old" ? "⌃" : "⌄"}</span></button>${S.more === "old" ? `<div class="gap"></div>${old.map(card_).join("")}` : ""}` : "") +
      (C.done.length ? `<h3>${t("Answered", "जवाब हो गया")}</h3>${C.done.map((c) => `<div class="cd">${ccCard(c)}${ccAns(c)}${busy("cc", c.id) ? "" : `<button class="pl" data-a="ccOpen|${esc(c.id)}">${t("Change", "बदलें")}</button>`}</div>`).join("")}` : "") +
      `<p class="ex">${t("Read from ", "")}${apps.filter((a) => C.read[a][0]).map((a) => `${a} ${tm(C.read[a][0])}`).join(", ") || "–"}${t(". Three times a day.", " को पढ़ा गया। दिन में तीन बार।")}</p>`;
  },
  cc1() {
    const c = ccBy(S.sid); if (!c) return `<div class="cd">${t("This one is not in the list any more.", "यह अब list में नहीं है।")}</div>`; const f = ccF(c.id), like = c.like && !c.a ? CB[c.like] : null;
    const pics = c.links ? `<div class="ccp">${c.links.map((u, i) => `<button data-a="ccBig|${i}" aria-label="Photo ${i + 1}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div>` : c.pics ? picWait() ? `<p class="ex">${t("Getting the photos. It takes 1 to 2 minutes, you can write meanwhile.", "Photo आ रही है। 1-2 मिनट, तब तक लिखें।")}</p>` : `<button class="ln" data-a="ccPic|${esc(c.id)}"><span>${t(`See ${c.pics === 1 ? "the photo" : `the ${c.pics} photos`}`, `${c.pics} photo देखें`)}</span><span>›</span></button>` : "";
    return `<div class="cd">${ccCard(c, 1)}${pics}</div>` + (FOUNDER && c.until && Date.parse(c.until) > Date.now() ? `<p class="ex">To give or refuse the money, open the ${esc(c.app)} partner app. Nothing here does it.</p>` : "") +
      `<h3>${t("Whose mistake was it?", "गलती किसकी थी?")}</h3><div class="ccb">${Object.keys(CB).map((w) => `<button data-a="ccWho|${w}" aria-pressed="${f.w === w}">${t(CB[w][0], CB[w][1])}</button>`).join("")}</div>${like && !f.w ? `<p class="ex">${t("It looks like: ", "लगता है: ")}${t(like[0], like[1])}</p>` : ""}` +
      `<h3>${t("What happened, and what did you tell the team?", "क्या हुआ, और team को क्या बताया?")}</h3><textarea data-t="${esc(c.id)}" maxlength="300" rows="4" placeholder="${t("For example: two boxes were mixed up, now we read the label first.", "जैसे: दो box बदल गए, अब पहले label पढ़ेंगे।")}">${esc(f.n)}</textarea>` +
      (f.w === "kitchen" ? `<p class="ex">${t(`${KN[c.k]} reads these words on its Home page.`, `${KN[c.k]} को ये शब्द Home page पर दिखेंगे।`)}</p>` : "");
  },
  taste() {
    const E = ccE(); if (!E) return `<div class="cd">This page is not open for you.</div>`;
    const R = E.rate, day = (d) => tm(d + "T00:00:00+05:30", 1), old = Object.keys(E.read).filter((a) => E.read[a][1] && R.apps.indexOf(a) >= 0), gone = ["Zomato", "Swiggy"].filter((a) => R.apps.indexOf(a) < 0);
    return (D.cc["try"] ? `<div class="strip in">Trying it out: only founders see this page.</div>` : "") + old.map((a) => `<div class="strip bad in">${a} was last read on ${tm(E.read[a][0])}. There may be more.</div>`).join("") +
      `<h3>Taste and quality complaints, per 100 orders</h3><p class="ex" style="margin:0 2px 8px">${day(R.from)} to ${day(R.to)}. ${R.apps.length ? `${R.apps.join(" and ")} orders${gone.length ? `; ${gone.join(" and ")} is not read yet` : ""}.` : "Not read yet."}</p>` + KS.map((k) => ccRate(k, R)).join("") +
      (E.items.length ? `<h3>Which items, last 30 days</h3><div class="cd">${E.items.map(([n_, x]) => `<div class="kv tr"><span>${esc(n_)}</span><b class="bdt">${x}</b></div>`).join("")}</div>` : "") +
      `<h3>What customers wrote</h3>${E.bad.length ? E.bad.map((c) => tasteCard(c)).join("") : '<div class="cd">No complaint about the taste in the last 30 days.</div>'}` +
      (E.good.length ? `<h3>What they liked</h3>${E.good.map((c) => tasteCard(c, 1)).join("")}` : "") +
      (FOUNDER && ccs() ? `<button class="ln" data-a="go|cc"><span>All complaints, our own too</span><span>›</span></button>` : "") +
      `<button class="ln" data-a="more|tq"><span>How this is counted</span><span>⌄</span></button>` + (S.more === "tq" ? `<div class="cd" style="margin-top:8px"><small class="ft2" style="margin:0">Complaints about taste or quality on ${gone.length === 1 ? R.apps.join("") : "Zomato and Swiggy"}, and reviews of 1 to 3 stars about it. One order counts once, on the day it was ordered. Wrong, missing or badly packed orders are our kitchens' part and are not in these numbers.<br><br>Our team looks at each one. When it turns out not to be the product, it leaves this page.<br><br>With few orders one complaint moves the number a lot: 1 in 20 orders is 5.00.</small></div>` : "");
  },
  home() { return eb() ? ebHome() : kHome(); },
  send() {
    const L = D.list, k = S.k; if (!L) return `<div class="cd">${t("No list yet. It comes every night at 22:00.", "अभी list नहीं है। रोज़ रात 22:00 पर आती है।")}</div>`;
    const sent = sentTo(k), can = isToday(), head = (x) => sentTo(x).length ? `${KN[x]} ✓` : `${KN[x]}, ${lines(x).filter((l) => l.q > 0).length}`;
    if (sent.length) return two("kit", k, head) + pdfBtn() + sent.map((x) => `<p class="ex">${x.own ? "Our kitchen wrote what came." : busy("sent", L.id + k) ? "Sending…" : `Sent ${esc(x.at)}.${x.quick ? " The numbers are the ones on our list." : ""}`}</p><div class="ls">${sentLines(x).map((l) => `<div class="it">${pic(l.id)}<div><span class="nm">${nm(l.id)}</span>${l.ub ? `<span class="pl">use by ${dn(l.ub)}</span>` : ""}${x.got[l.id] ? `<span class="pl bd">came ${x.got[l.id][0]}${x.got[l.id][1] ? `, ${x.got[l.id][1]} damaged` : ""}</span>` : ""}</div><div class="qn">${l.q}<small>${unit(l.id, l.q)}</small></div></div>`).join("")}</div>`).join("");
    const ls = lines(k), skip = L.skip[k] || {}, sk = Object.keys(skip).filter((i) => IT[i]);
    return two("kit", k, head) + (L.off.indexOf(k) >= 0 ? `<div class="cd">${t("No list for this kitchen today.", "आज इस kitchen की list नहीं है।")}</div>` : "") +
      `<p class="ex" style="margin:0 2px 4px">${can ? `Reach ${KN[k]} by ${esc(D.reach[k])}. Write what you are really sending: your numbers stay on this phone. <b>Tap Sent only when the vehicle leaves.</b>` : `What ${KN[k]} needs on ${full(L.day)}, by ${esc(D.reach[k])}.`}</p>` + pdfBtn() +
      GR.map(([g, l]) => { const a = ls.filter((x) => IT[x.id].g === g); return a.length ? `<h3>${l}</h3><div class="ls">${a.map((x) => `<div class="it sp ${x.q !== x.asked ? "cg" : ""}">${pic(x.id)}<span class="nm">${nm(x.id)}</span><div><span class="why">${esc(t(x.why[0], x.why[1]))}${x.why[2] ? `${x.why[0] ? ", " : ""}<u>${esc(t(x.why[2], x.why[3]))}</u>` : ""}</span>${x.ub && can ? `<button class="pl" data-a="ask|${x.id}">use by ${dn(x.ub)}</button>` : ""}</div>${can ? step("snd", x.id, x.q, `we asked ${x.asked}`) : `<div class="qn">${x.asked}<small>${unit(x.id, x.asked)}</small></div>`}${S.open === x.id ? days("sub", x.id, x.ub, t("Use-by day of these pieces", "इन पीस की तारीख")) : ""}</div>`).join("")}</div>` : ""; }).join("") +
      (sk.length ? `<button class="ln" data-a="skip"><span>${t("Not needed", "नहीं चाहिए")} (${sk.length})</span><span>${S.skip ? "⌃" : "⌄"}</span></button>${S.skip ? `<div class="ls" style="margin-top:8px">${sk.map((i) => `<div class="it one"><div><span class="nm">${nm(i)}</span><span class="why">${esc(t(skip[i][0], skip[i][1]))}</span></div></div>`).join("")}</div>` : ""}` : "");
  },
  stock() {
    const k = S.k, mine = !eb(), tab = S.tab, undated = (id) => row(k, id).b.filter((b) => !b[2]);
    const line = (id) => `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span>${mine && cake(id) && row(k, id).b.length ? `<button class="cb" data-a="dates|${id}">${row(k, id).b.map((b) => chip(b, row(k, id).b.length > 1)).join("")}<u>${t("change", "बदलें")}</u></button>` : row(k, id).b.map((b) => chip(b, row(k, id).b.length > 1)).join("")}</div><div class="qn">${n(k, id)}${half(id) ? `<small>${unit(id, n(k, id))}</small>` : ""}</div>${mine && undated(id).length && cake(id) ? `<button class="pl full" style="min-height:42px;font-weight:600" data-a="dates|${id}">${t("Write the date on the box", "Box की तारीख लिखें")}</button>` : ""}</div>`;
    const grp = (a) => FOOD.map(([g, l]) => { const x = a.filter((id) => IT[id].g === g); return x.length ? `<h3>${l}</h3><div class="ls">${x.map(line).join("")}</div>` : ""; }).join("");
    let body = "";
    if (tab === "in") body = grp(have(k));
    if (tab === "old") body = expiring(k).length ? (guess(k) ? `<p class="ex">${mine ? t("Yellow days are a guess. Look at the box and set the right day.", "पीली तारीखें अंदाज़ा हैं। Box देखकर सही तारीख डालें।") : "Yellow days are a guess from old deliveries. The kitchen checks the box."}</p>` : "") + grp(expiring(k)) : `<p class="ex">${t("Nothing is expiring today.", "आज कुछ expire नहीं हो रहा।")}</p>`;
    if (tab === "out") { const L = D.list, on = L && !sentTo(k).length ? L.lines[k].reduce((o, x) => { o[x[0]] = x[2]; return o; }, {}) : {}, way = {}; openSends(k).forEach((s) => s.lines.forEach(([id, q]) => { way[id] = q; }));
      body = `<div class="ls" style="margin-top:14px">${done(k).map((id) => `<div class="it">${pic(id)}<span class="nm">${nm(id)}</span>${way[id] ? `<span class="pl ok">${way[id]} ${t("on the way", "रास्ते में")}</span>` : on[id] ? `<span class="pl ok">${on[id]} ${t(L.day === D.today ? "coming today" : "coming " + dn(L.day), "आ रहे हैं")}</span>` : `<span class="pl">${t("not on the list", "list में नहीं")}</span>`}</div>`).join("")}</div>`; }
    if (tab === "pack") body = `<h3>Packaging</h3><div class="ls">${ids("packaging").map((id) => `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span>${last_(k, id) ? `<span class="why">${esc(last_(k, id)[2])}, ${when_(last_(k, id))}</span>` : ""}</div><div class="qn ${n(k, id) ? "" : "no"}">${n(k, id)}<small>${unit(id, n(k, id))}</small></div></div>`).join("")}</div>`;
    return (eb() ? two("kit", k) : "") + `<div class="tri">${tri(k, 1)}</div><p class="ex">${basis(k)}</p>${body}` + (mine && (tab === "pack" || tab === "in") ? fixLine() : "") +
      (tab === "in" ? `<button class="ln" data-a="filt|pack"><span>Packaging</span><span>›</span></button>${eb() ? `<button class="ln" data-a="go|week"><span>Last 7 days: sent, sold, thrown</span><span>›</span></button>` : D.guide ? `<button class="ln" data-a="guide"><span>${t("How to pack the combos", "Combo कैसे pack करें")}</span><span>›</span></button>` : ""}` : "");
  },
  report() {
    const W_ = D.report.weeks, w = W_[wkNow()] || W_[0]; if (!w) return `<div class="cd">The first report comes with the first day we have recorded.</div>`;
    const k = S.rk, r = w.k[k], so = w.now && w.last <= w.to, inWeek = `${full(w.from)} to ${full(so ? w.last : w.to)}${so ? ", so far" : ""}`, P1 = (id) => IT[id] && IT[id].u === "piece";
    const bar = (v, c) => `<span class="br"><i class="${c || ""}" style="width:${Math.max(2, Math.min(100, v))}%"></i></span>`;
    const when = (d) => k === "ALL" ? KS.map((x) => [KN[x], w.k[x].days.filter((y) => y[0] === d)[0][5]]).filter((x) => x[1]).map((x) => `${x[0]} ${x[1]}`).join(", ") : w.k[k].days.filter((y) => y[0] === d)[0][5];
    const day = ([d, out, ask, ok, more, , state, lo, hi]) => `<div class="dy"><div class="kv"><b>${full(d)}</b><b class="${out == null ? "" : "bdt"}">${out == null ? "–" : out + "% out"}</b></div>${out == null ? "" : bar(out, "bd")}<small>${out != null && hi - lo >= 15 && state === "ok" ? `${hi}% before the delivery, ${lo}% after. ` : ""}${state === "ok" ? `We asked for ${ask} pieces, ${ok} came${more ? `, ${more} more not asked for` : ""}. Written at ${esc(when(d))}.` : state === "nolist" ? "No list went out for this day." : state === "wait" ? `We asked for ${ask} pieces. Not come yet.` : `We asked for ${ask} pieces. <u>Nobody wrote what came.</u>`}</small></div>`;
    const WHY = { late: ["Before the delivery was checked in"], norec: ["Asked for, nobody wrote that it came"], short: ["Asked for, did not come or came short"], sold: ["Came, then finished"], ours: ["Not on our list", "our part"] };
    const why = Object.keys(WHY).filter((c) => r.why[c] || r.cost[c]).sort((a, b) => (r.why[b] || 0) - (r.why[a] || 0)).map((c) => `<div class="dy"><div class="kv"><span>${WHY[c][0]}${WHY[c][1] ? ` <span class="pl">${WHY[c][1]}</span>` : ""}</span><b>${r.why[c] ? r.why[c] + "%" : "under 1%"}</b></div>${bar(100 * (r.why[c] || 0) / Math.max(r.out, 1), c === "ours" ? "" : "bd")}${r.cost[c] ? `<small>${rs(r.cost[c])} of the sales missed</small>` : ""}</div>`).join("");
    const TW = { unasked: "Sent, but not on our list", over: "Sent more than we asked", asked: "Sent as asked, did not sell", dmg: "Came damaged", before: "Old stock, from before our list", odd: "More than that day's delivery had", other: "Dropped or spoiled in our kitchen" }, tw = {}; r.thrown.forEach(([id, q, c]) => { const x = tw[c] || (tw[c] = [0, 0]); x[P1(id) ? 0 : 1] = round(x[P1(id) ? 0 : 1] + q); });
    const amount = ([p, b]) => [p ? `${p} ${p === 1 ? "piece" : "pieces"}` : "", b ? `${b} ${b === 1 ? "tub" : "tubs"}` : ""].filter(Boolean).join(", "), all = Object.keys(tw).reduce((a, c) => [round(a[0] + tw[c][0]), round(a[1] + tw[c][1])], [0, 0]);
    const B = D.report.bake.filter(([id]) => IT[id]).map(([id, a, b]) => [id, k === "BEL" ? 0 : a, k === "HSR" ? 0 : b]).filter((x) => x[1] + x[2] >= 0.3), per = (x) => x >= 0.95 ? `${Math.round(x * 10) / 10} a day` : `${Math.max(1, Math.round(x * 7))} a week`;
    return (W_.length > 1 ? seg(W_.map((x, i) => [i, wkName(x)]), W_.indexOf(w), "wk") : "") + seg([["ALL", "Both"], ["HSR", "HSR"], ["BEL", "Bellandur"]], k, "rk") + `<p class="ex" style="margin:0 2px 8px">${inWeek}</p>` +
      `<div class="cd now"><div class="hx"><strong>${r.out == null ? "–" : r.out + "%"}</strong><div><b>of the menu was out of stock</b><small>${r.pop == null ? "" : `and ${r.pop}% of what customers usually buy`}</small></div></div><div class="hr"></div><div class="tri"><div class="bd"><strong>${r.md ? rs(r.missed[1]) : "–"}</strong><small>sales missed, at least</small></div><div><strong>${r.md ? rs(r.sold[1]) : "–"}</strong><small>sold</small></div><div class="wn"><strong>${all[0] || 0}</strong><small>pieces thrown</small></div></div>${r.md < r.days.length ? `<small class="ft2">${r.md ? `Money is for ${r.md === 1 ? "the 1 day" : `the ${r.md} days`} whose sales are in.` : "Sales are read every morning for the day before."}</small>` : ""}</div>` +
      (r.help.length ? `<h3>What would help most</h3><div class="cd"><ol class="hp">${r.help.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>` : "") +
      `<h3>Day by day</h3><div class="cd">${r.days.map(day).join("")}</div>` + (why ? `<h3>Why it was out of stock</h3><div class="cd">${why}</div>` : "") +
      (r.top.length ? `<h3>What cost the most sales</h3><div class="ls">${r.top.slice(0, S.more === "top" ? 8 : 4).filter((x) => IT[x[0]]).map(([id, q, v, c, o]) => `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span><span class="why">out ${o}% of the time: ${WHY[c][0].toLowerCase()}</span></div><div class="qn sm">${rs(v)}</div></div>`).join("")}</div>${r.top.length > 4 && S.more !== "top" ? `<button class="ln" data-a="more|top"><span>Show ${r.top.length - 4} more</span><span>⌄</span></button>` : ""}` : "") +
      `<h3>Thrown, and why</h3><div class="cd">${r.thrown.length ? ["asked", "over", "unasked", "dmg", "other", "odd", "before"].filter((c) => tw[c]).map((c) => `<div class="kv tr"><span>${TW[c]}</span><b class="${c === "unasked" || c === "over" || c === "dmg" ? "bdt" : ""}">${amount(tw[c])}</b></div>`).join("") + (r.tv ? `<small class="ft2">${rs(r.tv)} at menu price, without the tubs.</small>` : "") : "Nothing was marked as thrown."}</div>${r.thrown.length && waste().length ? `<button class="ln" data-a="go|waste"><span>Item by item, with the reason</span><span>›</span></button>` : ""}` +
      (B.length ? `<h3>What the ${k === "ALL" ? "two kitchens need" : "kitchen needs"}, at the usual rate</h3><div class="ls">${B.slice(0, S.more === "bake" ? 40 : 6).map(([id, a, b]) => `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span>${k === "ALL" ? `<span class="why">HSR ${per(a)}, Bellandur ${per(b)}</span>` : ""}</div><div class="qn sm">${per(a + b)}</div></div>`).join("")}</div>${B.length > 6 && S.more !== "bake" ? `<button class="ln" data-a="more|bake"><span>Show all ${B.length}</span><span>⌄</span></button>` : ""}` : "") +
      (r.never.length ? `<h3>On the menu, not sent for 2 weeks</h3><div class="cd">${esc(r.never.join(", "))}<small class="ft2">Send one, or we take it off the menu.</small></div>` : "") +
      `<button class="ln" data-a="go|week|${k === "ALL" ? "HSR" : k}"><span>Item by item: sent, sold, thrown</span><span>›</span></button><button class="ln" data-a="more|how"><span>How this is counted</span><span>⌄</span></button>` +
      (S.more === "how" ? `<div class="cd" style="margin-top:8px"><small class="ft2" style="margin:0">A dessert is out when an item it needs has none on the shelf. New stock counts from the moment our kitchen writes that it came. ${r.menu} desserts are counted; the ones you no longer make are not. Late evening hours weigh more, because customers order more then.<br><br>Sales missed: what each dessert sells on an average December day, for the hours it was out, at menu price. Customers who left because too little was there are not in it, so the real number is higher.<br><br>Recorded in ${r.rec[4]} ${r.rec[4] === 1 ? "day" : "days"}: our list ${r.rec[0]}, "Sent" from EB ${r.rec[1]}, what came ${r.rec[2]}, stock counts ${r.rec[3]}${k === "ALL" ? " (of both kitchens)" : ""}.</small></div>` : "");
  },
  // what was thrown, item by item, with the reason (bot/thrown.py). Rupees stand here only on the owner's and the founders' phones (D.own)
  waste() {
    const W_ = waste(), one = S.tp === "day" && wdays().length > 0, w = one ? wdays()[wdNow()] : W_[S.tp] || W_[0], k = S.rk; if (!w) return `<div class="cd">Nothing is written down yet.</div>`;
    const L = wasteLines(w, k), T_ = wasteSum(L), own_ = !!D.own, ks = k === "ALL" ? KS : [k], no = ks.filter((x) => (w.k[x].no || []).length).map((x) => `${KN[x]} on ${w.k[x].no.map(dn).join(", ")}`);
    const why = Object.keys(WY).filter((c) => T_.why[c]), left = own_ ? L.filter((x) => D.own.cost[x.id] == null) : [], blank = one && !L.length && ks.every((x) => ["open", "never", ""].indexOf(w.k[x].s) >= 0);
    return seg((wdays().length ? [["day", "Day"]] : []).concat(W_.map((x, i) => [i, x.n === "Last 7 days" && wdays().length ? "7 days" : x.n])), one ? "day" : W_.indexOf(w), "tp") + seg([["ALL", "Both"], ["HSR", "HSR"], ["BEL", "Bellandur"]], k, "rk") +
      (one ? dayTop(w, k) : `<p class="ex" style="margin:0 2px 8px">${full(w.from)} to ${full(w.to)}, by the morning it was thrown.</p>`) +
      `<div class="cd now"><div class="hx">${blank ? "<strong class=\"z\">–</strong><div><b>Not written yet</b>" : `<strong class="${T_.p || T_.t ? "" : "z"}">${T_.p}</strong><div><b>${T_.p === 1 ? "piece" : "pieces"} thrown${T_.t ? `, and ${T_.t} ${T_.t === 1 ? "tub" : "tubs"} of filling` : ""}</b>`}${own_ && L.length ? `<small>${left.length ? "At least " : ""}${rs(Math.round(T_.v))} at your cost</small>` : ""}</div></div>` +
      (own_ && left.length ? `<div class="hr"></div><button class="kv pln" data-a="go|costs"><div><b>${left.length} ${left.length === 1 ? "item has" : "items have"} no cost yet</b><small>Add ${left.length === 1 ? "it" : "them"} and the total is complete</small></div><span class="pl wn">Add</span></button>` : "") + (one ? `<div class="hr"></div>${dayWho(w, ks)}` : "") + `</div>` +
      (why.length ? `<h3>Why</h3><div class="cd">${why.map((c) => `<div class="kv tr"><span>${WY[c][0]}${T_.why[c][2] ? `<small>${left.length ? "at least " : ""}${rs(Math.round(T_.why[c][2]))}</small>` : ""}</span><b class="${WY[c][2]}">${qty(T_.why[c])}</b></div>`).join("")}</div>` : "") +
      dayTable(w, k) +
      (L.length ? `<h3>Item by item</h3><div class="ls">${L.map((x) => { const c = own_ ? D.own.cost[x.id] : null; return `<div class="it">${pic(x.id)}<div><span class="nm">${nm(x.id)}</span>${Object.keys(WY).filter((r) => x.w[r]).map((r) => `<span class="pl ${WY[r][2] === "bdt" ? "bd" : r === "asked" ? "wn" : ""}">${x.w[r]} ${WY[r][1]}</span>`).join("")}</div><div class="qn">${x.q}${half(x.id) ? `<small>${unit(x.id, x.q)}</small>` : ""}${own_ ? `<small>${c == null ? "no cost" : rs(Math.round(x.q * c))}</small>` : ""}</div></div>`; }).join("")}</div>` : "") +
      (no.length ? `<p class="ex" style="margin:10px 2px 0">Not written down, so not in these numbers: ${no.join("; ")}.</p>` : "") +
      (own_ ? `<button class="ln" data-a="go|costs"><span>Your cost of each item</span><span>›</span></button>` : "") +
      (eb() && sees() ? `<button class="ln" data-a="go|report"><span>Week report: what was out of stock, and why</span><span>›</span></button>` : "") +
      `<button class="ln" data-a="more|whow"><span>How this is counted</span><span>⌄</span></button>` + (S.more === "whow" ? `<div class="cd" style="margin-top:8px"><small class="ft2" style="margin:0">Every morning each kitchen takes off the shelf what is past its day and marks it as thrown. It counts on that morning: a piece whose last day was Saturday is in Sunday's number. What came damaged counts on the day it came, as the kitchen wrote it.<br><br>The reason: we look up the delivery a piece came with. Up to the number on our list it is "sent as asked, not sold"; above it, "sent more than we asked". "More than came": the kitchen wrote more than that delivery had, so the number may be a miscount.${own_ ? "<br><br>Cost is what one piece, or one 100 g tub, costs you to make. Only you and our founders see it." : ""}</small></div>` : "");
  },
  costs() {
    if (!D.own) return `<div class="cd">Only EB's owner sees this.</div>`; if (busy("cost", "cost")) return `<div class="cd">Saving…</div>`;
    const thrown_ = {}; waste().forEach((w) => wasteLines(w, "ALL").forEach((x) => { thrown_[x.id] = 1; }));
    const all = foods().concat((D.more || []).map((x) => x[0]).filter((id) => IT[id].g !== "packaging" && thrown_[id])), has = (id) => D.own.cost[id] != null;
    const line = (id) => `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span><span class="why">${half(id) ? "one 100 g tub" : "one piece"}</span></div><div class="rp"><span>₹</span><input type="text" inputmode="decimal" maxlength="7" data-c="${id}" value="${F.cost[id] !== undefined ? (F.cost[id] == null ? "" : F.cost[id]) : has(id) ? D.own.cost[id] : ""}" placeholder="–" aria-label="Cost of ${nm(id)} in rupees"></div></div>`;
    const A = all.filter((id) => !has(id) && thrown_[id]), B = all.filter((id) => !has(id) && !thrown_[id]), C = all.filter(has);
    return `<p class="ex" style="margin:0 2px 4px">What one costs you to make, in rupees. Only you and our founders see this page.</p>` + [["Thrown, and no cost yet", A], ["No cost yet", B], ["From your costing", C]].map(([h, a]) => a.length ? `<h3>${h}</h3><div class="ls">${a.map(line).join("")}</div>` : "").join("");
  },
  week() {
    const w = D.week[S.k] || {}, v = (x) => x == null ? "–" : x, a = Object.keys(w).filter((i) => IT[i]).sort((x, y) => (w[y][2] || 0) - (w[x][2] || 0) || (w[y][1] || 0) - (w[x][1] || 0));
    return two("kit", S.k) + `<p class="ex" style="margin-top:0">The last 7 full days. – means nobody recorded it.</p>` + (a.length ? `<div class="ls" style="margin-top:8px">${a.map((i) => `<div class="it">${pic(i)}<div><span class="nm">${nm(i)}</span><span class="why">sent ${v(w[i][0])}, sold ${v(w[i][1])}</span></div>${w[i][2] ? `<span class="pl wn">${w[i][2]} thrown</span>` : w[i][2] === 0 ? `<span class="pl ok">none thrown</span>` : `<span class="pl">thrown –</span>`}</div>`).join("")}</div>` : `<div class="cd" style="margin-top:8px">Nothing recorded yet.</div>`);
  },
  fix() {
    const k = S.k, q = S.q.trim().toLowerCase(), c = fx(k), d = fxd(k), L = log_(k);
    if (busy("fix", k)) return `<div class="cd">${t("Being saved…", "Save हो रहा है…")}</div>`;
    const boxed = (id, r) => `<div class="bx">${r.map((x, j) => `<div class="bxr ${S.tried && !x[0] ? "ask" : ""}">${r.length > 1 || x[1] > 1 || half(id) ? `<div class="rw"><span>${t("How many have this date?", "इस तारीख के कितने हैं?")}</span>${step("dtq", id + "~" + j, x[1])}</div>` : ""}${days("dtd", id + "~" + j, x[0], "", 1)}</div>`).join("")}${sum(r.map((x) => x[1])) < n(k, id) ? `<p class="ex">${t(`${round(n(k, id) - sum(r.map((x) => x[1])))} more in stock by the app. Another date?`, `App में ${round(n(k, id) - sum(r.map((x) => x[1])))} और हैं। दूसरी तारीख?`)}</p>` : ""}<div class="bxb"><button class="pl" data-a="dtn|${id}">+ ${t("Another date", "दूसरी तारीख")}</button>${fxr(k)[id] ? `<button class="pl" data-a="dtx|${id}">${t("Undo", "वापस")}</button>` : ""}<button class="pl" data-a="ask|${id}">${t("Close", "बंद करें")}</button></div></div>`;
    const line = (id) => {
      const was = n(k, id), r = fxr(k)[id], open = S.open === id && cake(id), v = r ? good_(r) : c[id] == null ? was : c[id], ch = !!r || v !== was, need = !r && ch ? noDay(k, id, v) : 0, big = ch && odd(id, v), th = r ? past_(r) : 0;
      const tags = cake(id) && !open ? (r ? r.map((x) => x[0] === "past" ? `<span class="pl bd">${x[1]}: ${t("throw", "फेंकें")}</span>` : chip([x[0] || null, x[1], x[0] ? 1 : 0], 1)).join("") : row(k, id).b.map((b) => chip(b, row(k, id).b.length > 1)).join("")) : "";
      return `<div class="it ${ch ? "cg" : ""} ${S.tried && ((need > 0 && !d[id]) || (r && r.some((x) => !x[0]))) ? "ask" : ""}" id="i-${id}">${pic(id)}<div><span class="nm">${nm(id)}</span><span class="why">${ch && v !== was ? t(`was ${was}, now ${v}`, `पहले ${was}, अब ${v}`) + (th ? t(`, ${th} to throw`, `, ${th} फेंकें`) : "") : unit(id, 2) + (half(id) ? t(", half = 0.5", ", आधा = 0.5") : "")}</span>${tags}${big ? `<span class="pl wn">${t("Looks high. Check it.", "ज़्यादा लग रहा है। देखें।")}</span>` : ""}</div>${r || open ? `<div class="qn">${v}</div>` : step("fix", id, v, "", big)}${need > 0 && !open ? days("fxd", id, d[id], need === v ? "" : t(`Use-by day of the other ${need}`, `बाकी ${need} की तारीख`)) : open ? boxed(id, pcs(k, id)) : cake(id) && v + th > 0 ? `<button class="pl full" style="min-height:42px;font-weight:600" data-a="ask|${id}">${t("Write the date on the box", "Box की तारीख लिखें")}</button>` : ""}</div>`;
    };
    const told = ([, , who, id, was, now_, , ds, th], i) => `<div class="kv fxl"><span>${nm(id)}: ${was === now_ && ds ? t("dates", "तारीख") : `${was} → <strong>${now_}</strong>`}<br>${ds ? ds.map((x) => `<span class="pl">${x[1]}: ${dn(x[0])}</span>`).join("") : ""}${th ? `<span class="pl bd">${th}: ${t("past, thrown", "पुराना, फेंका")}</span>` : ""}</span><small>${esc(who)}, ${when_(L[i])}</small></div>`;
    const hit = (id) => !q || IT[id].n.toLowerCase().indexOf(q) >= 0, part = (a) => (g) => { const x = ids(g[0]).filter((id) => hit(id) && a(id)); return x.length ? `<h3>${g[1]}</h3><div class="ls">${x.map(line).join("")}</div>` : ""; }, ft = S.ft || "food";
    const here = (id) => n(k, id) > 0 || fx(k)[id] != null || !!fxr(k)[id], none = foods().filter((id) => !here(id));
    const body = q ? FOOD.concat([GR[6]]).map(part(() => true)).join("") : ft === "packaging" ? part(() => true)(GR[6]) : FOOD.map(part(here)).join("") + (none.length ? `<button class="ln" data-a="more|none"><span>${t("None in stock", "Stock में नहीं")} (${none.length})</span><span>${S.more === "none" ? "⌃" : "⌄"}</span></button>${S.more === "none" ? FOOD.map(part((id) => !here(id))).join("") : ""}` : "");
    return seg([["food", t("Cakes and fillings", "Cake और filling")], ["packaging", "Packaging"]], ft, "ft") + `<p class="ex" style="margin:0 2px 8px">${t("Change only what is wrong. The rest stays as it is.", "सिर्फ़ वही बदलें जो गलत है। बाकी वैसा ही रहेगा।")}</p>` + (L.length ? `<button class="ln" data-a="more|fixes"><span>${t("Last changes", "पिछले बदलाव")}: ${nm(L[0][3])}, ${esc(L[0][2])} ${when_(L[0])}</span><span>⌄</span></button>${S.more === "fixes" ? `<div class="cd" style="margin:8px 0">${L.slice(0, 12).map(told).join("")}</div>` : ""}` : "") +
      `<input class="sr" style="margin-top:10px" type="search" id="find" aria-label="${t("Find an item", "Item खोजें")}" placeholder="${t("Find an item", "Item खोजें")}" value="${esc(S.q)}">` + (body || `<p class="ex">${t("No item with this name.", "इस नाम का item नहीं है।")}</p>`);
  },
  count() {
    if (busy("count", S.k)) return `<div class="cd">${t("Your count is being saved. You can go on with something else.", "आपका count save हो रहा है। आप कुछ और कर सकते हैं।")}</div>`;
    const k = S.k, c = cnt(k), u = ubs(k), groups = FOOD.concat(S.pack || packs() ? [GR[6]] : []);
    const line = (id) => { const v = c[id], need = v > 0 ? round(v - Math.min(v, sum(row(k, id).b.filter((b) => b[2]).map((b) => b[1])))) : 0; return `<div class="it ${S.tried && v == null && (IT[id].g !== "packaging" || packs()) ? "ask" : ""}">${pic(id)}<div><span class="nm">${nm(id)}</span>${IT[id].u === "tub" ? `<span class="why">${t("tubs, half = 0.5", "tub, आधा = 0.5")}</span>` : IT[id].u !== "piece" ? `<span class="why">${unit(id, 2)}</span>` : ""}${odd(id, v) ? `<span class="pl wn">${t("Looks high. Check it.", "ज़्यादा लग रहा है। देखें।")}</span>` : ""}</div>${step("cnt", id, v, "", odd(id, v))}${need > 0 && IT[id].l ? days("cub", id, u[id], need === v ? (v > 1 ? t("Earliest use-by day on the boxes", "Box पर सबसे पहली तारीख") : "") : t(`Use-by day of the other ${need}`, `बाकी ${need} की तारीख`)) : ""}</div>`; };
    return fixLine(1) + `<p class="ex" style="margin:8px 2px 2px">${t("Count only good pieces. Leave out what is past its date.", "सिर्फ़ अच्छा माल गिनें, पुराना नहीं।")}</p>` + groups.map(([g, l]) => { const a = ids(g), left = a.filter((i) => c[i] == null).length; return `<h3>${l}</h3><div class="ls">${a.map(line).join("")}</div>${left ? btn(`rest|${g}`, left === a.length ? t("None of these here: all 0", "इनमें से कुछ नहीं: सब 0") : t(`The other ${left} are 0`, `बाकी ${left} सब 0`), "gh").replace('class="bt', 'style="margin-top:8px" class="bt') : ""}`; }).join("") +
      (S.pack || packs() ? "" : `<button class="ln" data-a="pack"><span>${t("Count packaging too", "Packaging भी गिनें")}</span><span>⌄</span></button>`);
  },
  off() {
    const k = S.k, q = S.q.trim().toLowerCase(), all = foods().filter((id) => D.sw[k][id] && (!q || IT[id].n.toLowerCase().indexOf(q) >= 0)), o = (id) => off(k, id);
    const red = (a, b) => `<br><u>${t(a, b)}</u>`;
    const word = (id) => { const x = o(id), b = (x && x.open) || [];
      if (x && x.s === "wait") return t("Going off, 1 to 2 minutes", "बंद हो रहा है, 1-2 मिनट"); if (x && x.s === "on") return x.why === "again" ? t("Not all back on yet. Trying again.", "सब चालू नहीं हुआ। फिर कोशिश हो रही है।") : t("Coming back on", "चालू हो रहा है");
      if (x && x.s === "fail") return `<u>${t("Did not work. Please do it in the Petpooja app.", "नहीं हुआ। Petpooja app में करें।")}</u>`;
      if (isOff(k, id)) return (x.s === "was" ? t("Was off already", "पहले से बंद था") : t(`Off${x.until ? " until " + x.until : ""}`, `${x.until ? x.until + " तक " : ""}बंद`)) + (x.why === "slip" ? red("It may be on sale again. Check the Petpooja app.", "शायद फिर चालू है। Petpooja app देखें।") : x.why === "part" ? red(`Still on: ${esc((x.bad || []).join(", "))}. Switch off in the Petpooja app.`, `अभी चालू: ${esc((x.bad || []).join(", "))}। Petpooja app में बंद करें।`) : "") + (b.length ? `<br><span class="pl wn">${esc(b.join(", "))}: ${t("can still be ordered", "अभी भी order हो सकता है")}</span>` : "");
      return n(k, id) ? `${n(k, id)} ${t("in stock", "stock में")}` : `<u>${t("0 left, not switched off", "0 है, बंद नहीं किया")}</u>`; };
    const line = (id) => { const x = o(id), run = x && (x.s === "wait" || x.s === "on"); return `<div class="it">${pic(id)}<div><span class="nm">${nm(id)}</span><span class="why">${word(id)}</span></div>${run ? `<span class="pl wn">…</span>` : `<button class="tg" role="switch" aria-checked="${!isOff(k, id)}" aria-label="${nm(id)}" data-a="flip|${id}"></button>`}</div>`; };
    const O = all.filter((id) => o(id) && o(id).s !== "fail"), R = all.filter((id) => O.indexOf(id) < 0), Z = R.filter((id) => !n(k, id)), Y = R.filter((id) => n(k, id));
    return `<input class="sr" type="search" id="find" aria-label="${t("Find an item", "Item खोजें")}" placeholder="${t("Find an item", "Item खोजें")}" value="${esc(S.q)}"><div id="found">` + [[t("Finished, not switched off", "खत्म, पर बंद नहीं किया"), Z], [t("Off now", "अभी बंद"), O], [t("In stock", "Stock में"), Y]].map(([l, a]) => a.length ? `<h3>${l} (${a.length})</h3><div class="ls">${a.map(line).join("")}</div>` : "").join("") + (all.length ? "" : `<p class="ex">${t("No item with this name.", "इस नाम का item नहीं है।")}</p>`) + "</div>";
  },
  came() {
    const s = cur(); if (!s) return `<div class="cd">${t("This delivery is already marked.", "यह सामान पहले ही लिख दिया गया है।")}</div>`;
    const g = got(s), mine = isOwn(s), more = Object.keys(g).filter((id) => IT[id] && !s.lines.some((l) => l[0] === id));
    const head = !mine && !s.typed ? "" : s.typed ? t("Filled from the list you typed in the group. Please check every number.", "Group में लिखी आपकी list से भरा है। हर number देख लें।") : t("EB did not mark what it sent. These are the numbers we asked for: write what really came.", "EB ने नहीं लिखा कि क्या भेजा। ये हमारे माँगे हुए number हैं: जो सच में आया वही लिखें।");
    const ty = !mine && s.typed, no = (mine ? s.unread : ty ? ty.unread : null) || [];
    const bad = no.length ? `<p class="ex" style="margin:0 2px 8px"><u>${t("Not read, please add below: ", "नहीं पढ़ पाया, नीचे जोड़ें: ")}${esc(no.join(", "))}</u></p>` : "";
    const rest = D.items.filter((x) => !(x[0] in g)), plus = `<h3>${t("Something else came?", "और कुछ आया?")}</h3>${more.length ? `<div class="ls">${more.map((id) => `<div class="it sp cg">${pic(id)}<span class="nm">${nm(id)}</span><div></div>${step("got", id, g[id][0], t("not in the list", "list में नहीं था"))}</div>`).join("")}</div>` : ""}<select class="sr" data-d="addGot" aria-label="${t("Add an item", "Item जोड़ें")}"><option value="">${t("+ Add an item", "+ Item जोड़ें")}</option>${rest.map((x) => `<option value="${x[0]}">${esc(x[1])}</option>`).join("")}</select>`;
    if (mine) return `<p class="ex" style="margin:0 2px 8px">${head}</p>${bad}<div class="ls">${sentLines(s).map((l) => `<div class="it sp ${g[l.id][0] !== l.q ? "cg" : ""}">${pic(l.id)}<span class="nm">${nm(l.id)}</span><div>${l.ub ? `<span class="pl">${t("use by " + dn(l.ub), dn(l.ub) + " तक")}</span>` : ""}</div>${step("got", l.id, g[l.id][0], `${s.typed ? t("you wrote", "आपने लिखा") : t("we asked", "हमने माँगा")} ${l.q}`)}</div>`).join("")}</div>${plus}`;
    return `<p class="ex" style="margin:0 2px 8px">${ty ? head : s.quick ? t(`It left EB ${s.day === D.today ? "at " + s.at : "on " + dn(s.day)}. These are the numbers we asked for: change every one that is different.`, `EB से ${s.day === D.today ? s.at + " पर" : dn(s.day) + " को"} निकला। ये हमारे माँगे हुए number हैं: जो अलग आया उसे बदलें।`) : t(`EB sent this ${s.day === D.today ? "at " + s.at : "on " + dn(s.day)}. Change only what is different.`, `EB ने ${s.day === D.today ? s.at + " पर" : dn(s.day) + " को"} भेजा। जो अलग है वही बदलें।`)}</p>${bad}<div class="ls">${sentLines(s).map((l) => { const [q, d] = g[l.id], m = round(l.q - q - d); return `<div class="it sp ${q !== l.q || d ? "cg" : ""}">${pic(l.id)}<span class="nm">${nm(l.id)}</span><div>${l.ub ? `<span class="pl">${t("use by " + dn(l.ub), dn(l.ub) + " तक")}</span>` : ""}${m > 0 ? `<span class="pl bd">${m} ${t("missing", "कम")}</span>` : m < 0 ? `<span class="pl wn">${-m} ${t("extra", "ज़्यादा")}</span>` : ""}${d ? `<span class="pl bd">${d} ${t("damaged", "खराब")}</span>` : ""}</div>${step("got", l.id, q, `${s.quick ? t("we asked", "हमने माँगा") : t("sent", "भेजा")} ${l.q}`)}${q < l.q ? `<div class="tb full" style="margin:2px 0 0"><button data-a="dmg|${l.id}|0" aria-pressed="${!d}">${t("Did not come", "आया नहीं")}</button><button data-a="dmg|${l.id}|1" aria-pressed="${!!d}">${t("Came damaged", "खराब आया")}</button></div>${d && l.q - q > (half(l.id) ? 0.5 : 1) ? `<div class="full dm">${step("dm", l.id, d, t("came damaged", "खराब आया"))}</div>` : ""}` : ""}</div>`; }).join("")}</div>${plus}`;
  },
  diff() {
    const d = dcur(); if (!d) return `<div class="cd">Nothing to answer. Thank you.</div>`; const a = dif(d);
    return `<p class="ex" style="margin:0 2px 8px">${KN[d.k]}, ${full(d.day)}: these numbers are not the same. How many did you really send?</p><div class="ls">${d.lines.map(([id, m, c]) => { const v = a[id], o = !!a["~" + id], b = (x, l) => `<button data-a="dfq|${id}|${x}" aria-pressed="${!o && v === x}">${l}</button>`;
      return `<div class="it ${S.tried && v == null ? "ask" : ""}">${pic(id)}<div><span class="nm">${nm(id)}</span><span class="why">${m ? `${d.quick ? "On the list" : "You marked"}: ${many(m, id)}` : d.quick ? "Not on the list" : "You did not mark it"}. ${KN[d.k]} got: ${c ? many(c, id) : "none"}</span></div>${o ? step("dfn", id, v) : ""}<div class="tb full n3" style="margin:2px 0 0">${b(m, m ? `Sent ${m}` : "Sent none")}${b(c, c ? `Sent ${c}` : "Sent none")}<button data-a="dfo|${id}" aria-pressed="${o}">Other</button></div></div>`; }).join("")}</div>`;
  },
  // the number is the kitchen's own: ours is not shown and nothing is filled in (27 Dec 2026: in 49 lines nobody had ever changed ours, the page did not let them)
  shelf() {
    const w = D.shelf[S.k]; if (!w) return `<div class="cd">${t("Nothing to take off.", "हटाने को कुछ नहीं।")}</div>`;
    const a = F.keep[w.id] || {}, plus = Object.keys(a).filter((x) => x[0] === "+" && IT[x.slice(1)]);
    return `<p class="ex" style="margin:0 2px 8px">${t("Look at the date on each box. Count what you throw and write that number. None there? Write 0.", "हर box की तारीख देखें। जितना फेंका उतना गिनकर लिखें। कुछ नहीं था तो 0 लिखें।")}</p><div class="ls">${w.lines.map(([id, kind, , ub]) => { const key = id + "~" + kind, v = a[key], good = typeof v === "string" && v !== "x";
      return `<div class="it sp ${S.tried && !shelfOk(v) ? "ask" : ""}">${pic(id)}<span class="nm">${nm(id)}</span><div><span class="why">${kind === "opened" ? t("opened tub, 5 days over", "खुला tub, 5 दिन पूरे") : kind === "check" ? t("may be past, about", "शायद पुराना, लगभग") + " " + (ub ? dn(ub) : "?") : `<u>${t("past its day", "तारीख निकल गई")}${ub ? ", " + dn(ub) : ""}</u>`}</span></div>${good ? "" : step("thr", key, typeof v === "number" ? v : null, half(id) ? t("tubs thrown", "tub फेंके") : t("thrown", "फेंके"))}<div class="full" style="margin-top:4px"><button class="pl ${good ? "ok" : ""}" data-a="shf|${key}|${good ? "" : "k"}">${good ? t("✓ Still good. Change", "✓ अच्छा है। बदलें") : t("Still good? Tap here", "अभी अच्छा है? यहाँ दबाएँ")}</button></div>${good ? days("shf", key, v === "k" ? "" : v) : ""}</div>`; }).join("")}</div>` +
      `<h3>${t("Threw something else?", "और कुछ फेंका?")}</h3>` + (plus.length ? `<div class="ls">${plus.map((x) => { const id = x.slice(1), [q, why] = a[x]; return `<div class="it sp ${S.tried && !(q > 0 && why) ? "ask" : ""}">${pic(id)}<span class="nm">${nm(id)}</span><div><button class="pl" data-a="plusOff|${id}">${t("Take out", "हटाएँ")}</button></div>${step("plus", id, q, half(id) ? t("tubs", "tub") : "")}<div class="tb n3 full" style="margin:4px 0 0">${[["dropped", "Dropped", "गिर गया"], ["smell", "Spoiled", "खराब था"], ["complaint", "Complaint", "शिकायत"]].map(([c, en, hi]) => `<button data-a="plusWhy|${id}|${c}" aria-pressed="${why === c}">${t(en, hi)}</button>`).join("")}</div></div>`; }).join("")}</div>` : "") +
      `<select class="sr" data-d="addPlus" aria-label="${t("Add an item", "Item जोड़ें")}" style="margin-top:8px"><option value="">${t("+ Dropped, spoiled or sent back", "+ गिरा, खराब हुआ या वापस आया")}</option>${foods().filter((id) => !a["+" + id]).map((id) => `<option value="${id}">${nm(id)}</option>`).join("")}</select>`;
  }
};
const wqty = (w) => qty((({ p, t: b }) => [p, b])(wasteSum(wasteLines(w, "ALL"))));
function ebHome() {
  const L = D.list, day = todaySends(), open = toSend(), cur = L && L.day === D.today;
  const st = (s) => s.own ? `<span class="pl ok">Came ${esc(s.got_at)}</span>` : busy("sent", (L ? L.id : "") + s.k) ? `<span class="pl wn">Sending…</span>` : s.status === "sent" ? `<span class="pl ${s.late ? "wn" : ""}">${s.late ? "Not come yet" : "On the way"}</span>` : s.status === "received" ? (Object.keys(s.got).length ? `<span class="pl wn">${other(s) ? `${other(s)} different` : "Boxes different"}</span>` : `<span class="pl ok">All came ${esc(s.got_at)}</span>`) : `<span class="pl">Not confirmed</span>`;
  const row = (k, right) => `<div class="kv"><div><b>${KN[k]}</b><small>${pieces(lines(k))}</small></div>${right}</div>`, hr = '<div class="hr"></div>';
  let top = ccHome();
  if (diffs().length) top += `<h3>Please answer</h3>${diffs().map((d) => `<div class="cd kv now"><div><b>${KN[d.k]} got different numbers</b><small>${d.lines.length} ${d.lines.length === 1 ? "item" : "items"}, ${full(d.day)}</small></div>${btn("goDiff|" + d.id, "Open", "sm")}</div>`).join("")}`;
  if (open.length) top += `<h3>Fill today's list</h3><div class="cd now">${open.map((k) => row(k, btn(`go|send|${k}`, "Fill", "sm"))).join(hr)}<small class="ft2">Tap Sent only when the vehicle really leaves.</small></div>`;
  if (day.length) top += `<h3>Sent today</h3><div class="cd">${day.map((s) => `<button class="kv pln" data-a="go|send|${s.k}"><div><b>${KN[s.k]}${s.own ? "" : `, ${esc(s.at)}`}</b><small>${pieces(sentLines(s))}</small></div>${st(s)}</button>`).join(hr)}</div>`;
  if (!L) top += `<h3>What we need</h3><div class="cd">No list yet. It comes every night at 22:00.</div>`;
  else if (!cur) top += `<h3>What we need on ${full(L.day)}</h3><div class="cd">${KS.map((k) => row(k, `<span class="pl">by ${esc(D.reach[k])}</span>`)).join(hr)}<div class="gap"></div>${btn("go|send", "See the list", "gh")}</div>`;
  const R = sees() && (D.report.weeks[D.report.show || 0] || D.report.weeks[0]), r = R && R.k.ALL;
  return top + (r && r.out != null ? `<h3>${wkName(R)}</h3><button class="cd kv" data-a="go|report"><span><b>${r.out}% of the menu out of stock</b><small>${r.md ? `At least ${rs(r.missed[1])} of sales missed` : "See why, and what was thrown"}</small></span><span>›</span></button>` : "") +
    (waste().length ? `<h3>Wastage</h3><button class="cd kv" data-a="go|waste"><span><b>${wdays().length ? `${dayName(wdays()[wdNow()].d)}: ${wqty(wdays()[wdNow()]) || (KS.every((k) => ["open", "never", ""].indexOf(wdays()[wdNow()].k[k].s) >= 0) ? "not written" : "nothing")}` : wqty(waste()[0]) || "Nothing thrown"}</b><small>${wdays().length ? `Last 7 days: ${wqty(waste()[0]) || "nothing"}` : `${waste()[0].n}, item by item, with the reason`}</small></span><span>›</span></button>` : "") +
    (ccE() ? (({ x, n: n_ }) => `<h3>Taste and quality</h3><button class="cd kv" data-a="go|taste"><span><b>${n_ ? `${r2(100 * x / n_)} complaints per 100 orders` : "No number yet"}</b><small>${n_ ? `${x} in ${n_} orders this month` : "What customers write"}</small></span><span>›</span></button>`)(tasteTotal(ccE())) : "") +
    (D.ask ? `<button class="ln" data-a="quiz"><span>${D.ask === 1 ? "1 short question" : `${D.ask} short questions`} for you</span><span>›</span></button>` : "") +
    `<h3>Stock now</h3>${KS.map((k) => `<button class="cd" data-a="go|stock|${k}|in"><span class="kv" style="margin-bottom:9px"><b>${KN[k]}</b><small>${counted(k)} ›</small></span><span class="tri">${tri(k)}</span></button>`).join("")}`;
}
// the count is asked for once a week (Sunday; Monday when Sunday had none), food and packaging together; the app has the stock itself
const countDue = (k) => !D.count_due || D.count_due[k], packs = () => (D.count_due ? D.count_due[S.k] : D.pack);
function kHome() {
  const k = S.k, s = openSends(k)[0], w = D.shelf[k], N = [], c = Object.keys(cnt(k)).length, today = D.stock[k].counted_day === D.today, o = offCount(k), bad = Object.keys(D.off[k]).filter((id) => IT[id] && off(k, id).s === "fail");
  if (bad.length) N.push([t(`Not switched off: ${bad.map(nm).join(", ")}`, `बंद नहीं हुआ: ${bad.map(nm).join(", ")}`), t("Please do it in the Petpooja app.", "Petpooja app में करें।"), "off"]);
  if (w) N.push([t("Take old pieces off the shelf", "पुराना माल shelf से हटाएँ"), t(`${w.lines.length} items to check`, `${w.lines.length} item देखें`), "shelf"]);
  const o0 = s ? null : own(k), dueIn = o0 && D.hm >= (D.reach[k] || "14:00");
  if (s) N.push([t("Has EB's stock come?", "EB का माल आया?"), s.typed ? t("Your list is filled in. Check and save.", "आपकी list भर दी है। देखकर save करें।") : pieces(sentLines(s)), "came"]);
  else if (o0 && (o0.typed || (dueIn && !o0.late))) N.push([t("What came from EB?", "EB से क्या आया?"), o0.typed ? t("Your list is filled in. Check and save.", "आपकी list भर दी है। देखकर save करें।") : t("Write it when it comes.", "माल आते ही लिखें।"), "came"]);
  const told = ccTold(k);
  return (N.length || told ? `<h3>${t("Needs you now", "अभी करना है")}</h3>${told}${N.map(([a, b, p]) => `<div class="cd kv now"><div><b>${a}</b><small>${b}</small></div>${btn("go|" + p, t("Open", "खोलें"), "sm")}</div>`).join("")}` : "") + ccHome() +
    `<h3>${t("Daily work", "रोज़ का काम")}</h3><div class="big"><button data-a="go|count"><i>${ico("count")}</i><b>${t("Count stock", "Stock गिनें")}</b><small>${busy("count", k) ? t("Saving…", "Save हो रहा है…") : c ? t("Half filled, go on", "आधा भरा है, पूरा करें") : today ? t("Done today", "आज हो गया") : countDue(k) ? t("Today by ", "आज ") + esc(D.count_by) + t("", " तक") : t("Once a week, on Sunday", "हफ़्ते में एक बार, रविवार को")}</small></button><button data-a="go|off"><i class="r">${ico("power")}</i><b>Item off / on</b><small>${o ? t(`${o} off now`, `अभी ${o} बंद`) : t("Nothing is off", "कुछ बंद नहीं")}</small></button></div>
    ${fixLine()}${o0 && !N.some((x) => x[2] === "came") ? `<button class="ln" data-a="go|came"><span>${t("What came from EB?", "EB से क्या आया?")}</span><span>›</span></button>` : ""}<h3>${t("Stock now", "अभी का stock")}</h3><button class="cd" data-a="go|stock|${k}|in"><span class="tri">${tri(k)}</span></button>`;
}
const odd = (id, v) => { if (v == null) return false; const now = n(S.k, id), cap = { piece: IT[id].g === "packaging" ? 500 : 40, tub: 20, packet: 40, roll: 20 }[IT[id].u] || 40; return v > cap || (now > 0 && v > 3 * now && v - now >= 5 && IT[id].g !== "packaging"); };

const fixLine = (ask) => `<button class="ln" data-a="go|fix"><span>${ask ? t("Only one item, a date, or packaging? Here", "सिर्फ़ एक item, तारीख या packaging? यहाँ") : t("Change one item, a date or packaging", "एक item, तारीख या packaging बदलें")}</span><span>›</span></button>`;

// ---- what stands under a page instead of the menu
const FOOT = {
  cc1() { const c = ccBy(S.sid); if (!c) return ""; return (S.err ? `<p class="bad">${S.err}</p>` : "") + btn("ccSave", t("Save", "Save करें"), "", waiting()); },
  costs() { if (!D.own || busy("cost", "cost")) return ""; const c = Object.keys(F.cost).length; return `<p class="${S.err ? "bad" : ""}">${S.err || (c ? `${c} changed` : "Type a cost, then save")}</p>${btn("saveCost", "Save costs", "", waiting() || !c)}`; },
  send() {
    const L = D.list, k = S.k; if (!L || sentTo(k).length) return ""; if (busy("sent", L.id + k)) return `<p>Saving…</p>`;
    if (!isToday()) return `<p>Nothing to fill now. On ${full(L.day)}, tap Sent when it leaves.</p>`;
    if (S.sure === "sent" + k) return `<p>Has the vehicle really left EB? ${KN[k]} is told now, and in an hour we ask if it has come.</p>${btn("sent", "Yes, it has left", "", waiting())}${btn("notYet", "Not yet", "gh")}`;
    const e = lines(k).filter((x) => x.q !== x.asked).length; return btn("sent", `Sent: the vehicle leaves for ${KN[k]} now${e ? `, ${e} changed` : ""}`, "", waiting());
  },
  count() { if (busy("count", S.k)) return ""; const a = foods().concat(packs() ? ids("packaging") : []), c = cnt(S.k), f = a.filter((i) => c[i] != null).length; return `<p class="${S.err ? "bad" : ""}">${S.err || `${f} ${t("of", "/")} ${a.length} ${t("filled", "भरे")}`}</p>${btn("saveCount", t("Save count", "Count save करें"), "", waiting())}`; },
  fix() { if (busy("fix", S.k)) return ""; const c = chg(S.k).length; return `<p class="${S.err ? "bad" : ""}">${S.err || (c ? t(`${c} changed. Saved with your name and the time.`, `${c} बदले। आपके नाम और समय के साथ save होगा।`) : t("Nothing changed yet", "अभी कुछ नहीं बदला"))}</p>${btn("saveFix", c > 1 ? t(`Save ${c} changes`, `${c} बदलाव save करें`) : t("Save the change", "बदलाव save करें"), "", waiting() || !c)}`; },
  came() { const s = cur(); if (!s) return ""; const g = got(s);
    if (isOwn(s)) { const c = Object.keys(g).filter((id) => IT[id] && g[id][0] > 0).length; return btn("saveCame", t(`Save, ${c} ${c === 1 ? "item" : "items"} came`, `Save करें, ${c} item आए`), "", waiting() || !c) + (s.late ? "" : btn("late", t("Not come yet", "अभी नहीं आया"), "gh", waiting())); }
    const x = Object.keys(g).filter((id) => IT[id] && g[id][0] > 0 && !s.lines.some((l) => l[0] === id)).length, d = x + s.lines.filter(([id, q]) => g[id][0] !== q || g[id][1]).length; return btn("saveCame", d ? t(`Save, ${d} different`, `Save करें, ${d} अलग`) : t("All came", "सब आ गया"), "", waiting()) + (s.late || d ? "" : btn("late", t("Not come yet", "अभी नहीं आया"), "gh", waiting())); },
  diff() { const d = dcur(); if (!d) return ""; const a = dif(d), f = d.lines.filter((l) => a[l[0]] != null).length; return `<p class="${S.err ? "bad" : ""}">${S.err || `${f} of ${d.lines.length} answered`}</p>${btn("saveDiff", "Save", "", waiting())}`; },
  shelf() { const w = D.shelf[S.k]; if (!w) return ""; const a = F.keep[w.id] || {}, f = w.lines.filter((l) => shelfOk(a[l[0] + "~" + l[1]])).length; return `<p class="${S.err ? "bad" : ""}">${S.err || `${f} ${t("of", "/")} ${w.lines.length} ${t("checked", "देखे")}`}</p>${btn("saveShelf", t("Save", "Save करें"), "", waiting())}`; }
};

function sheet() {
  const x = S.sheet, k = S.k, no = btn("close", t("No", "नहीं"), "gh"), warn = (b) => !b.length ? "" : D.follow ? `<p class="box">${t("These boxes cannot be made without it, so they go off too: ", "इनके बिना ये box नहीं बनेंगे, ये भी बंद होंगे: ")}<b>${esc(b.join(", "))}</b></p>` : `<p class="box"><b>${esc(b.join(", "))}</b> ${t("can still be ordered after this. Check it in the Petpooja app.", "इसके बाद भी order हो सकता है। Petpooja app में देखें।")}</p>`;
  const fresh = (l) => { const now = boxes(k); return boxes(k, l).filter((b) => now.indexOf(b) < 0); };
  if (x.k === "off") { const w = D.sw[k][x.ids[0]], m = [w[0] ? `${w[0]} ${w[0] === 1 ? "dish" : t("dishes", "dish")}` : "", w[1] ? `${w[1]} ${w[1] === 1 ? "extra" : t("extras", "extra")}` : ""].filter(Boolean).join(t(" and ", " और ")); return `<h4>${t(`Switch off ${nm(x.ids[0])}?`, `${nm(x.ids[0])} बंद करें?`)}</h4><p>${D.auto ? t(`${m} stop at ${KN[k]} on ${esc(D.apps[k])} until it comes.`, `${KN[k]} में ${esc(D.apps[k])} पर ${m} बंद, जब तक यह न आए।`) : t(`${m} stop at ${KN[k]} on ${esc(D.apps[k])} for 24 hours. Then we ask if it has come.`, `${KN[k]} में ${esc(D.apps[k])} पर ${m} 24 घंटे बंद। फिर हम पूछेंगे, आया क्या।`)}</p>${warn(fresh(x.ids))}${btn("off", t("Yes, switch off", "हाँ, बंद करें"))}${no}`; }
  if (x.k === "on") return `<h4>${t(`Switch ${nm(x.ids[0])} back on?`, `${nm(x.ids[0])} फिर चालू करें?`)}</h4><p>${t(`It goes back on sale at ${KN[k]} on the apps.`, `${KN[k]} में apps पर फिर चालू होगा।`)}</p>${btn("on", t("It has come, switch on", "आ गया, चालू करें"))}${btn("on|wrong", t("Wrong item, it was never out", "गलत item, खत्म नहीं था"), "gh")}${no}`;
  const l = x.ids; return `<h4>${t(`Switch off what is finished?`, `जो खत्म है उसे बंद करें?`)}</h4><p>${t(`${l.length} ${l.length === 1 ? "item is" : "items are"} 0 in your count and not switched off.`, `आपके count में ${l.length} item 0 हैं और बंद नहीं किए।`)}</p><ul>${l.slice(0, 6).map((i) => `<li>${nm(i)}</li>`).join("")}${l.length > 6 ? `<li>${t(`and ${l.length - 6} more`, `और ${l.length - 6}`)}</li>` : ""}</ul>${warn(fresh(l))}${btn("off", l.length === 1 ? t("Switch off", "बंद करें") : t(`Switch off all ${l.length}`, `सभी ${l.length} बंद करें`))}${btn("go|off", t("Let me choose", "मैं चुनूँगा"), "gh")}${no}`;
}

// ---- the frame
const TITLE = { taste: ["Reviews", "Reviews"], cc: ["Complaints", "Complaints"], cc1: ["Complaint", "Complaint"], waste: ["Wastage", "Wastage"], costs: ["Your costs", "Your costs"], diff: ["What you sent", "What you sent"], report: ["Week report", "Week report"], home: ["Home", "Home"], send: ["To send", "To send"], stock: ["Stock", "Stock"], week: ["Last 7 days", "7 दिन"], count: ["Count stock", "Stock गिनें"], fix: ["Number or date", "Number या तारीख"], off: ["Item off / on", "Item off / on"], came: ["EB's stock", "EB का माल"], shelf: ["Off the shelf", "Shelf से हटाएँ"] };
const strips = () => { const age = Date.now() - Date.parse(D.at), b = []; if (D.test) b.push(`<div class="strip">${t("Test: only founders see this. Nothing you tap is real.", "Test: यह सिर्फ़ founders को दिखता है। कुछ भी असली नहीं है।")}</div>`);
  if (age > 5 * 6e4) b.push(`<div class="strip bad">${t("Old numbers. The bot has been quiet since ", "पुराने number। Bot चुप है, आख़िरी बार: ")}${new Date(D.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" })}.</div>`);
  if (waiting()) b.push(`<div class="strip wait">${t("Saving. It can take a minute, you can go on.", "Save हो रहा है। 1 मिनट लग सकता है, आप आगे बढ़ें।")}</div>`); return b.join(""); };
function bar() { const e = root.querySelector("#bar"); if (e) e.innerHTML = strips(); }
function navOf() {
  const w = wdays().length || waste().length ? [["waste", "bin", "Wastage"]] : [];
  if (eb()) return [["home", "home", "Home"], ["send", "send", "To send"], ["stock", "stock", "Stock"]].concat(w, ccE() ? [["taste", "star", "Reviews"]] : sees() ? [["report", "chart", "Report"]] : []);
  return [["home", "home", "Home"], ["stock", "stock", "Stock"], ["off", "power", "Off / On"]].concat(ccs() ? [["cc", "chat", "Complaints"]] : [], FOUNDER ? w : []);
}
const TAB = { fix: "stock", cc1: "cc", costs: "waste", week: "stock", diff: "home", report: "home" };      // a page without a tab of its own stands under this one
function draw(top) {
  if (!D) return; const old = root.querySelector(".sc"), y = old && !top && old.dataset.p === S.page + S.k + S.tab ? old.scrollTop : 0, home = S.page === "home", foot = FOOT[S.page] ? FOOT[S.page]() : "";
  const nb = (a, i, l) => `<button data-a="${a}">${ico(i)}${l}</button>`, who = ["cc", "cc1", "taste"].indexOf(S.page) >= 0 ? "Zomato, Swiggy" : S.page === "waste" && !eb() ? "Both kitchens" : eb() ? "EB Team" : `${KN[S.role]} Kitchen`, nav = navOf();
  const dot = (p) => p === "home" ? (eb() && diffs().length > 0) || (!eb() && !!ccTold(S.k)) : p === "cc" ? D.cc.open.length > 0 : p === "send" ? toSend().length > 0 : p === "stock" && !eb() ? expiring(S.k).length > 0 : p === "off" && Object.keys(D.off[S.k]).some((i) => off(S.k, i).s === "fail");
  root.innerHTML = `<div class="hd">${home ? `<img src="../img/logo.png" alt="Eleven">` : nb("back", "back", t("Back", "वापस"))}<div class="t">${home ? "<small>Eleven Daily App</small>" : ""}<strong>${t(TITLE[S.page][0], TITLE[S.page][1])}</strong><em>${who}, ${S.page === "send" && D.list ? full(D.list.day) : full(D.today)}</em></div>${home ? (eb() ? "" : `<button class="lg" data-a="tongue">${LANG === "en" ? "हिंदी" : "English"}</button>`) : nb("home", "home", "Home")}</div>
    ${FOUNDER && home ? `<div class="view">${[["ELEVEN", "EB team"], ["HSR", "HSR"], ["BEL", "Bellandur"]].map(([r, l]) => `<button data-a="role|${r}" aria-pressed="${S.role === r}">${l}</button>`).join("")}</div>` : ""}<div id="bar">${strips()}</div>
    <div class="sc" data-p="${S.page + S.k + S.tab}">${P[S.page]()}</div>${foot ? `<div class="ft">${foot}</div>` : `<nav class="nv${nav.length === 5 ? " five" : nav.length === 4 ? " four" : ""}">${nav.map(([p, i, l]) => `<button data-a="${p === "home" ? "home" : "go|" + p + (p === "stock" ? "||in" : "")}" aria-selected="${p === (nav.some((x) => x[0] === S.page) ? S.page : TAB[S.page])}">${ico(i)}${l}${dot(p) ? '<i class="dot"></i>' : ""}</button>`).join("")}</nav>`}
    ${S.sheet ? `<div class="ov"><div class="sh" role="dialog" aria-modal="true">${sheet()}</div></div>` : ""}${S.toast ? `<div class="ts" role="status">${esc(S.toast)}</div>` : ""}`;
  root.querySelector(".sc").scrollTop = y;
  try { if (home && !S.sheet) tg.BackButton.hide(); else tg.BackButton.show(); } catch (e) { /* an older Telegram: the page's own Back does it */ }
}
const footer = () => { const f = root.querySelector(".ft"); if (f) f.innerHTML = FOOT[S.page](); };

// ---- taps
const clamp = (v, id, by) => { const s = half(id) ? by || 0.5 : 1; return Math.min(999, Math.max(0, Math.round(v / s) * s)); };
const SET = { dtq: (key, v) => { const [id, j] = key.split("~"), r = touch_(id); if (v) r[j][1] = v; else if (r.length > 1) r.splice(j, 1); else { delete fxr(S.k)[id]; if (n(S.k, id)) fx(S.k)[id] = 0; S.open = null; } }, fix: (id, v) => { if (v == null || v === n(S.k, id)) { delete fx(S.k)[id]; delete fxd(S.k)[id]; } else fx(S.k)[id] = v; }, cnt: (id, v) => { if (v == null) delete cnt(S.k)[id]; else cnt(S.k)[id] = v; }, snd: (id, v) => { const key = D.list.id + "|" + S.k, c = F.send[key] || (F.send[key] = {}); c[id] = Object.assign({}, c[id], { q: v == null ? 0 : Math.round(v) }); },
  got: (id, v) => { const g = got(cur()), q = asked(id), [q0, d] = g[id], all = d > 0 && round(q0 + d) >= q, rest = Math.max(0, round(q - (v || 0))); g[id] = [v || 0, all ? rest : Math.min(d, rest)]; },      // all the rest came damaged: still all of it
  dm: (id, v) => { const g = got(cur()); g[id][1] = Math.min(v || 0, Math.max(0, round(asked(id) - g[id][0]))); }, dfn: (id, v) => { dif(dcur())[id] = v; }, thr: (id, v) => { if (v == null) delete kept_()[id]; else kept_()[id] = v; }, plus: (id, v) => { kept_()["+" + id][0] = v; } };
const asked = (id) => { const ln = cur().lines.filter((l) => l[0] === id)[0]; return ln ? ln[1] : 0; };
const GET = { dtq: (key) => { const [id, j] = key.split("~"); return pcs(S.k, id)[j][1]; }, fix: (id) => { const v = fx(S.k)[id]; return v == null ? n(S.k, id) : v; }, cnt: (id) => cnt(S.k)[id], snd: (id) => lines(S.k).filter((x) => x.id === id)[0].q, got: (id) => got(cur())[id][0], dm: (id) => got(cur())[id][1], dfn: (id) => dif(dcur())[id], thr: (id) => { const v = kept_()[id]; return typeof v === "number" ? v : null; }, plus: (id) => kept_()["+" + id][0] };
function bump(a, id, d) { const v = GET[a](id), q = a === "thr" || a === "plus" ? 0.25 : 0.5, s = a !== "snd" && half(id) ? q : 1; SET[a](id, v == null ? (+d > 0 ? s : 0) : clamp(v + d * s, id, q)); S.err = ""; S.sure = ""; keep(); draw(); }
const X = {
  ccTab(x) { S.cct = x; S.more = ""; draw(1); }, ccOpen(id) { const c = ccBy(id); if (!c) return; S.sid = id; if (c.a && !F.cc[id]) F.cc[id] = { w: c.a.w, n: c.a.n }; X.go("cc1"); }, ccWho(w) { ccF(S.sid).w = w; S.err = ""; keep(); draw(); },
  ccBig(i) { const c = ccBy(S.sid), u = c && c.links && c.links[+i]; if (u) { try { tg.openLink(u); } catch (e) { window.open(u, "_blank"); } } },
  ccPic(id) { act("ccpic", id, { i: id }, null, () => { S.pic = { id, at: Date.now() }; }); },
  ccSeen(id) { act("ccseen", id, { i: id }, () => { if (D.cc && D.cc.told) D.cc.told = D.cc.told.filter((c) => c.id !== id); }); },
  ccSave() {
    const id = S.sid, f = copy(ccF(id)), n_ = f.n.trim(); if (!f.w || n_.length < 5) { S.err = !f.w ? t("Tap whose mistake it was.", "गलती किसकी थी, वह दबाएँ।") : t("Write in a few words what happened.", "कुछ शब्दों में लिखें क्या हुआ।"); return draw(); }
    act("cc", id, { i: id, w: f.w, n: n_ }, () => { if (!ccs()) return; const c = ccBy(id); if (!c) return; c.a = { w: f.w, n: n_, by: (tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name) || "", at: new Date().toISOString() }; delete c.seen; D.cc.open = D.cc.open.filter((x) => x.id !== id); D.cc.older = (D.cc.older || []).filter((x) => x.id !== id); D.cc.done = [c].concat(D.cc.done.filter((x) => x.id !== id)); }, () => { S.page = S.hist.pop() || "home"; S.err = ""; });
  },
  thr: (id, d) => bump("thr", id, d), plus: (id, d) => bump("plus", id, d), addPlus(_, id) { if (!id || !IT[id]) return; kept_()["+" + id] = [1, ""]; S.err = ""; keep(); draw(); }, plusOff(id) { delete kept_()["+" + id]; S.err = ""; keep(); draw(); }, plusWhy(id, w) { kept_()["+" + id][1] = w; S.err = ""; keep(); draw(); },
  dtq: (id, d) => bump("dtq", id, d), dtd(key, day) { const [id, j] = key.split("~"); touch_(id)[j][0] = day; keep(); draw(); },
  dtn(id) { const r = touch_(id); r.push(["", Math.max(half(id) ? 0.5 : 1, round(n(S.k, id) - sum(r.map((x) => x[1]))))]); keep(); draw(); }, dtx(id) { delete fxr(S.k)[id]; S.open = null; S.err = ""; keep(); draw(); },
  dates(id) { X.go("fix"); S.ft = "food"; S.open = id; draw(); const e = document.getElementById("i-" + id); if (e) e.scrollIntoView({ block: "center" }); }, ft(v) { S.ft = v; draw(); },
  fix: (id, d) => bump("fix", id, d), cnt: (id, d) => bump("cnt", id, d), snd: (id, d) => bump("snd", id, d), got: (id, d) => bump("got", id, d), dm: (id, d) => bump("dm", id, d), dfn: (id, d) => bump("dfn", id, d),
  goDiff(id) { S.sid = id; X.go("diff"); }, dfq(id, x) { const a = dif(dcur()); a[id] = +x; delete a["~" + id]; S.err = ""; keep(); draw(); }, dfo(id) { const a = dif(dcur()); a["~" + id] = 1; a[id] = null; keep(); draw(); },
  saveDiff() {
    const d = dcur(), a = dif(d), l = {}; d.lines.forEach(([id]) => { if (a[id] != null) l[id] = a[id]; });
    const miss = d.lines.length - Object.keys(l).length; if (miss) { S.tried = true; S.err = `${miss} still to answer.`; draw(); const e = root.querySelector(".it.ask"); if (e) e.scrollIntoView({ block: "center" }); return; }
    act("told", d.id, { sid: d.id, l }, () => { D.diff = diffs().filter((x) => x.id !== d.id); }, X.home0);
  },
  saveCost() {
    const l = {}, bad = Object.keys(F.cost).filter((id) => { const v = F.cost[id]; if (v === null) { if (D.own.cost[id] != null) l[id] = null; return false; } l[id] = v; return !(v > 0 && v <= 5000); });
    if (bad.length) { S.err = `Check the cost of ${nm(bad[0])}.`; return draw(); }
    if (!Object.keys(l).length) { F.cost = {}; keep(); return X.back(); }
    act("cost", "cost", { l }, () => { if (!D.own) return; Object.keys(l).forEach((id) => { if (l[id] == null) delete D.own.cost[id]; else D.own.cost[id] = l[id]; }); }, () => { S.page = S.hist.pop() || "home"; S.err = ""; });
  },
  go(p, k, tab) { if (p === "fix") S.ft = S.page === "stock" && S.tab === "pack" ? "packaging" : "food"; if (p !== S.page) { S.hist.push(S.page); S.q = ""; S.more = ""; } S.page = p; if (k) S.k = k; if (p === "came") { const s = openSends(S.k)[0] || own(S.k); S.sid = s ? s.id : ""; } if (tab) S.tab = tab; S.sheet = null; S.open = null; S.err = ""; S.tried = false; S.sure = ""; draw(1); },
  home() { S.page = "home"; S.hist = []; S.sheet = null; S.open = null; S.err = ""; S.tried = false; draw(1); },
  back() { if (S.sheet) { S.sheet = null; return draw(); } S.page = S.hist.pop() || "home"; S.open = null; S.err = ""; S.tried = false; draw(1); },
  close() { S.sheet = null; draw(); }, kit(k) { S.k = k; S.open = null; draw(1); }, filt(a) { S.tab = a; S.open = null; draw(); }, skip() { S.skip = !S.skip; draw(); }, pack() { S.pack = true; draw(); },
  tongue() { LANG = LANG === "en" ? "hi" : "en"; try { localStorage.setItem("eleven-app-lang", LANG); } catch (e) { /* private mode */ } draw(); },
  wk(i) { S.wk = +i; S.more = ""; draw(1); }, wd(i) { S.wd = +i; draw(); }, tp(i) { S.tp = i === "day" ? i : +i; S.more = ""; draw(1); }, rk(k) { S.rk = k; S.more = ""; draw(); }, more(x) { S.more = S.more === x ? "" : x; draw(); },
  pdf() {
    const d = pdfData(), P_ = window.ELEVEN_PDF, url = location.origin + location.pathname.replace(/app\/[^/]*$/, "") + "pdf/#" + P_.pack(d);
    const browser = () => { try { tg.openLink(url, /^android/.test(tg.platform) ? { try_browser: "chrome" } : {}); } catch (e) { window.open(url, "_blank"); } };
    if (tg.platform === "ios") {
      try { const f = new File([P_.make(d)], P_.name(d), { type: "application/pdf" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch((e) => { if (!e || e.name !== "AbortError") browser(); }); return; } } catch (e) { /* the phone's browser does it */ }
    }
    browser();
  },
  quiz() { try { tg.openTelegramLink(D.ask_url); } catch (e) { window.open(D.ask_url); } },
  role(r) { as(r); try { localStorage.setItem("eleven-app-role", r); } catch (e) { /* private mode */ } draw(1); },
  ask(id) { S.open = S.open === id ? null : id; draw(); },
  guide() { try { tg.openTelegramLink(D.guide); } catch (e) { window.open(D.guide); } },
  rest(g) { ids(g).forEach((id) => { if (cnt(S.k)[id] == null) cnt(S.k)[id] = 0; }); S.err = ""; keep(); draw(); },
  cub(id, d) { const u = ubs(S.k); u[id] = u[id] === d ? null : d; keep(); draw(); },
  addGot(_, id) { if (!id || !IT[id]) return; const g = got(cur()); if (!g[id]) g[id] = [1, 0]; keep(); draw(); },
  sub(id, d) { const key = D.list.id + "|" + S.k, c = F.send[key] || (F.send[key] = {}); c[id] = Object.assign({}, c[id], { ub: d }); S.open = null; keep(); draw(); },
  dmg(id, y) { const s = cur(), g = got(s), q = s.lines.filter((l) => l[0] === id)[0][1]; g[id][1] = +y ? round(q - g[id][0]) : 0; keep(); draw(); },
  shf(key, v) { if (v) kept_()[key] = v; else delete kept_()[key]; S.err = ""; keep(); draw(); },
  flip(id) { const x = off(S.k, id); if (x && x.s === "was") return say(t("It was off before. Check it in the Petpooja app.", "यह पहले से बंद था। Petpooja app में देखें।")); S.sheet = { k: isOff(S.k, id) ? "on" : "off", ids: [id] }; draw(); },
  sent() {
    const l = {}, k = S.k, day = D.today, hm = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    if (sentTo(k).length) return; l[k] = {}; lines(k).filter((x) => x.q > 0).forEach((x) => { l[k][x.id] = [x.q, x.ub]; });
    if (!Object.keys(l[k]).length) return say("Nothing to send: every number is 0.");
    if (S.sure !== "sent" + k) { S.sure = "sent" + k; return draw(); }
    act("sent", D.list.id + k, { l }, () => { if (!D.sends.some((s) => s.k === k && s.day === day)) D.sends.push({ id: "new-" + k, k, day, at: hm, status: "sent", lines: Object.keys(l[k]).map((i) => [i, l[k][i][0], l[k][i][1]]), late: false, got_at: null, got: {} }); }, X.home0);
  },
  notYet() { S.sure = ""; draw(); },
  home0() { S.page = "home"; S.hist = []; S.sheet = null; S.open = null; S.err = ""; S.tried = false; S.sure = ""; },
  saveCame() {
    const s0 = cur(), k = S.k, g = copy(got(s0)), l = {}, x = {}; s0.lines.forEach(([id, q]) => { if (isOwn(s0) || g[id][0] !== q || g[id][1]) l[id] = g[id]; });
    Object.keys(g).forEach((id) => { if (IT[id] && g[id][0] > 0 && !s0.lines.some((a) => a[0] === id)) x[id] = g[id][0]; });
    act("came", s0.id, { k, sid: s0.id, l, x }, () => {
      const add = (id, q, ub) => { if (!q) return; const y = D.stock[k].rows[id] || (D.stock[k].rows[id] = { n: 0, b: [] }); y.n = round(y.n + q); y.b.push([ub, q, ub ? 1 : 0]); const o = off(k, id); if (o && o.s === "off") o.s = "on"; };
      if (isOwn(s0)) { if (!own(k)) return; D.came[k] = null; s0.lines.forEach(([id, , ub]) => add(id, g[id][0], ub)); Object.keys(x).forEach((id) => add(id, x[id], null)); return; }
      Object.keys(x).forEach((id) => add(id, x[id], null)); const s = D.sends.filter((x) => x.id === s0.id)[0]; if (!s || s.status !== "sent") return; s.status = "received"; s.got = l; s.got_at = "";
      s.lines.forEach(([id, , ub]) => { const q = g[id][0]; if (!q) return; const x = D.stock[k].rows[id] || (D.stock[k].rows[id] = { n: 0, b: [] }); x.n = round(x.n + q); x.b.push([ub, q, ub ? 1 : 0]); const o = off(k, id); if (o && o.s === "off") o.s = "on"; }); }, X.home0);
  },
  late() { const id = cur().id; act("late", id, { k: S.k, sid: id }, () => { if (own(S.k) && own(S.k).id === id) own(S.k).late = true; D.sends.forEach((s) => { if (s.id === id) s.late = true; }); }, X.home0); },
  fxd(id, d) { fxd(S.k)[id] = d; S.err = ""; keep(); draw(); },
  saveFix() {
    const k = S.k, c = fx(k), d = fxd(k), rs_ = fxr(k), b_ = dts(k), a = fxs(k).filter((i) => !rs_[i]), l = {}, ub = {}, dd = {}, miss = a.filter((i) => noDay(k, i, c[i]) > 0 && !d[i]).concat(b_.filter((i) => rs_[i].some((x) => !x[0]))), o = a.filter((i) => odd(i, c[i])).concat(b_.filter((i) => odd(i, good_(rs_[i]))));
    if (!a.length && !b_.length) return; if (miss.length && b_.indexOf(miss[0]) >= 0) S.open = miss[0];
    if (miss.length) { S.tried = true; S.err = t(`Pick the date of ${nm(miss[0])}.`, `${nm(miss[0])} की तारीख चुनें।`); draw(); const e = root.querySelector(".it.ask"); if (e) e.scrollIntoView({ block: "center" }); return; }
    if (o.length && S.sure !== "fix") { S.sure = "fix"; S.err = t(`Check ${nm(o[0])}, then save again.`, `${nm(o[0])} देखें, फिर save करें।`); return draw(); }
    a.forEach((i) => { l[i] = c[i]; if (noDay(k, i, c[i]) > 0) ub[i] = d[i]; }); b_.forEach((i) => { dd[i] = copy(rs_[i]); });
    const me = esc(((tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name) || "").split(" ")[0]), at = new Date(Date.now() + 198e5).toISOString().slice(11, 16);
    act("fix", k, { k, l, ub, d: dd, n0: b_.reduce((o, i) => { o[i] = n(k, i); return o; }, {}) }, () => { b_.forEach((i) => { const g = {}, was = n(k, i), v = good_(dd[i]), th = past_(dd[i]); dd[i].forEach((x) => { if (x[0] !== "past") g[x[0]] = round((g[x[0]] || 0) + x[1]); }); const ds = Object.keys(g).sort().map((x) => [x, g[x]]); D.stock[k].rows[i] = { n: v, b: ds.map((x) => [x[0], x[1], 1]) }; if (D.fixes && D.fixes[k]) D.fixes[k].unshift([D.today, at, me, i, was, v, 0, ds, th]); }); a.forEach((i) => { const was = n(k, i), b = []; let left = l[i]; row(k, i).b.filter((x) => x[2]).sort((x, y) => x[0] < y[0] ? 1 : -1).forEach((x) => { const q = Math.min(left, x[1]); if (q > 0) { b.unshift([x[0], q, 1]); left = round(left - q); } }); if (left > 0) b.push(ub[i] ? [ub[i], left, 1] : [null, left, 0]); D.stock[k].rows[i] = { n: l[i], b }; if (D.fixes && D.fixes[k]) D.fixes[k].unshift([D.today, at, me, i, was, l[i], 0]); }); },
      () => { S.page = S.hist.pop() || "home"; S.err = ""; S.q = ""; S.tried = false; });
  },
  saveCount() {
    const k = S.k, c = cnt(k), u = ubs(k), must = foods().concat(packs() ? ids("packaging") : []), miss = must.filter((i) => c[i] == null), o = must.filter((i) => odd(i, c[i]));
    if (miss.length) { S.tried = true; S.err = t(`${miss.length} not filled. Nothing there? Tap "all 0".`, `${miss.length} बाकी। कुछ नहीं है तो "सब 0" दबाएँ।`); draw(); const e = root.querySelector(".it.ask"); if (e) e.scrollIntoView({ block: "center" }); return; }
    if (o.length && S.sure !== "count") { S.sure = "count"; const a = o.map(nm).slice(0, 2).join(", "); S.err = t(`Check ${a}, then save again.`, `${a} देखें, फिर save करें।`); return draw(); }
    const l = {}, ub = {}; Object.keys(c).forEach((i) => { if (IT[i] && c[i] != null) { l[i] = c[i]; if (c[i] > 0 && u[i]) ub[i] = u[i]; } });
    act("count", k, { k, l, ub }, () => {
      Object.keys(l).forEach((i) => { let left = l[i]; const b = []; row(k, i).b.filter((x) => x[2]).sort((x, y) => x[0] < y[0] ? 1 : -1).forEach((x) => { const q = Math.min(left, x[1]); if (q > 0) { b.unshift([x[0], q, 1]); left = round(left - q); } }); if (left > 0) b.push(ub[i] ? [ub[i], left, 1] : [null, left, 0]); D.stock[k].rows[i] = { n: l[i], b }; });
      D.stock[k].counted_day = D.today;
    }, () => { X.home0(); S.pack = false; const z = foods().filter((i) => !n(k, i) && !isOff(k, i) && D.sw[k][i] && !(off(k, i) && off(k, i).s === "on")); if (z.length && !D.auto) S.sheet = { k: "zero", ids: z }; });      // D.auto: the bot switches off what was counted as finished
  },
  saveShelf() {
    const k = S.k, w0 = D.shelf[k], a = copy(F.keep[w0.id] || {}), miss = w0.lines.filter((x) => !shelfOk(a[x[0] + "~" + x[1]])), plus = Object.keys(a).filter((x) => x[0] === "+"), bad = plus.filter((x) => !(a[x][0] > 0 && a[x][1]));
    if (miss.length || bad.length) { S.tried = true; S.err = miss.length ? t(`${miss.length} still to write. None thrown? Write 0.`, `${miss.length} बाकी। कुछ नहीं फेंका तो 0 लिखें।`) : t(`${nm(bad[0].slice(1))}: how many, and why?`, `${nm(bad[0].slice(1))}: कितने, और क्यों?`); draw(); const e = root.querySelector(".it.ask"); if (e) e.scrollIntoView({ block: "center" }); return; }
    const l = w0.lines.map(([i, kind]) => { const v = a[i + "~" + kind]; return typeof v === "number" ? { i, k: kind, n: v } : v === "x" ? { i, k: kind } : { i, k: kind, ub: v }; }), x = plus.map((y) => ({ i: y.slice(1), n: a[y][0], w: a[y][1] }));
    act("shelf", w0.id, { k, wid: w0.id, l, x }, () => { const w = D.shelf[k]; if (!w || w.id !== w0.id) return; w.lines.forEach(([i, kind, q]) => { const v = a[i + "~" + kind], x = row(k, i); let left = q; x.b = x.b.filter((b) => { if (b[0] && b[0] < D.today && !b[2] && left > 0) { left = round(left - b[1]); return false; } return true; }); if (typeof v === "string" && v !== "x") x.b.push([v, q, 1]); x.n = sum(x.b.map((b) => b[1])); }); delete D.shelf[k]; }, X.home0);
  },
  setd(id, d) { const k = S.k, q = sum(row(k, id).b.filter((b) => !b[2]).map((b) => b[1])); act("date", k + "|" + id, { k, i: id, q, ub: d }, () => { const x = row(k, id); x.b = x.b.filter((b) => b[2]).concat([[d, q, 1]]).sort((a, b) => (a[0] || "9") < (b[0] || "9") ? -1 : 1); }, () => { S.open = null; }); },
  off() { const k = S.k, l = S.sheet.ids; const open = D.follow ? [] : boxes(k, l); act("off", k, { k, i: l }, (w) => l.forEach((i) => { D.off[k][i] = w.ok && Date.now() - w.at > 5000 ? { s: "off", open } : { s: "wait" }; }), () => { S.sheet = null; }); play(); },
  on(wrong) { const k = S.k, l = S.sheet.ids; act("on", k, { k, i: l, wrong: wrong === "wrong" }, (w) => l.forEach((i) => { if (w.ok && Date.now() - w.at > 5000) delete D.off[k][i]; else D.off[k][i] = { s: "on" }; }), () => { S.sheet = null; }); play(); }
};
const play = () => { if (BASE.test) [6000, 12000, 20000].forEach((ms) => setTimeout(() => { rebuild(); if (quiet()) draw(); }, ms)); };      // in test no bot switches anything: the page plays it
root.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const v = b.dataset.a.split("|"), f = v.shift(); if (X[f]) X[f].apply(null, v.map((x) => x || undefined)); });
const latin = (s) => String(s).replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d))).replace(",", ".").trim();
root.addEventListener("input", (e) => {
  const i = e.target;
  if (i.id === "find") { S.q = i.value; const p = i.selectionStart; draw(); const f = document.getElementById("find"); f.focus(); try { f.setSelectionRange(p, p); } catch (x) { /* a phone without it */ } return; }
  if (i.dataset.t) { ccF(i.dataset.t).n = i.value; S.err = ""; keep(); footer(); return; }
  if (i.dataset.c) { const s = latin(i.value), v = Number(s); if (s !== "" && isNaN(v)) return; F.cost[i.dataset.c] = s === "" ? null : Math.round(v * 100) / 100; S.err = ""; keep(); footer(); return; }
  if (i.dataset.n) { const [a, id] = i.dataset.n.split("|"), s = latin(i.value), v = Number(s); if (s !== "" && (isNaN(v) || v < 0 || v > 999)) return; SET[a](id, s === "" ? null : a === "snd" ? Math.round(v) : clamp(v, id, a === "thr" || a === "plus" ? 0.25 : 0)); S.err = ""; S.sure = ""; keep(); footer(); }
});
root.addEventListener("change", (e) => { const i = e.target; if (i.dataset.d) { const v = i.dataset.d.split("|"); if (i.value) X[v[0]](v[1], i.value); } else if (i.dataset.n) setTimeout(() => { if (quiet()) draw(); }, 350); });   // not at once: a press on + right after typing must still land

// ---- opening
function as(r) { S.role = r; S.k = KS.indexOf(r) >= 0 ? r : S.k; S.page = "home"; S.hist = []; S.tab = "in"; S.sheet = null; LANG = r === "ELEVEN" ? "en" : lang(); }
function lang() { try { return localStorage.getItem("eleven-app-lang") === "en" ? "en" : "hi"; } catch (e) { return "hi"; } }
function index() { IT = {}; D.items.concat(D.more || []).forEach(([id, name, g, u, l]) => { IT[id] = { id, n: name, g, u, l }; }); }
function stop(en, hi) { root.innerHTML = `<div class="center"><p><b>${esc(en)}</b></p><p>${esc(hi)}</p></div>`; }
function mark(uid) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode("eleven-stock:" + uid)).then((h) => Array.prototype.map.call(new Uint8Array(h), (b) => ("0" + b.toString(16)).slice(-2)).join("").slice(0, 16)); }
const PAGE = { send: "send", stock: "stock", count: "count", fix: "fix", off: "off", came: "came", shelf: "shelf", waste: "waste", cc: "cc", taste: "taste", report: "report" };
function start(r) {
  BASE = r.app || r.data; BASE.own = r.own || null; BASE.cc = r.cc || null; FOUNDER = !!r.founder; D = BASE; index(); bring();
  try { (JSON.parse(localStorage.getItem(ONWAY) || "[]") || []).forEach((w) => { const d = BASE.done[w.id]; if (d && d[0]) wipe(w); else if (!d && Date.now() - w.at < 24e4) W.push(w); else if (d && d[1] && Date.now() - w.at < 18e5) setTimeout(() => say(d[2] && lang() === "hi" ? d[2] : d[1], 6000), 400); }); onway(); } catch (e) { /* a broken note is left */ }
  rebuild();
  const side = ["ELEVEN", "HSR", "BEL"].filter((s) => (D.who[s] || []).indexOf(ME) >= 0)[0];
  let role = side; if (FOUNDER) { try { role = localStorage.getItem("eleven-app-role") || side || "ELEVEN"; } catch (e) { role = side || "ELEVEN"; } }
  if (!role) return stop("Which team are you in? Tap your team on the bot's welcome message in the group, then open the app again.", "आप किस team में हैं? Group में bot के welcome message पर अपनी team दबाएँ, फिर app खोलें।");
  as(role); const want = PAGE[new URLSearchParams(location.search).get("p") || ((tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "").replace(/^app_?/, "")];
  if (FOUNDER && !eb() && ["send", "taste", "report"].indexOf(want) >= 0) as("ELEVEN");      // a founder on EB's button sees EB's page
  if (want === "cc" && ccs() && ccs().open.length) S.cct = "do"; if (want === "cc" ? !!ccs() : want && (want !== "taste" || ccE()) && (want !== "report" || sees()) && (eb() ? ["send", "stock", "waste", "taste", "report"] : ["stock", "count", "fix", "off", "came", "shelf"].concat(FOUNDER ? ["waste"] : [])).indexOf(want) >= 0) { S.page = want; S.hist = ["home"]; if (want === "came") { const d = openSends(S.k)[0] || own(S.k); S.sid = d ? d.id : ""; } }
  draw(1); timer = setTimeout(look, waiting() ? 4000 : 60000);
}
if (!tg || !tg.initData) return stop("Open the app from the button in the Eleven group.", "App को Eleven group के button से खोलें।");
try { tg.ready(); tg.expand(); if (tg.setHeaderColor) tg.setHeaderColor("#0c0e0f"); if (tg.setBackgroundColor) tg.setBackgroundColor("#f3f5f0"); if (tg.MainButton) tg.MainButton.hide(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); tg.BackButton.onClick(() => { if (S.page === "home" && !S.sheet) tg.close(); else X.back(); }); } catch (e) { /* an older Telegram */ }
document.addEventListener("visibilitychange", () => { if (!document.hidden && D && Date.now() - Date.parse(BASE.at) > 6e4) look(); });
const WHY = { not_yours: ["This app is not open for you yet.", "यह app अभी आपके लिए नहीं खुला है।"], too_old: ["Please close the app and open it again.", "App बंद करके फिर खोलें।"], not_ready: ["The app is not ready yet. Try again in a minute.", "App अभी तैयार नहीं है। 1 मिनट बाद खोलें।"], unknown_form: ["The app is not ready yet. Try again in a minute.", "App अभी तैयार नहीं है। 1 मिनट बाद खोलें।"], off: ["This app is closed now.", "यह app अभी बंद है।"] };
const uid = tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id;
mark(uid).catch(() => "").then((m) => { ME = m; return post("/form", { init: tg.initData }); }).then((r) => { if (r && r.ok && (r.app || r.data)) start(r); else { const w = WHY[r && r.why] || WHY.not_ready; stop(w[0], w[1]); } }, () => stop("No internet. Please try again.", "Internet नहीं है। फिर कोशिश करें।"));
})();
