// Títols de la portada: les lletres pugen estirades i s'assenten amb el scroll (com «ScrollFloat» de React Bits, sense llibreries)
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var PAS = 0.03, ESTIRA = 2.3, ESTRENY = Math.pow(ESTIRA, -0.43);
  var tanca = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var back = function (p) { var s = 2 * 1.525; p *= 2; return p < 1 ? 0.5 * p * p * ((s + 1) * p - s) : 0.5 * ((p -= 2) * p * ((s + 1) * p + s) + 2); };

  var titols = [].map.call(document.querySelectorAll("[data-flota]"), function (h) {
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    var lletres = [];
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return; // el <br> es queda on és
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (mot) {
        if (!mot.trim()) { f.appendChild(document.createTextNode(mot)); return; }
        var m = document.createElement("span");
        m.className = "fl-mot";
        m.setAttribute("aria-hidden", "true");
        Array.from(mot).forEach(function (c) {
          var l = document.createElement("span");
          l.className = "fl-l";
          l.textContent = c;
          m.appendChild(l);
          lletres.push(l);
        });
        f.appendChild(m);
      });
      h.replaceChild(f, n);
    });
    h.classList.add("flota");
    return { h: h, ll: lletres };
  });
  if (!titols.length) return;

  function pinta() {
    var vh = innerHeight;
    titols.forEach(function (t) {
      var r = t.h.getBoundingClientRect(), c = r.top + r.height / 2;
      // comença amb el centre del títol mitja pantalla per sota; acaba quan el peu arriba al 60% de la pantalla
      var c0 = vh * 1.5, c1 = vh * 0.6 - r.height / 2;
      var p = tanca((c0 - c) / (c0 - c1)), total = 1 + PAS * (t.ll.length - 1);
      t.ll.forEach(function (l, i) {
        var e = back(tanca(p * total - i * PAS));
        l.style.opacity = tanca(e);
        l.style.transform = "translateY(" + (120 * (1 - e)).toFixed(1) + "%) scale(" + (ESTRENY + (1 - ESTRENY) * e).toFixed(3) + "," + (ESTIRA + (1 - ESTIRA) * e).toFixed(3) + ")";
      });
    });
  }
  var demanat = false;
  function vigila() { if (!demanat) { demanat = true; requestAnimationFrame(function () { demanat = false; pinta(); }); } }
  addEventListener("scroll", vigila, { passive: true });
  addEventListener("resize", vigila);
  pinta();
})();
