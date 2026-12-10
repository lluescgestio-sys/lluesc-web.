// Títols de secció: cada lletra es desplega com un paper des de dalt (com «FoldText» de React Bits, sense llibreries)
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var DURA = 650, PAS = 45, ANGLE = 92, OMBRA = 0.55; // ms per lletra, ms entre lletres, graus, foscor del plec
  var tanca = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var suau = function (p) { return 1 - Math.pow(1 - p, 3); }; // power3.out

  // títols i subtítols de secció; no els de dalt de tot de la pàgina, que es veuen sense fer scroll
  var trets = [].filter.call(document.querySelectorAll("main h2, main .eyebrow"), function (h) { return !h.closest(".hero, .page-head"); });
  var titols = trets.map(function (h) {
    var sr = document.createElement("span"); // el text sencer per als lectors de pantalla
    sr.className = "fl-sr";
    sr.textContent = h.getAttribute("aria-label") || h.textContent.replace(/\s+/g, " ").trim();
    var tros = document.createElement("span"); // tot en una peça: el subtítol és flex amb la teulada al davant
    tros.setAttribute("aria-hidden", "true");
    var lletres = [];
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeName === "BR") { tros.appendChild(n); return; } // el <br> es queda on és
      if (n.nodeType !== 3) { // la paraula que canvia de «Nosaltres» puja sencera, com una lletra més
        var r = document.createElement("span");
        r.className = "fl-mot";
        r.appendChild(n);
        tros.appendChild(r);
        lletres.push(n);
        return;
      }
      n.textContent.split(/(\s+)/).forEach(function (mot) {
        if (!mot.trim()) { tros.appendChild(document.createTextNode(mot)); return; }
        var m = document.createElement("span");
        m.className = "fl-mot";
        Array.from(mot).forEach(function (c) {
          var l = document.createElement("span");
          l.className = "fl-l";
          l.textContent = c;
          l.setAttribute("data-t", c); // per a l'ombra del plec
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

  // ms: temps des que comença; cada lletra es desplega 45 ms després de l'anterior
  function pinta(t, ms) {
    t.ll.forEach(function (l, i) {
      var e = suau(tanca((ms - i * PAS) / DURA));
      l.style.opacity = e.toFixed(3);
      l.style.transform = e >= 1 ? "" : "perspective(700px) rotateX(" + (-(1 - e) * ANGLE).toFixed(1) + "deg)";
      l.style.setProperty("--plec", (OMBRA * (1 - e)).toFixed(3));
    });
  }
  // quan el títol entra a la pantalla, les lletres es despleguen soles i sempre acaben ben posades
  function anima(t) {
    var t0 = performance.now(), fi = DURA + PAS * (t.ll.length - 1);
    requestAnimationFrame(function pas(ara) {
      var ms = Math.min(fi, ara - t0);
      pinta(t, ms);
      if (ms < fi) requestAnimationFrame(pas);
    });
  }
  var obs = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { obs.unobserve(e.target); anima(titols[trets.indexOf(e.target)]); } });
  }, { rootMargin: "0px 0px -18% 0px" });
  titols.forEach(function (t) { pinta(t, 0); obs.observe(t.h); });
})();
