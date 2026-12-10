// Com treballem: mentre els passos pugen, la imatge passa de fase i el cercle s'omple (com un «scroll» fix)
(function () {
  var s = document.getElementById("com-treballem");
  if (!s) return;
  var passos = [].slice.call(s.querySelectorAll(".com-passos li")), imgs = [].slice.call(s.querySelectorAll(".com-img img"));
  var prog = document.getElementById("com-prog"), num = document.getElementById("com-num"), nom = document.getElementById("com-nom");
  var noms = ["Solar", "Fonaments", "Estructura", "Casa acabada"], ara = -1;
  s.classList.add("viu");
  function pinta() {
    var mig = innerHeight * 0.55, a = 0;
    passos.forEach(function (p, i) { if (p.getBoundingClientRect().top < mig) a = i; });
    var r0 = passos[0].getBoundingClientRect().top, r1 = passos[passos.length - 1].getBoundingClientRect().bottom;
    var f = Math.min(1, Math.max(0, (mig - r0) / (r1 - r0)));
    prog.style.strokeDashoffset = (289 * (1 - f)).toFixed(1);
    if (a === ara) return;
    ara = a;
    passos.forEach(function (p, i) { p.classList.toggle("on", i === a); });
    imgs.forEach(function (im, i) { im.classList.toggle("on", i === a); });
    num.textContent = "0" + (a + 1);
    nom.textContent = "Recreació · " + noms[a];
  }
  var demanat = false;
  addEventListener("scroll", function () { if (!demanat) { demanat = true; requestAnimationFrame(function () { demanat = false; pinta(); }); } }, { passive: true });
  addEventListener("resize", pinta);
  pinta();
})();
