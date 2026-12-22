// The day's list as a PDF, made on the phone itself: nothing is stored anywhere (the founder, 22 Dec 2026: "give them option to
// download pdf in the app what they have to send ... so if they want to send over WhatsApp to any other team members").
// One page a kitchen: a box to tick, the item, how many. d = { d: "Wed 23 Dec 2026", at: "22 Dec, 22:50",
//   k: [[ "HSR", "Reach by 14:00", "17 items, 26 pieces + 2 tubs", [[ "Slices", [["Classic Tiramisu", 2, "pieces"], ...] ], ...] ], ...] }
// Used by the app and by pdf/index.html. Old phones: no "??", "?.", no library.
window.ELEVEN_PDF = (function () {
"use strict";
const REG = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
const plain = (s) => String(s).replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7e\xa0-\xff]/g, "?");
const wide = (s, size, bold) => plain(s).split("").reduce((a, c) => a + ((bold ? BOLD : REG)[c.charCodeAt(0) - 32] || 556), 0) * size / 1000;
const W = 595, H = 842, L = 40, R = W - 40;

function make(d) {
  const pages = []; let ops = [], y = 0;
  const rgb = (c, o) => c.map((x) => (x / 255).toFixed(3)).join(" ") + " " + o;
  const box = (x, yy, w, h, c) => ops.push(`${rgb(c, "rg")} ${x} ${yy} ${w} ${h} re f`);
  const say = (s, x, yy, size, bold, c, right) => ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${rgb(c || [20, 24, 26], "rg")} ${(right ? x - wide(s, size, bold) : x).toFixed(2)} ${yy.toFixed(2)} Td (${plain(s).replace(/([\\()])/g, "\\$1")}) Tj ET`);
  const line = (yy) => ops.push(`${rgb([221, 226, 219], "RG")} 0.7 w ${L} ${yy.toFixed(2)} m ${R} ${yy.toFixed(2)} l S`);
  const top = (k, more) => { ops = []; pages.push(ops); box(0, H - 78, W, 78, [12, 14, 15]); say("Eleven Bakehouse, to send to", L, H - 30, 11, false, [205, 212, 206]); say(k[0] + (more ? " (more)" : ""), L, H - 58, 24, true, [255, 255, 255]);
    say(d.d, R, H - 58, 15, true, [198, 255, 61], true); say(k[1], L, H - 102, 13, true); say(k[2], R, H - 102, 12, false, [90, 98, 94], true); y = H - 128; };
  d.k.forEach((k) => {
    const rows = k[3].reduce((a, g) => a + g[1].length, 0), step = Math.max(17, Math.min(25, (y0() - 52 - k[3].length * 30) / Math.max(rows, 1)));
    top(k, false);
    k[3].forEach((g) => {
      if (y - 26 - step < 48) top(k, true);
      say(g[0], L, y - 14, 12.5, true, [90, 98, 94]); y -= 24; line(y);
      g[1].forEach((r) => { if (y - step < 48) { top(k, true); line(y); }
        const b = y - step / 2 - 4.5; ops.push(`${rgb([120, 128, 123], "RG")} 1 w ${L + 1} ${(b - 0.5).toFixed(2)} 11 11 re S`); say(r[0], L + 24, b, 13, false); say(r[1], R - 62, b, 15, true, null, true); say(r[2], R - 54, b, 11.5, false, [90, 98, 94]); y -= step; line(y); });
      y -= 6;
    });
  });
  pages.forEach((o, i) => { ops = o; say(`From the Eleven Daily App, ${d.at}`, L, 26, 9.5, false, [120, 128, 123]); say(`Page ${i + 1} of ${pages.length}`, R, 26, 9.5, false, [120, 128, 123], true); });
  return file(pages, d);
}
const y0 = () => H - 128;
function file(pages, d) {                                          // the PDF's own skeleton: catalog, pages, two fonts, the pages' drawing
  const obj = ["<< /Type /Catalog /Pages 2 0 R >>", `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${6 + 2 * i} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>", `<< /Title (${plain(title(d)).replace(/([\\()])/g, "\\$1")}) /Producer (Eleven Daily App) >>`];
  pages.forEach((o, i) => { const s = o.join("\n"); obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + 2 * i} 0 R >>`); obj.push(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
  let out = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"; const at = [];
  obj.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length; out += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + at.map((n) => ("000000000" + n).slice(-10) + " 00000 n \n").join("") + `trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  const b = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255; return b;
}
const title = (d) => `Eleven list ${d.d}`;
const name = (d) => title(d).replace(/[^A-Za-z0-9 ]/g, "") + ".pdf";
const pack = (d) => btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unpack = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
const text = (d) => d.k.map((k) => `*EB to ${k[0]}, ${d.d}*\n${k[1]}\n` + k[3].map((g) => g[1].map((r) => `${r[1]} ${r[2] === "pieces" || r[2] === "piece" ? "" : r[2] + " "}${r[0]}`).join("\n")).join("\n")).join("\n\n");
return { make, name, pack, unpack, text };
})();
