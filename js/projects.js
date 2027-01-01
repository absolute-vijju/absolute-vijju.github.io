/* ============================================================
   Projects: phone frames + case-study panel
   - Fills each .project .phone-slot with a CSS phone whose generated "screen"
     (initial icon, name, tagline, skeleton UI by data-layout) animates on hover/focus.
   - Real screenshots: ids listed in assets/screens/screens.json load
     assets/screens/<data-id>.webp on top of the generated screen
     (if the file fails to load, the <img> removes itself: generated screen stays).
   - Phone click or "Read case study" opens #caseDialog with the project's .case text.
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var dialog = document.getElementById("caseDialog");
  var projects = VK.$$(".project[data-id]");
  if (!projects.length) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function sk(mod) { return el("span", "sk " + (mod || "")); }
  function lines(parent, n) {
    var mods = ["sk--line", "sk--line sk--mid", "sk--line sk--short"];
    for (var i = 0; i < n; i++) parent.appendChild(sk(mods[i % 3]));
  }
  function row(parent, withBtn) {
    var r = sk("sk--row"), col = sk("sk--col");
    r.appendChild(sk("sk--thumb"));
    col.appendChild(sk("sk--line sk--mid"));
    col.appendChild(sk("sk--line sk--short"));
    r.appendChild(col);
    parent.appendChild(r);
    if (withBtn) parent.appendChild(sk("sk--btn"));
  }

  var LAYOUTS = {
    video: function (s) { s.appendChild(sk("sk--video")); lines(s, 2); row(s); row(s); row(s); lines(s, 3); },
    map: function (s) { var m = sk("sk--map"); m.appendChild(sk("sk--route")); m.appendChild(sk("sk--pin")); s.appendChild(m); lines(s, 2); row(s, true); row(s); lines(s, 3); },
    board: function (s) {
      var b = sk("sk--board"); b.appendChild(document.createElement("b"));
      [[20, 30], [30, 62], [62, 24], [70, 70], [44, 46], [80, 40]].forEach(function (p) {
        var d = document.createElement("i"); d.style.left = p[0] + "%"; d.style.top = p[1] + "%"; b.appendChild(d);
      });
      s.appendChild(b); lines(s, 2); row(s); row(s); row(s); lines(s, 2);
    },
    list: function (s) { var g = sk("sk--grid"); for (var i = 0; i < 4; i++) g.appendChild(sk("sk--tile")); s.appendChild(g); row(s); row(s); row(s, true); lines(s, 3); },
    feed: function (s) { s.appendChild(sk("sk--hero")); row(s, true); row(s); row(s, true); row(s); lines(s, 2); }
  };

  function buildPhone(p) {
    var name = p.getAttribute("data-name");
    var btn = el("button", "phone");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-label", "Open the " + name + " case study");
    var screen = el("span", "screen");
    var scroll = el("span", "screen__scroll");
    var app = el("span", "screen__app");
    app.appendChild(el("span", "screen__icon", name.charAt(0)));
    app.appendChild(el("span", "screen__name", name));
    scroll.appendChild(app);
    scroll.appendChild(el("span", "screen__tag", p.getAttribute("data-tagline") || ""));
    (LAYOUTS[p.getAttribute("data-layout")] || LAYOUTS.feed)(scroll);
    screen.appendChild(scroll);
    btn.appendChild(screen);
    btn.addEventListener("click", function () { openCase(p, btn); });
    return btn;
  }

  projects.forEach(function (p) {
    var slot = p.querySelector(".phone-slot");
    if (slot) slot.appendChild(buildPhone(p));
    var linksBox = p.querySelector(".project__links");
    if (linksBox && p.querySelector(".case")) {
      var more = el("button", "project__more", "Read case study →");
      more.type = "button";
      more.setAttribute("aria-haspopup", "dialog");
      more.addEventListener("click", function () { openCase(p, more); });
      linksBox.insertBefore(more, linksBox.firstChild);
    }
  });

  /* ---------- optional real screenshots ---------- */
  function addScreens(ids) {
    (ids || []).forEach(function (id) {
      var p = document.querySelector('.project[data-id="' + id + '"] .screen');
      if (!p) return;
      var img = new Image();
      img.className = "screen__img";
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      img.onerror = function () { img.remove(); };
      img.src = "assets/screens/" + id + ".webp";
      p.appendChild(img);
    });
  }
  if (window.fetch && location.protocol !== "file:") {
    fetch("assets/screens/screens.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(addScreens)
      .catch(function () {});
  }

  /* ---------- case-study panel ---------- */
  var opener = null;
  function openCase(p, from) {
    if (!dialog) return;
    opener = from;
    document.getElementById("caseTitle").textContent = p.getAttribute("data-name");
    var dom = p.querySelector(".project__domain");
    document.getElementById("caseDomain").textContent = dom ? dom.textContent : "";
    var body = document.getElementById("caseBody");
    body.innerHTML = "";
    var c = p.querySelector(".case");
    if (c) VK.$$(":scope > *", c).forEach(function (n) { body.appendChild(n.cloneNode(true)); });
    var linksOut = document.getElementById("caseLinks");
    linksOut.innerHTML = "";
    VK.$$(".project__links a", p).forEach(function (a) { linksOut.appendChild(a.cloneNode(true)); });
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  }
  function closeCase() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
  }
  if (dialog) {
    document.getElementById("caseClose").addEventListener("click", closeCase);
    dialog.addEventListener("click", function (e) { if (e.target === dialog) closeCase(); });
    dialog.addEventListener("close", function () { if (opener) opener.focus(); opener = null; });
  }
})();
