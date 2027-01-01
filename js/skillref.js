/* skillref.js: "Uses" tags under each service jump to the Skills section and light up
   every matching skill there (exact text match, case-insensitive). */
(function () {
  "use strict";
  var skills = document.getElementById("skills");
  if (!skills) return;
  var norm = function (t) { return (t || "").replace(/\s+/g, " ").trim().toLowerCase(); };
  var items = Array.prototype.slice.call(skills.querySelectorAll(".tag-list li"));
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".skill-ref");
    if (!a) return;
    var want = norm(a.getAttribute("data-ref"));
    var hits = items.filter(function (li) { return norm(li.textContent) === want; });
    if (!hits.length) return;   // fall back to the normal #skills jump
    e.preventDefault();
    items.forEach(function (li) { li.classList.remove("is-ref"); });
    var card = hits[0].closest(".card") || hits[0];
    if (window.VK && VK.scrollTo) VK.scrollTo(card); else card.scrollIntoView({ behavior: "smooth", block: "center" });
    hits.forEach(function (li) { void li.offsetWidth; li.classList.add("is-ref"); });
    setTimeout(function () { hits.forEach(function (li) { li.classList.remove("is-ref"); }); }, 2600);
  });
})();
