// Shared by the Eleven form pages that open right inside the group (direct-link Mini Apps): Telegram, the forms
// inbox (config.js), and the small helpers every form uses.
(function () {
  "use strict";
  var tg = window.Telegram && window.Telegram.WebApp;
  var IN_TG = !!(tg && tg.platform && tg.platform !== "unknown");
  var START = (IN_TG && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "";
  var INBOX = ((window.ELEVEN && window.ELEVEN.INBOX) || "").replace(/\/$/, "");
  if (IN_TG) { tg.ready(); tg.expand(); }

  var WHY = {
    not_yours: "This form is not for you. / यह form आपके लिए नहीं है।",
    off: "This form is closed now. / यह form अभी बंद है।",
    too_old: "Please close the form and open it again from the group. / Form बंद करके group से फिर खोलें।",
    not_ready: "The form is not ready yet. Try again in a minute. / Form अभी तैयार नहीं है, 1 मिनट बाद फिर खोलें।",
    unknown_form: "This form is closed now. / यह form अभी बंद है।",
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function notice(msg) {
    var n = document.getElementById("notice");
    n.textContent = msg || ""; n.style.display = msg ? "block" : "none";
    if (msg) n.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function post(path, body) {
    return fetch(INBOX + path, { method: "POST", headers: { "Content-Type": "application/json" },
                                 body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
  }
  // What this form shows (only to someone who may send it).
  function load() {
    if (!IN_TG || !tg.initData || !START) return Promise.reject("Open this form from the button in the Eleven group. / यह form Eleven group के button से खोलें।");
    if (!INBOX) return Promise.reject(WHY.not_ready);
    return post("/form", { init: tg.initData }).then(function (res) {
      if (res && res.ok) return res;
      throw (res && WHY[res.why]) || WHY.not_ready;
    }, function () { throw "No internet. Please try again. / Internet नहीं है, फिर कोशिश करें।"; });
  }
  var sending = false;
  function send(data, onDone) {
    if (sending) return;
    sending = true;
    if (tg.MainButton) tg.MainButton.showProgress(false);
    post("/send", { init: tg.initData, data: data }).then(function (res) {
      if (res && res.ok) {
        if (tg.MainButton) { tg.MainButton.hideProgress(); tg.MainButton.hide(); }
        if (onDone) onDone();
        document.getElementById("form").innerHTML = "";
        notice("Sent. Thank you! / भेज दिया। धन्यवाद!");
        if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
        setTimeout(function () { tg.close(); }, 1800);
        return;
      }
      throw (res && WHY[res.why]) || "Not sent. Please press Send again. / नहीं गया, Send फिर दबाएँ।";
    }).catch(function (e) {
      notice(typeof e === "string" ? e : "Not sent: check the internet and press Send again. / नहीं गया: internet देखें और Send फिर दबाएँ।");
    }).then(function () { sending = false; if (tg.MainButton) tg.MainButton.hideProgress(); });
  }
  function mainButton(label, show, onClick) {
    if (IN_TG && tg.MainButton) {
      tg.MainButton.setText(label);
      if (show) tg.MainButton.show(); else tg.MainButton.hide();
      if (onClick && !mainButton._bound) { tg.MainButton.onClick(onClick); mainButton._bound = true; }
    } else {
      var b = document.getElementById("send");
      b.textContent = label; b.style.display = show ? "block" : "none";
      if (onClick) b.onclick = onClick;
    }
  }
  // A number box with - and +; step 1, or 0.5 for tubs. Devanagari digits typed are read as 0-9.
  function qtyBox(value, half, onChange) {
    var wrap = el("div", "qty"), minus = el("button", "", "−"), plus = el("button", "", "+");
    var box = el("input"); box.type = "number"; box.inputMode = half ? "decimal" : "numeric";
    box.className = "qnum"; box.dataset.half = half ? "1" : "";
    box.min = "0"; box.step = half ? "0.5" : "1"; box.value = value == null ? "" : String(value);
    minus.type = plus.type = "button";
    function read() {
      var t = String(box.value || "").replace(/[०-९]/g, function (d) { return String("०१२३४५६७८९".indexOf(d)); });
      var v = parseFloat(t);
      return isNaN(v) ? 0 : v;
    }
    function set(v) { v = Math.min(MAX_Q, Math.max(0, Math.round(v / (half ? 0.5 : 1)) * (half ? 0.5 : 1))); box.value = String(v); onChange(v); }
    minus.onclick = function () { set(read() - (half ? 0.5 : 1)); };
    plus.onclick = function () { set(read() + (half ? 0.5 : 1)); };
    box.oninput = function () { onChange(read()); };
    box.onblur = function () { set(read()); };
    wrap.appendChild(minus); wrap.appendChild(box); wrap.appendChild(plus);
    return wrap;
  }
  var MAX_Q = 999;
  // Before sending: every number box must hold a whole number (tubs: halves too), 0-999. Returns the bad boxes and
  // marks them, so nothing is ever dropped quietly on the way.
  function badNumbers() {
    var bad = [];
    document.querySelectorAll("input.qnum").forEach(function (b) {
      var t = String(b.value || "").replace(/[०-९]/g, function (d) { return String("०१२३४५६७८९".indexOf(d)); }).trim();
      var v = t === "" ? 0 : Number(t), step = b.dataset.half ? 0.5 : 1;
      var ok = !isNaN(v) && v >= 0 && v <= MAX_Q && Math.abs(v / step - Math.round(v / step)) < 1e-9;
      b.style.borderColor = ok ? "" : "#c0392b";
      if (!ok) bad.push(b);
    });
    return bad;
  }
  var BAD_NUMBER = "Check the red number: whole numbers only (tubs can be .5), up to 999. / लाल वाला number देखें: पूरे number (tub में .5 चलेगा), 999 तक।";
  function addDays(iso, n) {
    var d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
  }
  function dayLabel(iso, today) {
    if (!iso) return "";
    if (iso === today) return "today / आज";
    var d = new Date(iso + "T00:00:00Z");
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()] + " " + d.getUTCDate();
  }
  window.EF = { tg: tg, IN_TG: IN_TG, START: START, el: el, notice: notice, load: load, send: send,
                mainButton: mainButton, qtyBox: qtyBox, addDays: addDays, dayLabel: dayLabel,
                badNumbers: badNumbers, BAD_NUMBER: BAD_NUMBER };
})();
