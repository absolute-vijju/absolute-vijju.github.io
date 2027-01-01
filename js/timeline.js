/* ============================================================
   Experience scroll story
   - Red line (.timeline::after, scaled by --progress) grows with scroll; company dots fill (.is-passed).
   - Each company name is a button: click / Enter / Space toggles its details
     panel (.timeline__more), with aria-expanded kept in sync.
   VK.openRole(item) is used by search and filter to open a company.
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var list = document.getElementById("timeline");
  if (!list) return;

  /* ---------- expand / collapse ---------- */
  function setOpen(btn, open) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", String(open));
    if (panel) panel.classList.toggle("is-open", open);
  }
  VK.$$(".timeline__toggle", list).forEach(function (btn) {
    btn.addEventListener("click", function () {
      setOpen(btn, btn.getAttribute("aria-expanded") !== "true");
    });
  });
  VK.openRole = function (item) {
    var btn = item && item.querySelector(".timeline__toggle");
    if (btn) setOpen(btn, true);
  };

  /* ---------- drawing line ---------- */
  var items = VK.$$(".timeline__item", list);

  if (VK.reducedMotion && VK.reducedMotion()) {
    items.forEach(function (it) { it.classList.add("is-passed"); });
    return;
  }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var mark = vh * 0.65;
    var r = list.getBoundingClientRect();
    var p = (mark - r.top) / Math.max(1, r.height);
    p = Math.max(0, Math.min(1, p));
    list.style.setProperty("--progress", p.toFixed(4));
    items.forEach(function (it) {
      it.classList.toggle("is-passed", it.getBoundingClientRect().top + 40 < mark);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
