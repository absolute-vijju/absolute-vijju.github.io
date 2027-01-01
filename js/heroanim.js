/* heroanim.js: hero animations. Cycles the phone screens (apps variant), pauses SVG
   animations and the cycle when the visitor prefers reduced motion, and pauses on hover/focus. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var svgs = document.querySelectorAll(".anim svg");
  if (reduce) { for (var i = 0; i < svgs.length; i++) { try { svgs[i].pauseAnimations(); svgs[i].setCurrentTime(7); } catch (e) {} } }

  var box = document.querySelector(".anim--apps");
  if (!box) return;
  var screens = box.querySelectorAll(".app-scr"), dots = box.querySelectorAll(".anim-dots button");
  var cur = 0, timer = null, paused = false;
  var capN = box.querySelector(".anim-caption__n"), capD = box.querySelector(".anim-caption__d");
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function show(n) {
    cur = (n + screens.length) % screens.length;
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.toggle("is-on", i === cur);
      screens[i].setAttribute("tabindex", i === cur ? "0" : "-1");
      dots[i].classList.toggle("is-on", i === cur);
      dots[i].setAttribute("aria-selected", i === cur ? "true" : "false");
    }
    if (capN) capN.textContent = pad(cur + 1) + " / " + pad(screens.length);
    if (capD) capD.innerHTML = screens[cur].getAttribute("data-domain-label");
  }
  function start() { if (reduce) return; stop(); timer = setInterval(function () { if (!paused) show(cur + 1); }, 3500); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  for (var d = 0; d < dots.length; d++) (function (i) { dots[i].addEventListener("click", function () { show(i); start(); }); })(d);
  box.addEventListener("mouseenter", function () { paused = true; });
  box.addEventListener("mouseleave", function () { paused = false; });
  box.addEventListener("focusin", function () { paused = true; });
  box.addEventListener("focusout", function () { paused = false; });
  document.addEventListener("visibilitychange", function () { paused = document.hidden; });
  show(0); start();
})();
