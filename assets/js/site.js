/* JavaScript del sitio: menú en móvil, formulario de información y franja de la tarjeta poligénica de Servicios. Sin cookies ni almacenamiento. */
(function () {
  var boton = document.querySelector(".menu-boton");
  var nav = document.getElementById("nav-principal");
  if (!boton || !nav) return;
  boton.addEventListener("click", function () {
    var abierto = nav.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto ? "true" : "false");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("abierto")) {
      nav.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      boton.focus();
    }
  });
})();

/* Formulario «Solicitar más información» (servicios): prepara un correo con los datos; no envía nada a ningún servidor. */
(function () {
  var f = document.querySelector(".form-info"); if (!f) return;
  var etiqueta = function (el) { var l = el.closest("label"); return l && l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.textContent.trim() : el.name; };
  document.querySelectorAll("[data-interes]").forEach(function (a) {
    a.addEventListener("click", function () {
      var c = f.querySelector('input[name="interes"][value="' + a.getAttribute("data-interes") + '"]');
      if (c) c.checked = true;
    });
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var L = [];
    ["nombre", "correo", "organizacion", "perfil"].forEach(function (n) {
      var el = f.elements[n]; if (el && el.value.trim()) L.push(etiqueta(el) + ": " + el.value.trim());
    });
    var ints = [].slice.call(f.querySelectorAll('input[name="interes"]:checked')).map(function (c) { return "- " + c.getAttribute("data-txt").replace(/&amp;/g, "&"); });
    if (ints.length) { L.push(""); L.push(f.querySelector("legend").textContent + ":"); L = L.concat(ints); }
    var t = f.elements.tarifas;
    L.push(""); L.push(t.parentNode.textContent.trim() + ": " + (t.checked ? f.getAttribute("data-si") : f.getAttribute("data-no")));
    var m = f.elements.mensaje.value.trim();
    if (m) { L.push(""); L.push(m); }
    window.location.href = "mailto:" + f.getAttribute("data-para") + "?subject=" + encodeURIComponent(f.getAttribute("data-asunto")) + "&body=" + encodeURIComponent(L.join("\n"));
  });
})();

/* Tarjeta de fenotipo poligénico (servicios): franja de 142 variantes. Solo actúa si existe #strip. */
(function(){
  const g=document.getElementById("strip"); if(!g) return;
  const N=142, cols=48, x0=10, w=280/cols, y0=94;
  let seed=7; const rnd=()=>{seed=(seed*9301+49297)%233280; return seed/233280;};
  for(let i=0;i<N;i++){
    const c=i%cols, r=Math.floor(i/cols);
    const eff=rnd(); const dir=rnd();
    const fill= dir<0.42?"var(--pizarra-500)": dir<0.78?"var(--piedra-300)":"var(--ambar-500)";
    const rad= i===17?3.4: 1.2+eff*1.6;
    const el=document.createElementNS("http://www.w3.org/2000/svg","circle");
    el.setAttribute("cx",(x0+c*w+w/2).toFixed(1)); el.setAttribute("cy",(y0+r*8)); el.setAttribute("r",rad.toFixed(1)); el.setAttribute("fill",fill);
    if(i===17){ el.setAttribute("stroke","var(--texto)"); el.setAttribute("stroke-width","1"); }
    g.appendChild(el);
  }
  const t=document.createElementNS("http://www.w3.org/2000/svg","text");
  t.setAttribute("x",(x0+17*w+w/2+6).toFixed(1)); t.setAttribute("y",y0-5); t.setAttribute("font-size","7.5"); t.setAttribute("fill","var(--texto)"); t.setAttribute("font-family","'JetBrains Mono', monospace");
  t.textContent="ACTN3"; g.appendChild(t);
})();

/* Opiniones de participantes (formación): flechas de la tira y paso de una opinión completa a otra. Sin esto, la tira se desliza igual. */
(function () {
  var tira = document.querySelector(".opiniones-tira"); if (!tira) return;
  var nav = document.querySelector(".opiniones-nav"), cuenta = nav.querySelector(".opiniones-cuenta");
  var ant = nav.querySelector('[data-mover="-1"]'), sig = nav.querySelector('[data-mover="1"]'), t = tira.children;
  var suave = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  function paso() { return t.length > 1 ? t[1].offsetLeft - t[0].offsetLeft : tira.clientWidth; }
  function caben() { return Math.max(1, Math.floor((tira.clientWidth + 20) / paso())); }
  function estado() {
    var tope = tira.scrollWidth - tira.clientWidth, x = tira.scrollLeft, fin = x >= tope - 4, n = caben();
    nav.hidden = tope < 5; tira.classList.toggle("con-flechas", tope >= 5);
    var ultima = fin ? t.length : Math.min(t.length, Math.round(x / paso()) + n), primera = Math.max(1, ultima - n + 1);
    cuenta.textContent = (primera === ultima ? primera : primera + "\u2013" + ultima) + " / " + t.length;
    ant.disabled = x < 5; sig.disabled = fin;
  }
  nav.addEventListener("click", function (e) {
    var b = e.target.closest("[data-mover]"); if (b) tira.scrollBy({ left: b.getAttribute("data-mover") * paso() * caben(), behavior: suave });
  });
  tira.addEventListener("scroll", estado, { passive: true }); window.addEventListener("resize", estado); estado();
  var paneles = [].slice.call(document.querySelectorAll(".opinion-panel")); if (!paneles[0] || !paneles[0].showPopover) return;
  paneles.forEach(function (p, i) {
    p.querySelector(".opinion-pasar").hidden = false;
    p.querySelectorAll("[data-pasar]").forEach(function (b) {
      var d = +b.getAttribute("data-pasar"), otro = paneles[i + d];
      if (!otro) { b.disabled = true; return; }
      b.addEventListener("click", function () {
        p.hidePopover(); otro.showPopover(); otro.scrollTop = 0;
        var f = otro.querySelector('[data-pasar="' + d + '"]'); (f.disabled ? otro.querySelector(".boton") : f).focus();
      });
    });
  });
})();
