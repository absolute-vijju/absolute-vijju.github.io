/* ============================================================
   Motion touches
   - Word-by-word reveal of the hero headline (#heroTitle).
   - Hand-drawn red underline under every .scribble phrase, drawn when it scrolls in.
   (The photo soft focus-in is pure CSS: @keyframes focusIn in styles.css.)
   Reduced motion: words and underlines appear instantly (CSS overrides too).
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var reduced = VK.reducedMotion ? VK.reducedMotion() : false;

  /* ---------- Headline words ---------- */
  var title = document.getElementById("heroTitle");
  if (title) {
    var i = 0;
    var split = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.className = "w";
            var inner = document.createElement("span");
            inner.className = "w__i";
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          split(child);
        }
      });
    };
    if (!reduced) {
      title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());
      split(title);
    }
    title.classList.add("is-split");
  }

  /* ---------- Hand-drawn underline ---------- */
  var SVG_NS = "http://www.w3.org/2000/svg";
  var PATHS = [
    "M1 6.2 C 16 3.6, 30 7.8, 47 5.4 S 80 3.4, 99 5.8",
    "M2 5.4 C 20 7.6, 38 3.2, 55 5.6 S 86 7.4, 98 4.6",
    "M1 6 C 22 4, 40 7, 60 5 S 88 4.2, 99 6.4"
  ];
  var scribbles = VK.$$ ? VK.$$(".scribble") : [];
  scribbles.forEach(function (el, n) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "scribble__svg");
    svg.setAttribute("viewBox", "0 0 100 10");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", PATHS[n % PATHS.length]);
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
    el.appendChild(svg);
  });

  if (reduced || !("IntersectionObserver" in window)) {
    scribbles.forEach(function (el) { el.classList.add("is-drawn"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-drawn"); io.unobserve(e.target); }
      });
    }, { threshold: 1, rootMargin: "0px 0px -8% 0px" });
    scribbles.forEach(function (el) { io.observe(el); });
  }
})();
