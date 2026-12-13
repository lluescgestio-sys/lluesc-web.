// guia de la primera vegada (com l’Instagram): una mà que toca o llisca, amb una paraula; la fan servir l’Inici i Obres
window.primeraVegada = function(clau) {
  try { if (localStorage.getItem(clau)) return false; localStorage.setItem(clau, "1"); return true; } catch (e) { return false; }
};
window.guia = function(pare, text, classe) {
  var g = document.createElement("div");
  g.className = "guia " + classe;
  g.setAttribute("aria-hidden", "true");
  g.innerHTML = '<i></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11v-1a2 2 0 0 0-4 0"/><path d="M14 10V9a2 2 0 0 0-4 0v1"/><path d="M10 9.5V4a2 2 0 0 0-4 0v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg><span>' + text + "</span>";
  pare.appendChild(g);
  var treu = function () { if (g.parentNode) g.parentNode.removeChild(g); document.removeEventListener("touchstart", treu); };
  setTimeout(treu, 3400);
  setTimeout(function () { document.addEventListener("touchstart", treu, { passive: true }); }, 300);
};

// En obrir una pàgina, començar sempre a dalt (o a la secció de l'enllaç), no on s'havia quedat
(function () {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function anarInici() {
    var el = null;
    try { el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {} // un enllaç mal format (#%) no ha d'aturar la resta
    if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  var tocat = false;
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, function () { tocat = true; }, { once: true, passive: true }); });
  anarInici();
  window.addEventListener("load", function () { if (!tocat) anarInici(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) anarInici(); });
})();

(function () {
  // sense moviment automàtic per a qui ho té desactivat al sistema
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
  }
  // els blocs apareixen a mesura que es fa scroll (no per a qui té el moviment reduït)
  var blocs = document.querySelectorAll(".sec .head, .servei, .obra, .qui > div, .fets li, .facts .wrap > div, .cta-band .wrap > *, .canal, .zona");
  if ("IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var obs = new IntersectionObserver(function (entrades) {
      entrades.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vist"); obs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    blocs.forEach(function (el) {
      var germans = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--rv-retard", Math.min(germans, 5) * 0.09 + "s");
      el.classList.add("rv");
      obs.observe(el);
    });
  }
  // Obres recents: cada tram de la barra s’omple a mesura que es veu la seva obra; clicant-lo s’hi va
  var rail = document.getElementById("obres-rail"), trams = document.querySelectorAll(".rail-barra button");
  if (rail && trams.length) {
    var ompleBarra = function () {
      var vora = rail.getBoundingClientRect().left + rail.clientWidth;
      trams.forEach(function (b, n) {
        var r = rail.children[n].getBoundingClientRect();
        b.firstElementChild.style.setProperty("--p", Math.max(0, Math.min(1, (vora - r.left) / r.width)));
      });
    };
    trams.forEach(function (b, n) {
      b.addEventListener("click", function () { rail.scrollTo({ left: rail.children[n].offsetLeft - rail.firstElementChild.offsetLeft, behavior: "smooth" }); });
    });
    rail.addEventListener("scroll", ompleBarra, { passive: true });
    window.addEventListener("resize", ompleBarra);
    ompleBarra();
  }
  // les xifres de «Qui som» compten des de 0 quan apareixen (el text ja porta el valor final)
  var fets = document.querySelector(".fets");
  if (fets && "IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var nums = fets.querySelectorAll("[data-n]");
    nums.forEach(function (n) { n.textContent = "0"; });
    var obsF = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; obsF.disconnect();
      var t0 = performance.now();
      (function pas(t) { var x = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - x, 3);
        nums.forEach(function (n) { n.textContent = Math.round(+n.getAttribute("data-n") * ease); });
        if (x < 1) requestAnimationFrame(pas); })(t0);
    }, { rootMargin: "0px 0px -15% 0px" });
    obsF.observe(fets);
  }
  // vídeos que es mouen sols (data-auto): es baixen i s'engeguen quan hi arribes, no en obrir la pàgina, i s'aturen en sortir
  var autos = document.querySelectorAll("video[data-auto]");
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) autos.forEach(function (v) { v.controls = true; });
  else if (autos.length) {
    var engegaAuto = function (v) { v.preload = "auto"; var j = v.play(); if (j && j.catch) j.catch(function () {}); };
    if ("IntersectionObserver" in window) {
      var obsV = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) engegaAuto(e.target); else e.target.pause(); }); }, { rootMargin: "300px 0px" });
      autos.forEach(function (v) { obsV.observe(v); });
    } else autos.forEach(engegaAuto);
  }
  // vídeo de presentació: es baixa i s'engega sol (sense so) quan se'n veu la meitat, i s'atura en sortir
  var fv = document.querySelector(".film-video");
  if (fv) {
    var fBarra = document.querySelector(".film-barra i"), fTorna = document.querySelector(".film-torna"), fCarregat = false;
    // al mòbil, la versió vertical
    if (fv.hasAttribute("data-src-mobil") && matchMedia("(max-width: 760px)").matches) { fv.setAttribute("data-src", fv.getAttribute("data-src-mobil")); fv.poster = fv.getAttribute("data-poster-mobil"); fv.classList.add("vertical"); }
    var fCarrega = function () { if (!fCarregat) { fv.preload = "auto"; fv.src = fv.getAttribute("data-src"); fCarregat = true; } };
    // es comença a baixar mitja pantalla abans d'arribar-hi (al mòbil, una sencera ja el baixaria en obrir la web), perquè a l'iPhone no s'hagi d'esperar
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { fCarrega(); o.disconnect(); } }, { rootMargin: "50% 0px" }).observe(fv);
    var fJuga = function () { var j = fv.play(); if (j && j.catch) j.catch(function () {}); };
    if ((window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || !("IntersectionObserver" in window)) { fCarrega(); fv.controls = true; }
    else new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { fCarrega(); if (!fv.ended) fJuga(); }
      else fv.pause();
    }, { threshold: 0.5 }).observe(fv);
    fv.addEventListener("timeupdate", function () { fBarra.style.transform = "scaleX(" + fv.currentTime / (fv.duration || 1) + ")"; });
    fv.addEventListener("ended", function () { if (!fv.controls) fTorna.hidden = false; });
    fTorna.addEventListener("click", function () { fTorna.hidden = true; fv.currentTime = 0; fJuga(); });
  }
  // contacte: bola del món de línies que gira fins a Catalunya i fa un zoom de cop fins al mapa d'Osona
  var zm = document.querySelector(".zona-mapa");
  if (zm && "IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var cv = document.createElement("canvas"), g = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), rad = Math.PI / 180;
    cv.className = "zm-globus"; zm.appendChild(cv); zm.classList.add("globus");
    var mida = function () { cv.width = zm.clientWidth * dpr; cv.height = zm.clientHeight * dpr; };
    var eio = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var LON = 2.1, LAT = 41.9; // Catalunya
    var pinta = function (l0, f0, R, alfa, punt) {
      var W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, sf0 = Math.sin(f0 * rad), cf0 = Math.cos(f0 * rad);
      g.clearRect(0, 0, W, H); g.globalAlpha = alfa; g.lineWidth = 1 * dpr; g.strokeStyle = "rgba(85,0,0,.35)";
      var proj = function (lo, la) { var f = la * rad, d = (lo - l0) * rad, cf = Math.cos(f); return [cx + R * cf * Math.sin(d), cy - R * (cf0 * Math.sin(f) - sf0 * cf * Math.cos(d)), sf0 * Math.sin(f) + cf0 * cf * Math.cos(d)]; };
      var linia = function (pts) { var on = false; g.beginPath(); pts.forEach(function (p) { var q = proj(p[0], p[1]); if (q[2] > 0) { on ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); on = true; } else on = false; }); g.stroke(); };
      var lo, la, pts;
      for (lo = -180; lo < 180; lo += 15) { pts = []; for (la = -90; la <= 90; la += 3) pts.push([lo, la]); linia(pts); } // meridians
      for (la = -75; la <= 75; la += 15) { pts = []; for (lo = -180; lo <= 180; lo += 3) pts.push([lo, la]); linia(pts); } // paral·lels
      g.lineWidth = 1.6 * dpr; g.strokeStyle = "#550000"; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke(); // vora de la bola
      if (punt > 0) { var q = proj(LON, LAT); if (q[2] > 0) { g.globalAlpha = alfa * punt; g.fillStyle = "#550000"; g.beginPath(); g.arc(q[0], q[1], 5 * dpr, 0, 2 * Math.PI); g.fill();
        g.strokeStyle = "#550000"; g.lineWidth = 1.5 * dpr; var o = (performance.now() / 1200) % 1; g.globalAlpha = alfa * punt * (1 - o); g.beginPath(); g.arc(q[0], q[1], (5 + 18 * o) * dpr, 0, 2 * Math.PI); g.stroke(); } }
      g.globalAlpha = 1;
    };
    var obsG = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; obsG.disconnect(); mida(); var t0 = performance.now();
      (function pas(t) {
        var s = (t - t0) / 1000, R0 = Math.min(cv.width, cv.height) * .46;
        var gir = eio(cl(s / 2.4)), zoom = cl((s - 2.6) / .9), z = zoom * zoom * zoom; // gira fins a Catalunya; després zoom que accelera
        pinta(lerpN(-70, LON, gir), lerpN(15, LAT, gir), R0 * Math.exp(Math.log(60) * z), 1 - cl((s - 3.1) / .4), cl((s - 1.4) / .4));
        if (s > 3.05) zm.classList.add("mapa-on");
        if (s < 3.6) requestAnimationFrame(pas); else cv.remove();
      })(t0);
    }, { threshold: 0.5 });
    var lerpN = function (a, b, x) { return a + (b - a) * x; };
    obsG.observe(zm);
  }
  // portada: vídeo de l'obra a la casa acabada (vertical al mòbil, horitzontal a l'ordinador); amb el moviment reduït, foto fixa
  var hs = document.getElementById("hero-scroll"), vid = document.getElementById("hero-video");
  var calma = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // els vídeos (portada i presentació) es trien en carregar: si la finestra passa de mòbil a ordinador o al revés, es torna a carregar
  if (hs && window.matchMedia) matchMedia("(max-width: 760px)").addEventListener("change", function () { location.reload(); });
  if (hs && vid && !calma) {
    var mobil = window.matchMedia && matchMedia("(max-width: 760px)").matches;
    if (!mobil) { vid.poster = vid.getAttribute("data-poster-pc"); hs.classList.add("amb-video"); }
    vid.muted = true;
    vid.setAttribute("autoplay", "");
    vid.preload = "auto";
    var adreca = vid.getAttribute(mobil ? "data-src" : "data-src-pc");
    // l’iPhone no deixa engegar vídeos sols amb l’estalvi de bateria, però sí un mp4 posat com a imatge, que es mou com un gif
    // (només com a recurs: la imatge s’ha de baixar sencera abans de moure’s, el vídeo arrenca de seguida)
    var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var ambImatge = function () {
      var im = document.createElement("img");
      im.className = "hero-video";
      im.alt = "";
      im.setAttribute("aria-hidden", "true");
      im.style.objectPosition = "50% 50%";
      im.onload = function () { if (vid.paused) vid.style.display = "none"; else im.parentNode.removeChild(im); };
      im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
      im.src = adreca;
      vid.parentNode.insertBefore(im, vid.nextSibling);
    };
    vid.src = adreca;
    vid.load();
    var juga = vid.play();
    if (juga && juga.catch) juga.catch(function () { if (ios) ambImatge(); });
    // si el mòbil no el deixa arrencar sol (estalvi de bateria), arrenca al primer toc a la pantalla
    var toc = function () {
      if (!vid.paused || !vid.src) return;
      var j = vid.play();
      if (j && j.catch) j.catch(function () {});
    };
    ["touchend", "click"].forEach(function (ev) { document.addEventListener(ev, toc, { passive: true }); });
    vid.addEventListener("playing", function () {
      ["touchend", "click"].forEach(function (ev) { document.removeEventListener(ev, toc); });
    });
  }
  var top = document.getElementById("top"), btn = document.getElementById("menu-btn");
  if (!top || !btn) return;
  // barra transparent a dalt de tot; en baixar apareix el fons blanc
  function transp() {
    top.classList.toggle("transp", window.scrollY < 40 && !top.classList.contains("open"));
  }
  transp();
  window.addEventListener("scroll", transp, { passive: true });
  btn.addEventListener("click", function () {
    var open = top.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    transp();
  });
  // tanca el menú en triar una secció de la mateixa pàgina
  document.querySelectorAll("#nav a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      // al mòbil (menú obert) primer es dibuixa la teulada sencera i després s'hi va; si no, el canvi de pàgina la talla
      if (top.classList.contains("open") && !a.classList.contains("tocat")) {
        e.preventDefault();
        a.classList.add("tocat");
        setTimeout(function () { a.click(); a.classList.remove("tocat"); }, 260);
        return;
      }
      top.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
    });
  });
  // portada: en baixar, el menú marca l'apartat on ets (Inici, Serveis, Obres recents, Nosaltres)
  var nav = document.getElementById("nav"), apartats = [["/", null], ["/#serveis", "serveis"], ["obres", "hscroll"], ["/#qui-som", "qui-som"]];
  if (nav && document.getElementById("serveis")) {
    apartats = apartats.map(function (t) { return { a: nav.querySelector('a[href="' + t[0] + '"]'), s: t[1] && document.getElementById(t[1]) }; }).filter(function (t) { return t.a; });
    var marca = function () {
      var ara = apartats[0];
      apartats.forEach(function (t) { if (t.s && t.s.getBoundingClientRect().top < innerHeight * 0.4) ara = t; });
      apartats.forEach(function (t) { if (t === ara) t.a.setAttribute("aria-current", t.s ? "location" : "page"); else t.a.removeAttribute("aria-current"); });
    };
    marca();
    window.addEventListener("scroll", marca, { passive: true });
  }
  // Serveis: tota la targeta porta a les seves obres; al mòbil (acordió) el primer toc només l'obre
  var serveis = document.querySelectorAll(".servei"), mobil = window.matchMedia("(max-width: 760px)"), obert = -1, tram = -1;
  var obre = function (n) { if (n === obert) return; obert = n; serveis.forEach(function (s, i) { s.classList.toggle("obert", i === n); }); };
  serveis.forEach(function (s, n) {
    var a = s.querySelector(".servei-link");
    if (a) s.addEventListener("click", function (e) { if (e.target.closest("a")) return; if (mobil.matches && n !== obert) obre(n); else a.click(); });
  });
  // al mòbil, mentre baixes s'obre la targeta del tram de la llista que és al mig de la pantalla
  var llista = document.querySelector(".serveis");
  if (llista && serveis.length) {
    var ocupat = false;
    var segueix = function () {
      if (!mobil.matches || ocupat) return;
      var r = llista.getBoundingClientRect(), p = (innerHeight / 2 - r.top) / r.height, n = Math.floor(p * serveis.length);
      if (!(p > 0 && p < 1) || n === tram) return;
      // un sol canvi alhora: si se'n fan més mentre l'anterior s'anima, la llista s'encongeix i la pàgina salta
      tram = n; obre(n); ocupat = true;
      setTimeout(function () { ocupat = false; segueix(); }, 560);
    };
    obre(0); segueix();
    window.addEventListener("scroll", segueix, { passive: true });
  }
  document.addEventListener("touchstart", function () {}, { passive: true }); // perquè l’iPhone pinti els botons en tocar-los (:active)
})();

// Inici, primera visita al mòbil: la mà toca la primera obra d’Últims projectes quan es veu
(function () {
  var primera = document.querySelector("#obres-rail .obra");
  if (!primera || !matchMedia("(max-width: 640px)").matches || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (e, o) {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    if (window.primeraVegada("inici-toca")) window.guia(primera, "Toca", "guia-toca");
  }, { threshold: 0.6 }).observe(primera);
})();
