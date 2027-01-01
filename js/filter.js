/* ============================================================
   Skill filter chips (#filterChips)
   Pressing a chip highlights every [data-skills] element (roles, projects,
   earlier work) whose comma list contains that skill and dims the rest.
   "All" (or the floating pill's "Show all") resets. aria-pressed mirrors state;
   Left/Right/Home/End move focus between chips.
   ============================================================ */
(function () {
  "use strict";
  var VK = window.VK || {};
  var box = document.getElementById("filterChips");
  if (!box) return;
  var chips = VK.$$(".filter__chip", box);
  var status = document.getElementById("filterStatus");
  var pill = document.getElementById("filterPill");
  var pillName = document.getElementById("filterPillName");
  var targets = VK.$$("[data-skills]");
  var DEFAULT_MSG = status ? status.textContent : "";

  function skillsOf(el) {
    return el.getAttribute("data-skills").split(",").map(function (s) { return s.trim().toLowerCase(); });
  }

  function apply(skill) {
    var all = !skill || skill === "all";
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(all ? c.getAttribute("data-skill") === "all" : c.getAttribute("data-skill") === skill)); });
    document.body.classList.toggle("is-filtering", !all);
    var roles = 0, projs = 0;
    targets.forEach(function (t) {
      var match = !all && skillsOf(t).indexOf(skill.toLowerCase()) !== -1;
      t.classList.toggle("is-match", match);
      t.classList.toggle("is-dim", !all && !match);
      if (match) { if (t.classList.contains("timeline__item")) roles++; else projs++; }
    });
    if (status) {
      status.innerHTML = "";
      if (all) { status.textContent = DEFAULT_MSG; }
      else {
        status.appendChild(document.createTextNode(skill + ": " + roles + (roles === 1 ? " company" : " companies") + " and " + projs + (projs === 1 ? " project" : " projects") + " highlighted. "));
        var a1 = document.createElement("a"); a1.href = "#experience"; a1.textContent = "See experience";
        var a2 = document.createElement("a"); a2.href = "#projects"; a2.textContent = "See projects";
        status.appendChild(a1); status.appendChild(document.createTextNode(" · ")); status.appendChild(a2);
      }
    }
    if (pill) {
      pill.hidden = all;
      if (pillName) pillName.textContent = all ? "" : skill;
    }
  }

  chips.forEach(function (c, i) {
    c.addEventListener("click", function () {
      var s = c.getAttribute("data-skill");
      apply(c.getAttribute("aria-pressed") === "true" ? "all" : s);
    });
    c.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % chips.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + chips.length) % chips.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = chips.length - 1;
      if (j !== null) { e.preventDefault(); chips[j].focus(); }
    });
  });
  var clear = document.getElementById("filterPillClear");
  if (clear) clear.addEventListener("click", function () { apply("all"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("is-filtering") && !document.querySelector("dialog[open]")) apply("all");
  });
  VK.filter = apply;
})();
