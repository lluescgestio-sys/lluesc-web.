// Obres: cada targeta obre un carrusel amb totes les fotos d'aquella obra
(function () {
  var cards = document.querySelectorAll(".pc");
  if (!cards.length) return;

  var box = document.createElement("div");
  box.className = "car";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "car-tit");
  box.innerHTML =
    '<div class="car-cap"><div><p class="car-tag"></p><h2 class="car-tit" id="car-tit"></h2><p class="car-desc"></p></div>' +
    '<button type="button" class="car-tanca" aria-label="Tanca">×</button></div>' +
    '<div class="car-escena"><button type="button" class="car-btn car-ant" aria-label="Foto anterior">←</button>' +
    '<div class="car-media"></div>' +
    '<button type="button" class="car-btn car-seg" aria-label="Foto següent">→</button></div>' +
    '<div class="car-punts" aria-hidden="true"></div>' + // al mòbil, en lloc de les fletxes: un punt per foto i una fletxa que convida a lliscar
    '<div class="car-peu"><p class="car-text"></p><p class="car-num"></p></div>';
  document.body.appendChild(box);

  var media = box.querySelector(".car-media"), tagEl = box.querySelector(".car-tag"), titEl = box.querySelector(".car-tit");
  var descEl = box.querySelector(".car-desc"), textEl = box.querySelector(".car-text"), numEl = box.querySelector(".car-num");
  var puntsEl = box.querySelector(".car-punts");
  var fotos = [], i = 0, obridor = null;

  // guia de la primera vegada (com l'Instagram): una mà que toca o llisca, amb una paraula; només al mòbil
  var mobil = matchMedia("(max-width: 640px)");
  function primeraVegada(clau) {
    try { if (localStorage.getItem(clau)) return false; localStorage.setItem(clau, "1"); return true; } catch (e) { return false; }
  }
  function guia(pare, text, classe) {
    var g = document.createElement("div");
    g.className = "guia " + classe;
    g.setAttribute("aria-hidden", "true");
    g.innerHTML = '<i></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11v-1a2 2 0 0 0-4 0"/><path d="M14 10V9a2 2 0 0 0-4 0v1"/><path d="M10 9.5V4a2 2 0 0 0-4 0v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg><span>' + text + "</span>";
    pare.appendChild(g);
    var treu = function () { if (g.parentNode) g.parentNode.removeChild(g); document.removeEventListener("touchstart", treu); };
    setTimeout(treu, 3400);
    setTimeout(function () { document.addEventListener("touchstart", treu, { passive: true }); }, 300);
  }

  function llegeix(card) {
    return [].map.call(card.querySelectorAll(".album figure"), function (f) {
      var v = f.querySelector("video"), im = f.querySelector("img"), cap = f.querySelector("figcaption");
      var b = cap && cap.querySelector("b");
      var text = cap ? cap.textContent.replace(b ? b.textContent : "", "").trim() : "";
      // un vídeo pot tenir la versió vertical per al mòbil (data-mobil, data-mobil-poster)
      if (v && v.hasAttribute("data-mobil") && matchMedia("(max-width: 640px)").matches) return { video: v.getAttribute("data-mobil"), poster: v.getAttribute("data-mobil-poster"),
        alt: v.getAttribute("aria-label"), etiqueta: b ? b.textContent : "", classe: b ? b.className : "", text: text, vertical: true };
      return { video: v ? v.getAttribute("src") : null, poster: v ? v.getAttribute("poster") : null,
        src: im ? im.getAttribute("src") : null, alt: im ? im.alt : (v ? v.getAttribute("aria-label") : ""),
        etiqueta: b ? b.textContent : "", classe: b ? b.className : "", text: text,
        vertical: +(v || im).getAttribute("height") > +(v || im).getAttribute("width") };
    });
  }

  function mostra(n) {
    i = (n + fotos.length) % fotos.length;
    var f = fotos[i];
    media.innerHTML = "";
    var el;
    if (f.video) {
      el = document.createElement("video");
      el.src = f.video; if (f.poster) el.poster = f.poster;
      el.autoplay = true; el.muted = true; el.loop = true; el.playsInline = true; el.controls = true;
    } else {
      el = document.createElement("img");
      el.src = f.src; el.alt = f.alt;
    }
    media.appendChild(el);
    textEl.innerHTML = "";
    if (f.etiqueta) { var b = document.createElement("b"); b.className = f.classe; b.textContent = f.etiqueta; textEl.appendChild(b); }
    textEl.appendChild(document.createTextNode(f.text));
    numEl.textContent = (i + 1) + " / " + fotos.length;
    puntsEl.innerHTML = fotos.map(function (x, k) { return k === i ? '<i class="ara"></i>' : "<i></i>"; }).join("") + "<b>→</b>";
    // precarrega la següent
    var s = fotos[(i + 1) % fotos.length];
    if (s && s.src) { var pre = new Image(); pre.src = s.src; }
  }

  function obre(card, desdeHash) {
    fotos = llegeix(card);
    // al mòbil, primer les verticals (omplen la pantalla); dins de cada grup es manté l'ordre
    if (matchMedia("(max-width: 640px)").matches) fotos = fotos.filter(function (f) { return f.vertical; }).concat(fotos.filter(function (f) { return !f.vertical; }));
    if (!fotos.length) return;
    obridor = card.querySelector(".pc-obre");
    tagEl.textContent = card.querySelector(".pc-tag").textContent;
    titEl.textContent = card.querySelector(".pc-tit").textContent;
    var info = card.querySelector(".album-info");
    // la xifra (+2.000 m²) ja surt dins el text, per això només els paràgrafs normals
    descEl.textContent = info ? [].map.call(info.querySelectorAll("p:not(.xifra)"), function (p) { return p.textContent.trim(); }).join(" ") : "";
    box.hidden = false;
    document.documentElement.classList.add("car-obert");
    mostra(0);
    // el primer àlbum que s'obre, la foto fa una petita estirada cap a l'esquerra: avisa que es pot lliscar
    if (primeraVegada("obres-llisca")) {
      media.classList.add("avisa"); setTimeout(function () { media.classList.remove("avisa"); }, 1600);
      if (mobil.matches) guia(box.querySelector(".car-escena"), "Llisca", "guia-llisca");
    }
    box.querySelector(".car-tanca").focus();
    if (!desdeHash && history.pushState) history.pushState({ car: 1 }, "", "#" + card.id); // el botó enrere tanca l'àlbum
  }

  function amaga() {
    box.hidden = true;
    media.innerHTML = "";
    document.documentElement.classList.remove("car-obert");
    if (obridor) obridor.focus({ preventScroll: true });
  }

  function tanca() {
    if (box.hidden) return; // dos tocs seguits no han de tornar enrere dos cops
    // vingut des d'«Obres recents» de l'inici: es torna allà
    if (new URLSearchParams(location.search).get("de") === "inici") { location.replace("/#hscroll"); return; }
    amaga();
    if (history.state && history.state.car) history.back();
    else if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  }
  window.addEventListener("popstate", function () { if (!box.hidden && !(history.state && history.state.car)) amaga(); });

  cards.forEach(function (c) {
    c.querySelector(".pc-obre").addEventListener("click", function () { obre(c); });
  });
  box.querySelector(".car-tanca").addEventListener("click", tanca);
  box.querySelector(".car-ant").addEventListener("click", function () { mostra(i - 1); });
  box.querySelector(".car-seg").addEventListener("click", function () { mostra(i + 1); });
  box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("car-escena")) tanca(); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") tanca();
    else if (e.key === "ArrowLeft") mostra(i - 1);
    else if (e.key === "ArrowRight") mostra(i + 1);
    else if (e.key === "Tab") {
      // el focus es queda dins el carrusel (botons i vídeo), no passa a la pàgina de darrere
      var f = [].slice.call(box.querySelectorAll("button, video[controls]"));
      var ara = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(ara + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // lliscar amb el dit
  var x0 = null;
  media.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  media.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) mostra(dx < 0 ? i + 1 : i - 1);
  });

  // filtre per tipus d'obra (obres.html?tipus=obra-nova): amaga la resta i posa les que queden en files que omplen tot l'ample
  // sense retallar: a cada fila, l'amplada de cada foto és proporcional al seu format real (--fr, de width/height de la foto), i així totes fan la mateixa alçada
  var sec = document.querySelector(".obres-graella-sec"), botons = [].slice.call(document.querySelectorAll(".filtres a"));
  // files de dues; si en sobra una, l'última fila és de tres; una sola obra va sola
  function files(n) {
    if (n === 1) return [1];
    var f = [], parelles = n % 2 ? (n - 3) / 2 : n / 2;
    for (var i = 0; i < parelles; i++) f.push(2);
    if (n % 2) f.push(3);
    return f;
  }
  function filtra(t) {
    sec.classList.toggle("filtrat", !!t);
    var vis = [];
    cards.forEach(function (c) {
      var si = !t || c.getAttribute("data-tipus") === t;
      c.style.display = si ? "" : "none";
      c.style.removeProperty("--f"); c.style.removeProperty("--k1"); c.style.removeProperty("--fr"); c.classList.remove("sol");
      if (si && t) vis.push(c);
    });
    var k = 0;
    files(vis.length).forEach(function (mida) {
      var fila = vis.slice(k, k + mida), suma = 0;
      k += mida;
      var r = fila.map(function (c) {
        var font = c.querySelector(".pc-obre source"), im = c.querySelector(".pc-obre img");
        if (font && matchMedia(font.media).matches) im = font; // la foto que es veu en aquesta pantalla (p. ex. el bany, horitzontal a l'ordinador)
        return (im && im.getAttribute("width") / im.getAttribute("height")) || 1;
      });
      r.forEach(function (x) { suma += x; });
      fila.forEach(function (c, i) {
        c.style.setProperty("--fr", r[i]);
        c.style.setProperty("--f", r[i] / suma);
        c.style.setProperty("--k1", mida - 1);
        if (mida === 1) c.classList.add("sol");
      });
    });
    botons.forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-f") === t ? "true" : "false"); });
  }
  var obreF = document.querySelector(".filtres-obre");
  var mostraFiltres = function (o) { obreF.parentNode.classList.toggle("obert", o); obreF.setAttribute("aria-expanded", String(o)); };
  if (obreF) obreF.addEventListener("click", function () { mostraFiltres(obreF.getAttribute("aria-expanded") !== "true"); });
  botons.forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      if (obreF) mostraFiltres(false);
      var t = b.getAttribute("data-f");
      filtra(t);
      if (history.replaceState) history.replaceState(null, "", t ? "?tipus=" + t : location.pathname);
    });
  });
  var demanat = new URLSearchParams(location.search).get("tipus") || "";
  filtra(botons.some(function (b) { return b.getAttribute("data-f") === demanat; }) ? demanat : ""); // un tipus desconegut mostra totes

  // si s'arriba amb un enllaç a una obra (obres.html#piscines), s'obre directament
  function perHash() {
    var id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} // un enllaç mal format (#%) no ha d'aturar l'àlbum
    var c = id && document.getElementById(id);
    if (c && c.classList.contains("pc")) obre(c, true);
  }
  perHash();
  window.addEventListener("hashchange", perHash);

  // primera visita al mòbil: la mà toca la primera obra quan es veu
  var primera = document.querySelector(".pc:not([style*='display: none']) .pc-obre");
  if (primera && mobil.matches && !location.hash && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      if (box.hidden && primeraVegada("obres-toca")) guia(primera, "Toca", "guia-toca");
    }, { threshold: 0.6 }).observe(primera);
  }
})();
