/* copyemail.js: "Copy email address" for visitors who use webmail, with a short "Copied!" status. */
(function () {
  "use strict";
  var btns = document.querySelectorAll(".copy-email__btn");
  function fallback(text) {
    var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", "");
    t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); return ok;
  }
  Array.prototype.forEach.call(btns, function (btn) {
    var status = btn.parentNode.querySelector(".copy-email__ok"), timer;
    function done(ok) {
      if (!status) return;
      status.textContent = ok ? "Copied! Paste it into your email." : "Copy failed. The address is vkoshti86@gmail.com";
      clearTimeout(timer); timer = setTimeout(function () { status.textContent = ""; }, 4000);
    }
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-email");
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(fallback(email)); });
      else done(fallback(email));
    });
  });
})();
