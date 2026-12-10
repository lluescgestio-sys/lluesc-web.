// Obres recents: la targeta s'inclina cap al ratolí amb un reflex de llum (com «TiltedCard» de React Bits, sense React)
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var MAX = 8; // graus
  document.querySelectorAll("#obres-rail .obra").forEach(function (a) {
    var llum = document.createElement("span");
    llum.className = "obra-llum";
    llum.setAttribute("aria-hidden", "true");
    a.appendChild(llum);
    a.classList.add("inclina");
    a.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      a.style.transform = "perspective(800px) rotateX(" + ((0.5 - y) * 2 * MAX).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 2 * MAX).toFixed(2) + "deg)";
      a.style.setProperty("--lx", (x * 100).toFixed(1) + "%");
      a.style.setProperty("--ly", (y * 100).toFixed(1) + "%");
    });
    a.addEventListener("pointerleave", function () { a.style.transform = ""; });
  });
})();
