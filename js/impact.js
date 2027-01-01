/* ============================================================
   Impact numbers (count up when the row scrolls into view)
   Values are derived from the page, never typed in:
     years     -> whole years since FIRST_ANDROID_ROLE (Extenova trainee, Sep 2019)
     projects  -> .project + .earlier__item entries in #projects
     domains   -> distinct data-domain values in #projects
     play      -> distinct play.google.com links in #projects
     companies -> .timeline__item entries
   Owner-added stats use data-count-to="N" (see the comment in index.html).
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var FIRST_ANDROID_ROLE = new Date(2019, 8, 1); /* Sep 2019 */

  function yearsSince(d) {
    var now = new Date();
    var y = now.getFullYear() - d.getFullYear();
    if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) y--;
    return Math.max(0, y);
  }
  function uniq(arr) { var s = {}; arr.forEach(function (v) { s[v] = 1; }); return Object.keys(s).length; }

  var projects = document.getElementById("projects");
  var compute = {
    years: function () { return yearsSince(FIRST_ANDROID_ROLE); },
    projects: function () { return projects ? projects.querySelectorAll(".project, .earlier__item").length : 0; },
    domains: function () {
      return projects ? uniq(VK.$$("[data-domain]", projects).map(function (el) { return el.getAttribute("data-domain").toLowerCase(); })) : 0;
    },
    play: function () {
      return projects ? uniq(VK.$$('a[href*="play.google.com"]', projects).map(function (a) { return a.getAttribute("href"); })) : 0;
    },
    companies: function () { return document.querySelectorAll(".timeline__item").length; }
  };

  var nums = VK.$$(".stat__num");
  nums.forEach(function (el) {
    var key = el.getAttribute("data-count");
    var target = key && compute[key] ? compute[key]() : parseFloat(el.getAttribute("data-count-to"));
    if (isNaN(target)) target = parseFloat(el.textContent) || 0;
    el.setAttribute("data-target", target);
    el.textContent = target;
    /* reserve the final width so counting never shifts the layout */
    el.style.display = "inline-block";
    el.style.minWidth = String(target).length + "ch";
    el.style.textAlign = "right";
  });

  function run(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var start = null, dur = 1300;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }

  if (VK.reducedMotion && VK.reducedMotion()) return;
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  nums.forEach(function (el) { io.observe(el); });
})();
