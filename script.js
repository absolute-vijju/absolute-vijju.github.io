/* ============================================================
   Vijay Koshti — Portfolio: core
   Mobile nav, nav border on scroll, scroll reveal, scroll-spy, year.
   Shared helpers live on window.VK (used by js/*.js feature files).
   ============================================================ */
(function () {
  "use strict";

  var VK = window.VK = window.VK || {};
  VK.reducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  VK.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  /* Scroll an element into view, respecting reduced motion. */
  VK.scrollTo = function (el) {
    if (!el) return;
    el.scrollIntoView({ behavior: VK.reducedMotion() ? "auto" : "smooth", block: "start" });
  };

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById("navBurger");
  var links = document.getElementById("navLinks");

  function closeNav() {
    if (!links || !burger) return;
    links.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }

  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    VK.$$("a", links).forEach(function (a) { a.addEventListener("click", closeNav); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  /* ---------- Nav border on scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = VK.$$(".reveal");
  if ("IntersectionObserver" in window && !VK.reducedMotion()) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }
  /* Make sure something revealed by search/anchor jump is visible immediately. */
  VK.reveal = function (el) {
    while (el && el !== document.body) {
      if (el.classList && el.classList.contains("reveal")) el.classList.add("is-visible");
      el = el.parentNode;
    }
  };

  /* ---------- Active section link ---------- */
  var sections = VK.$$("main section[id]");
  var navAnchors = VK.$$(".nav__links a");
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute("id");
          navAnchors.forEach(function (a) {
            var on = a.getAttribute("href") === "#" + id;
            a.classList.toggle("is-active", on);
            if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
