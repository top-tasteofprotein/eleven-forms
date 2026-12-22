// The page behind "PDF to share on WhatsApp" in the app. Telegram's own window cannot save or share a file on every phone, the phone's
// browser can: so the app opens this page there, with the list behind the "#" of the address, which never leaves the phone. The PDF is
// made here. Everything shown is put in as text, never as HTML: anyone can write an address.
(function () {
"use strict";
const P = window.ELEVEN_PDF, main = document.getElementById("main"), how = document.getElementById("how");
const put = (tag, cls, text, to) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; (to || main).appendChild(e); return e; };
let d = null, bytes = null;
try { d = P.unpack(location.hash.slice(1)); bytes = P.make(d); if (!d.k.length) d = null; } catch (e) { d = null; }
if (!d) { how.textContent = "Please open this from the PDF button in the Eleven Daily App."; return; }
document.getElementById("top").textContent = "To send, " + d.d;
const name = P.name(d), type = "application/pdf"; let file = null;
try { file = new File([bytes], name, { type }); if (!(navigator.canShare && navigator.canShare({ files: [file] }))) file = null; } catch (e) { file = null; }
const asText = () => { location.href = "https://wa.me/?text=" + encodeURIComponent(P.text(d)); };
const wa = put("button", "b", file ? "Share the PDF on WhatsApp" : "Send as text on WhatsApp"); wa.id = "wa";
wa.onclick = () => { if (!file) return asText(); navigator.share({ files: [file] }).catch((e) => { if (e && e.name !== "AbortError") { how.textContent = "This phone did not open the share menu. Save the PDF, then attach it in WhatsApp."; } }); };
const save = put("a", "b gh", "Save the PDF"); save.id = "save"; save.download = name; save.href = URL.createObjectURL(new Blob([bytes], { type }));
how.textContent = file ? "" : "This browser cannot share a file. Save the PDF, then attach it in WhatsApp."; main.appendChild(how);
d.k.forEach((k) => { put("h2", "", k[0]); put("p", "", k[1] + ". " + k[2]); const c = put("div", "c"); k[3].forEach((g) => g[1].forEach((r) => { const e = put("div", "r", "", c); put("span", "", r[0], e); put("b", "", r[1] + " " + r[2], e); })); });
})();
