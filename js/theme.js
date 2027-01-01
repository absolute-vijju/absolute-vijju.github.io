/* theme.js: light / night switch. The first visit follows the device setting,
   after that the visitor's choice is remembered. The <head> script sets it before paint. */
(function () {
  "use strict";
  var root = document.documentElement, btn = document.getElementById("themeToggle");
  if (!btn) return;
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  function apply(t, save) {
    root.setAttribute("data-theme", t);
    var dark = t === "dark", label = dark ? "Switch to light theme" : "Switch to dark theme";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.setAttribute("aria-label", label); btn.title = label;
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", dark ? "#121110" : "#fbfaf7");
    if (save) { try { localStorage.setItem("theme", t); } catch (e) {} }
  }
  apply(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
  btn.addEventListener("click", function () { apply(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true); });
  // follow the device while the visitor has not chosen
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (e) { var saved = null; try { saved = localStorage.getItem("theme"); } catch (x) {} if (!saved) apply(e.matches ? "dark" : "light", false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }
})();
