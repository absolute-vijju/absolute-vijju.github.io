/* ============================================================
   "Ask about me": client-side search over this page (no network).
   Opens from the nav button or the "/" key. Indexes the intro, about text,
   quick facts, skills, every company (incl. its details panel), every project
   (incl. its case study) and earlier work. Picking a result closes the dialog,
   opens the company if needed, scrolls there and highlights the words.
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var dialog = document.getElementById("askDialog");
  var openBtn = document.getElementById("askOpen");
  if (!dialog || !openBtn) return;
  var input = document.getElementById("askInput");
  var results = document.getElementById("askResults");
  var form = document.getElementById("askForm");

  var STOP = ("a an and any are about at be can could did do does done for from has have he him his how i in is it its me my of on or " +
    "she so tell the their them there they this to was what when where which who why will with worked would you your vijay koshti know knows").split(" ");
  var SYN = { ecommerce: ["e-commerce", "store", "shop", "lenses"], shop: ["e-commerce", "store"], shopping: ["e-commerce"], store: ["e-commerce"], lens: ["lenses", "sama"], uae: ["dubai", "emirates", "middle"], france: ["libellule"], australia: ["snap"], usa: ["playbook"], america: ["usa"], spain: ["waggyboo"], uk: ["spartan"], countries: ["france", "australia", "usa", "spain", "uk", "uae"], international: ["france", "australia", "usa", "spain", "uk", "uae"], dubai: ["uae"], gulf: ["uae", "middle"], cod: ["cash", "delivery"], ios: ["app", "store", "apple"], apple: ["app", "store", "ios"], appstore: ["app", "store"], iphone: ["ios", "store"], publish: ["release", "store"], deploy: ["release", "store", "publish"], deployment: ["release", "store"], payment: ["stripe", "payments"], payments: ["stripe"], freelance: ["services", "hire", "project"], optimization: ["optimise", "performance"], ai: ["agents", "agent"], canvas: ["custom"], voip: ["webrtc", "jitsi", "calling"], cab: ["taxi", "ride"], passion: ["fire", "bigger", "enthusiast"], enthusiast: ["tech", "exploring"], hobby: ["games", "content", "exploring"], hobbies: ["games", "content", "exploring"], content: ["create", "videos"], creator: ["content"], youtube: ["content", "videos"], motivation: ["fire", "bigger"], goal: ["bigger"], web: ["website", "team"], website: ["web"], graphic: ["design", "branding"], design: ["graphic"], team: ["team"], taxi: ["cab"], ride: ["cab"], gcp: ["google", "cloud", "maps"], rtdb: ["realtime"], fcm: ["messaging"], functions: ["cloud"], call: ["voip", "calling"], calls: ["voip", "calling"], calling: ["voip"], custom: ["canvas"], drag: ["drop"], stream: ["streams"], streams: ["stream"], animation: ["animated", "animate"], agent: ["agents", "ai"], agents: ["agent", "ai"], llm: ["ai"], chatgpt: ["ai"], claude: ["ai"], gemini: ["ai"], optimise: ["performance"], integration: ["integrations"], integrations: ["integration"], robust: ["crashes"], hire: ["freelance", "services"], services: ["freelance"], detail: ["details"], details: ["detail"], lead: ["leading", "mentor"], leader: ["lead"], leadership: ["lead", "mentor"],
    glasses: ["iristick"], ar: ["augmented"], video: ["webrtc", "jitsi"], maps: ["map", "gps"], dotnet: ["net"], cv: ["resume"],
    education: ["education", "bcom", "university"], degree: ["education"], qualification: ["education"], graduation: ["education"], college: ["education"], study: ["education"], certificate: ["certifications"], certification: ["certifications"], language: ["speaks", "languages"] };

  /* ---------- index ---------- */
  function text(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
  var blocks = [];
  function add(el, title, where, extraEl) {
    if (!el) return;
    blocks.push({ el: el, title: title, where: where, text: text(el) + (extraEl ? " " + text(extraEl) : "") });
  }
  add(document.querySelector(".hero__motto"), "How I work", "Home");
  add(document.querySelector(".hero__lead"), "Intro", "Home");
  VK.$$(".about__text p").forEach(function (p, i) { add(p, i === 0 ? "About me" : "About me (" + (i + 1) + ")", "About"); });
  VK.$$(".about__facts li").forEach(function (li) { add(li, text(li.querySelector(".about__fact-k")), "Quick facts"); });
  add(document.querySelector(".services__lead"), "Freelance services", "Services");
  VK.$$("#services .service").forEach(function (c) { add(c, text(c.querySelector("h3")), "Services"); });
  VK.$$("#skills .card").forEach(function (c) { add(c, text(c.querySelector("h3")), "Skills"); });
  VK.$$(".timeline__item").forEach(function (it) { add(it, text(it.querySelector(".timeline__toggle") || it.querySelector(".timeline__company")), "Experience"); });
  VK.$$(".project").forEach(function (p) { add(p, p.getAttribute("data-name") || text(p.querySelector("h3")), "Project"); });
  VK.$$(".earlier__item").forEach(function (li) { add(li, text(li.querySelector(".earlier__name")), "Earlier work"); });
  add(document.querySelector("#contact .contact"), "Contact", "Contact");
  blocks.forEach(function (b) { b.lower = b.text.toLowerCase(); b.titleLower = b.title.toLowerCase(); });

  function stem(w) { return w.length > 4 ? w.replace(/(ing|es|s)$/, "") : w; }
  function tokens(q) {
    var out = [];
    q.toLowerCase().replace(/\.net/g, " dotnet ").split(/[^a-z0-9+#]+/).forEach(function (w) {
      if (!w || STOP.indexOf(w) !== -1) return;
      out.push(w);
    });
    return out;
  }
  function variants(t) {
    var v = [stem(t)];
    (SYN[t] || []).forEach(function (s) { v.push(stem(s)); });
    if (t === "dotnet") v = ["net"];
    return v;
  }
  function countIn(hay, needle) {
    var re = new RegExp("\\b" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    var m = hay.match(re);
    return m ? m.length : 0;
  }

  function search(q) {
    var ts = tokens(q);
    if (!ts.length) return { ts: [], list: [] };
    var list = [];
    blocks.forEach(function (b) {
      var score = 0, hitTokens = 0;
      ts.forEach(function (t) {
        var best = 0;
        variants(t).forEach(function (v) {
          var s = countIn(b.lower, v) + countIn(b.titleLower, v) * 5;
          if (s > best) best = s;
        });
        if (best) { hitTokens++; score += Math.min(best, 8); }
      });
      if (score) {
        if (hitTokens === ts.length) score += 10 * ts.length;
        list.push({ b: b, score: score });
      }
    });
    list.sort(function (a, b) { return b.score - a.score; });
    return { ts: ts, list: list.slice(0, 7) };
  }

  /* ---------- results UI ---------- */
  function allVariants(ts) {
    var v = [];
    ts.forEach(function (t) { v = v.concat(variants(t)); });
    return v.filter(function (x) { return x && x.length > 1; });
  }
  function markInto(parent, str, vs) {
    if (!vs.length) { parent.appendChild(document.createTextNode(str)); return; }
    var re = new RegExp("\\b(" + vs.map(function (v) { return v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")[a-z]*", "gi");
    var last = 0, m;
    while ((m = re.exec(str))) {
      parent.appendChild(document.createTextNode(str.slice(last, m.index)));
      var mk = document.createElement("mark"); mk.textContent = m[0]; parent.appendChild(mk);
      last = m.index + m[0].length;
    }
    parent.appendChild(document.createTextNode(str.slice(last)));
  }
  function snippet(b, vs) {
    var idx = -1;
    vs.forEach(function (v) { var i = b.lower.search(new RegExp("\\b" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))); if (i !== -1 && (idx === -1 || i < idx)) idx = i; });
    if (idx === -1) idx = 0;
    var start = Math.max(0, idx - 50), end = Math.min(b.text.length, idx + 90);
    return (start > 0 ? "…" : "") + b.text.slice(start, end) + (end < b.text.length ? "…" : "");
  }

  var current = { ts: [], list: [] };
  function render(q) {
    current = search(q);
    results.innerHTML = "";
    if (!q.trim()) { clearHits(); return; }
    if (!current.list.length) {
      var li = document.createElement("li"); li.className = "ask__empty";
      li.textContent = "Nothing on this page matches \u201C" + q.trim() + "\u201D. Try a skill (Kotlin, Flutter) or an app name.";
      results.appendChild(li); return;
    }
    var vs = allVariants(current.ts);
    current.list.forEach(function (r) {
      var li = document.createElement("li");
      var btn = document.createElement("button"); btn.type = "button";
      var t = document.createElement("span"); t.className = "ask__r-title"; t.textContent = r.b.title;
      var w = document.createElement("span"); w.className = "ask__r-where"; w.textContent = r.b.where; t.appendChild(w);
      var s = document.createElement("span"); s.className = "ask__r-snip"; markInto(s, snippet(r.b, vs), vs);
      btn.appendChild(t); btn.appendChild(s);
      btn.addEventListener("click", function () { go(r.b); });
      li.appendChild(btn); results.appendChild(li);
    });
  }

  /* ---------- jump + highlight on the page ---------- */
  function clearHits() {
    VK.$$("mark.ask-hit").forEach(function (m) {
      var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize();
    });
    VK.$$(".ask-flash").forEach(function (el) { el.classList.remove("ask-flash"); });
  }
  function highlight(root, vs) {
    if (!vs.length) return;
    var re = new RegExp("\\b(" + vs.map(function (v) { return v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")[a-z]*", "gi");
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!n.textContent.trim() || p.closest(".case, script, style, .phone-slot, svg")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var str = node.textContent; re.lastIndex = 0;
      if (!re.test(str)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment(), last = 0, m;
      while ((m = re.exec(str))) {
        frag.appendChild(document.createTextNode(str.slice(last, m.index)));
        var mk = document.createElement("mark"); mk.className = "ask-hit"; mk.textContent = m[0]; frag.appendChild(mk);
        last = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(str.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  var picked = false;
  function go(b) {
    picked = true;
    close();
    clearHits();
    var target = b.el;
    if (target.classList.contains("timeline__item") && VK.openRole) VK.openRole(target);
    if (VK.reveal) VK.reveal(target);
    highlight(target, allVariants(current.ts));
    VK.scrollTo(target);
    target.classList.remove("ask-flash"); void target.offsetWidth; target.classList.add("ask-flash");
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  /* ---------- open / close ---------- */
  function open() {
    clearHits(); picked = false;
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    input.focus(); input.select();
  }
  function close() { if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open"); }
  dialog.addEventListener("close", function () { if (!picked) clearHits(); picked = false; });
  input.addEventListener("search", function () { if (!input.value.trim()) { results.innerHTML = ""; clearHits(); } });
  openBtn.addEventListener("click", open);
  document.getElementById("askClose").addEventListener("click", function () { close(); openBtn.focus(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && tag !== "input" && tag !== "textarea" && !dialog.open) { e.preventDefault(); open(); }
  });

  var timer = null;
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { render(input.value); }, 120); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { var f = results.querySelector("button"); if (f) { e.preventDefault(); f.focus(); } }
  });
  results.addEventListener("keydown", function (e) {
    var btns = VK.$$("button", results), i = btns.indexOf(document.activeElement);
    if (i === -1) return;
    if (e.key === "ArrowDown" && i < btns.length - 1) { e.preventDefault(); btns[i + 1].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? btns[i - 1] : input).focus(); }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    render(input.value);
    if (current.list.length) go(current.list[0].b);
  });
  VK.$$(".ask__suggest button", dialog).forEach(function (b) {
    b.addEventListener("click", function () { input.value = b.getAttribute("data-q"); render(input.value); input.focus(); });
  });
})();
