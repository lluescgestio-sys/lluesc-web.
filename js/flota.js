// Títols de secció: les lletres pugen estirades i s'assenten amb el scroll (com «ScrollFloat» de React Bits, sense llibreries)
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var PAS = 0.03, ESTIRA = 2.3, ESTRENY = Math.pow(ESTIRA, -0.43);
  var tanca = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var back = function (p) { var s = 2 * 1.525; p *= 2; return p < 1 ? 0.5 * p * p * ((s + 1) * p - s) : 0.5 * ((p -= 2) * p * ((s + 1) * p + s) + 2); };

  // títols i subtítols de secció; no els de dalt de tot de la pàgina, que es veuen sense fer scroll
  var trets = [].filter.call(document.querySelectorAll("main h2:not(.qui-tit), main .eyebrow"), function (h) { return !h.closest(".hero, .page-head"); });
  var titols = trets.map(function (h) {
    var sr = document.createElement("span"); // el text sencer per als lectors de pantalla
    sr.className = "fl-sr";
    sr.textContent = h.textContent.replace(/\s+/g, " ").trim();
    var tros = document.createElement("span"); // tot en una peça: el subtítol és flex amb la teulada al davant
    tros.setAttribute("aria-hidden", "true");
    var lletres = [];
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) { tros.appendChild(n); return; } // el <br> es queda on és
      n.textContent.split(/(\s+)/).forEach(function (mot) {
        if (!mot.trim()) { tros.appendChild(document.createTextNode(mot)); return; }
        var m = document.createElement("span");
        m.className = "fl-mot";
        Array.from(mot).forEach(function (c) {
          var l = document.createElement("span");
          l.className = "fl-l";
          l.textContent = c;
          m.appendChild(l);
          lletres.push(l);
        });
        tros.appendChild(m);
      });
      h.removeChild(n);
    });
    h.append(sr, tros);
    return { h: h, ll: lletres };
  });
  if (!titols.length) return;

  function pinta() {
    var vh = innerHeight;
    titols.forEach(function (t) {
      var r = t.h.getBoundingClientRect(), c = r.top + r.height / 2;
      // comença quan el títol entra per baix; acaba quan el peu arriba al 60% de la pantalla
      var c0 = vh + r.height / 2, c1 = vh * 0.6 - r.height / 2;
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
