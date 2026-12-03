/* Presskit Carmona: construye las diapositivas a partir de la maquetación extraída del PDF
   (assets/slides.js) y anima la entrada y salida del contenido al deslizar. */
(() => {
  "use strict";
  const SLIDES = window.SLIDES;
  const MEDIA = window.CONCIERTOS || [];
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = document.getElementById("presskit");
  const animados = [];   // {el, slide, tipo, st, inner}
  const secciones = [];

  // anclas de cada apartado (página del PDF -> id)
  const IDS = { 3: "primeros-pasos", 5: "renaissance", 7: "sencillos" };
  const DESTINOS = ["#primeros-pasos", "#renaissance", "#sencillos", "#conciertos"];

  const h = (tag, cls, attrs = {}) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  function nuevaSlide(id) {
    const sec = h("section", "slide", id ? { id } : {});
    const stage = h("div", "stage");
    sec.appendChild(stage);
    main.appendChild(sec);
    secciones.push(sec);
    return { sec, stage };
  }

  function registrar(el, sec, tipo, y, inner) {
    // los elementos más altos entran y salen antes: da el efecto escalonado, orgánico
    animados.push({ el, sec, tipo, st: Math.max(0, Math.min(1, y / 1080)) * 0.2, inner });
  }

  /* ---------- 1. Portada ---------- */
  {
    const { sec, stage } = nuevaSlide("inicio");
    sec.classList.add("portada");
    const texto = h("img", "logo-texto", { src: "assets/texto-logo.svg", alt: "I'm Carmona" });
    const cara = h("button", "cara", { type: "button", "aria-label": "Entrar al presskit" });
    const latido = h("span", "latido");
    latido.appendChild(h("img", "", { src: "assets/cara.svg", alt: "" }));
    cara.appendChild(latido);
    // contacto en la portada: correo a la derecha y «Presskit_carmona» arriba a la izquierda
    const contacto = h("p", "ln contacto-portada");
    const mail = h("a", "", { href: "mailto:mcp271mcp@gmail.com" });
    mail.textContent = "mcp271mcp@gmail.com";
    contacto.appendChild(mail);
    Object.assign(contacto.style, { fontSize: "72px", right: "38px", top: "692px" });
    const nombre = h("p", "ln contacto-portada");
    nombre.textContent = "Presskit_carmona";
    Object.assign(nombre.style, { fontSize: "72px", left: "37px", top: "245px" });
    stage.append(texto, cara, nombre, contacto);
    cara.addEventListener("click", () => {
      cara.classList.add("pulsada");
      setTimeout(() => cara.classList.remove("pulsada"), 200);
      irA(secciones[1], 1100);
    });
    registrar(stage, sec, "bloque", 0);
    requestAnimationFrame(() => setTimeout(() => sec.classList.add("listo"), 120));
  }

  /* ---------- 2. Índice ---------- */
  {
    const { sec, stage } = nuevaSlide("indice");
    SLIDES[1].titles.forEach((t, i) => {
      const a = h("a", "titulo-indice", { href: DESTINOS[i] });
      a.textContent = t.text;
      a.style.left = t.x + "px";
      a.style.top = t.y + DY(24) + "px";
      a.addEventListener("click", (e) => {
        e.preventDefault();
        irA(document.querySelector(DESTINOS[i]), 1500);
      });
      stage.appendChild(a);
      registrar(a, sec, "texto", t.y + i * 40);
    });
    const linea = h("div", "desliza", { "aria-hidden": "true" });
    const flecha = h("div", "desliza-flecha", { "aria-hidden": "true" });
    stage.append(linea, flecha);
    window.__pista = [linea, flecha];
  }

  /* ---------- 3. Páginas 3 a 15 del PDF ---------- */
  // Desfase vertical entre la caja de texto del PDF y la de CSS (line-height: 1) para cada cuerpo.
  function DY(size) { return size * -0.14; }

  for (const pg of SLIDES.slice(2)) {
    const { sec, stage } = nuevaSlide(IDS[pg.page]);
    for (const im of pg.images) {
      const box = h("div", "im");
      Object.assign(box.style, { left: im.x + "px", top: im.y + "px", width: im.w + "px", height: im.h + "px" });
      const img = h("img", "", { src: im.src, alt: "", loading: "lazy", decoding: "async" });
      box.appendChild(img);
      stage.appendChild(box);
      registrar(box, sec, "imagen", im.y, img);
    }
    let urlPrevia = null;
    for (const ln of pg.lines) {
      const p = h("p", "ln" + (ln.bold ? " b" : "") + (ln.align === "center" ? " center" : ""));
      p.style.fontSize = ln.size + "px";
      p.style.top = ln.y + DY(ln.size) + "px";
      if (ln.align === "left") p.style.left = ln.x0 + "px";
      if (ln.align === "right") p.style.right = (1920 - ln.x1) + "px";
      const esURL = ln.text.startsWith("http");
      const continuacion = !esURL && urlPrevia && !ln.text.includes(" ");
      if (esURL || continuacion) {
        const a = h("a", "", { target: "_blank", rel: "noopener" });
        a.textContent = ln.text;
        if (esURL) {
          a.href = ln.text.replace(/-$/, "");
          urlPrevia = a;
        } else {
          // la URL estaba partida en dos líneas en el PDF: las dos líneas llevan al enlace completo
          urlPrevia.href = urlPrevia.textContent.replace(/-$/, "") + ln.text;
          a.href = urlPrevia.href;
          urlPrevia = null;
        }
        p.appendChild(a);
      } else {
        p.textContent = ln.text;
        urlPrevia = null;
      }
      stage.appendChild(p);
      registrar(p, sec, "texto", ln.y);
    }
  }

  /* ---------- 4. Conciertos: galería ---------- */
  // rejilla de 4 columnas × 2 filas dentro de la caja de las páginas del PDF (x 205–1715, y 220–860).
  // Cada elemento ocupa w columnas y h filas (por defecto 1×1); cuando no cabe, empieza otra diapositiva.
  const COLS = 4, FILAS = 2, X0 = 205.1, X1 = 1715.6, Y0 = 220, Y1 = 860, GAP = 12;
  const items = MEDIA.length ? MEDIA : Array.from({ length: 8 }, (_, i) => ({ tipo: i % 3 === 1 ? "video" : "foto", hueco: true }));
  const cw = (X1 - X0 - GAP * (COLS - 1)) / COLS, ch = (Y1 - Y0 - GAP * (FILAS - 1)) / FILAS;
  const paginas = [];
  {
    let libre = null, pag = null;
    const nueva = () => { libre = Array.from({ length: FILAS }, () => Array(COLS).fill(true)); pag = []; paginas.push(pag); };
    const cabe = (c, r, w, hh) => { for (let y = r; y < r + hh; y++) for (let x = c; x < c + w; x++) if (y >= FILAS || x >= COLS || !libre[y][x]) return false; return true; };
    nueva();
    items.forEach((it, idx) => {
      const w = Math.min(it.w || 1, COLS), hh = Math.min(it.h || 1, FILAS);
      const hueco = () => { for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) if (cabe(c, r, w, hh)) return [c, r]; return null; };
      let pos = hueco();
      if (!pos) { nueva(); pos = hueco(); }
      const [c, r] = pos;
      for (let y = r; y < r + hh; y++) for (let x = c; x < c + w; x++) libre[y][x] = false;
      pag.push({ it, idx, c, r, w, hh });
    });
  }
  paginas.forEach((pag, n) => {
    const { sec, stage } = nuevaSlide(n === 0 ? "conciertos" : null);
    sec.classList.add("galeria");
    const t = h("p", "ln b");
    t.textContent = "04_Conciertos";
    Object.assign(t.style, { fontSize: "30px", left: X0 + "px", top: 189.5 + DY(30) + "px" });
    stage.appendChild(t);
    registrar(t, sec, "texto", 189.5);
    for (const { it, idx, c, r, w, hh } of pag) {
      const x = X0 + c * (cw + GAP), y = Y0 + r * (ch + GAP);
      const btn = h("button", "g-item im", { type: "button", "aria-label": (it.tipo === "video" ? "Ver vídeo " : "Ver foto ") + (idx + 1) });
      Object.assign(btn.style, { left: x + "px", top: y + "px", width: w * cw + (w - 1) * GAP + "px", height: hh * ch + (hh - 1) * GAP + "px" });
      btn.appendChild(miniatura(it, idx));
      if (it.tipo === "video" && !it.hueco) btn.appendChild(h("span", "g-play", { "aria-hidden": "true" }));
      btn.addEventListener("click", () => abrirVisor(idx));
      stage.appendChild(btn);
      registrar(btn, sec, "imagen", y + c * 30, btn.firstElementChild);
    }
  });


  function hueco(it, n) {
    const d = h("div", "g-hueco");
    d.appendChild(h("span", "g-icono " + it.tipo));
    const l = h("span");
    l.textContent = (it.tipo === "video" ? "Vídeo " : "Foto ") + n;
    d.appendChild(l);
    return d;
  }
  function miniatura(it, idx) {
    if (it.hueco) return hueco(it, idx + 1);
    if (it.tipo === "video") {
      const v = h("video", "", { muted: "", loop: "", playsinline: "", preload: "metadata" });
      v.muted = true;
      v.src = it.previa || it.src; // en la rejilla, versión ligera sin sonido si existe
      if (it.poster) v.poster = it.poster;
      return v;
    }
    return h("img", "", { src: it.mini || it.src, alt: it.alt || "", loading: "lazy", decoding: "async" });
  }

  /* ---------- visor ---------- */
  const lb = document.getElementById("lightbox");
  const lbMedia = lb.querySelector(".lb-media");
  let actual = 0;
  function mostrar(i) {
    actual = (i + items.length) % items.length;
    const it = items[actual];
    lbMedia.innerHTML = "";
    let el;
    if (it.hueco) el = hueco(it, actual + 1);
    else if (it.tipo === "video") {
      el = h("video", "", { controls: "", playsinline: "", autoplay: "" });
      el.src = it.src;
      if (it.poster) el.poster = it.poster;
    } else el = h("img", "", { src: it.src, alt: it.alt || "" });
    lbMedia.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("visible")));
    lb.querySelector(".lb-contador").textContent = `${actual + 1} / ${items.length}`;
  }
  function abrirVisor(i) {
    lb.hidden = false;
    document.body.classList.add("bloqueado");
    mostrar(i);
    requestAnimationFrame(() => lb.classList.add("abierto"));
  }
  function cerrarVisor() {
    lb.classList.remove("abierto");
    document.body.classList.remove("bloqueado");
    setTimeout(() => { lb.hidden = true; lbMedia.innerHTML = ""; }, 450);
  }
  lb.querySelector(".lb-cerrar").onclick = cerrarVisor;
  lb.querySelector(".lb-prev").onclick = () => mostrar(actual - 1);
  lb.querySelector(".lb-next").onclick = () => mostrar(actual + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) cerrarVisor(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") cerrarVisor();
    if (e.key === "ArrowRight") mostrar(actual + 1);
    if (e.key === "ArrowLeft") mostrar(actual - 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- desplazamiento suave a un apartado ---------- */
  let anim = null;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function irA(sec, dur = 1200) {
    if (!sec) return;
    const desde = scrollY, hasta = sec.offsetTop, t0 = performance.now();
    if (reducido) return scrollTo(0, hasta);
    document.documentElement.classList.add("sin-snap");
    cancelAnimationFrame(anim);
    const paso = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, desde + (hasta - desde) * easeInOut(t));
      if (t < 1) anim = requestAnimationFrame(paso);
      else document.documentElement.classList.remove("sin-snap");
    };
    anim = requestAnimationFrame(paso);
  }
  const cortar = () => { if (anim) { cancelAnimationFrame(anim); anim = null; document.documentElement.classList.remove("sin-snap"); } };
  addEventListener("wheel", cortar, { passive: true });
  addEventListener("touchstart", cortar, { passive: true });

  /* ---------- escala del lienzo 1920×1080 ---------- */
  function escalar() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    document.documentElement.style.setProperty("--s", s);
  }
  addEventListener("resize", () => { escalar(); pedir(); });
  escalar();

  /* ---------- aparición y desaparición al deslizar ---------- */
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const suave = (t) => t * t * (3 - 2 * t);
  let pendiente = false;
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }

  function pintar() {
    pendiente = false;
    const vh = innerHeight;
    const d = new Map();
    for (const sec of secciones) {
      const r = sec.getBoundingClientRect();
      d.set(sec, (r.top + r.height / 2 - vh / 2) / vh); // 0 = centrada, >0 por debajo, <0 por encima
    }
    for (const a of animados) {
      const dist = d.get(a.sec);
      if (Math.abs(dist) > 1.2) continue;
      // entrada (por debajo) y salida (por encima) con retardo por elemento
      const a0 = dist > 0 ? clamp((dist - 0.1 - a.st) / 0.7) : clamp((-dist - 0.15 - a.st) / 0.6);
      const e = reducido ? 0 : suave(a0);
      const dir = dist > 0 ? 1 : -1;
      if (a.tipo === "imagen") {
        // cortina: se descubre desde abajo al entrar y se recoge hacia arriba al salir
        const top = dir > 0 ? e * 100 : 0, bot = dir < 0 ? e * 100 : 0;
        a.el.style.clipPath = `inset(${top}% 0 ${bot}% 0)`;
        a.el.style.transform = `translate3d(0, ${dir * e * 50}px, 0)`;
        if (a.inner) a.inner.style.transform = `scale(${1 + e * 0.18})`;
      } else if (a.tipo === "texto") {
        a.el.style.opacity = 1 - e;
        a.el.style.transform = `translate3d(0, ${dir * e * 70}px, 0)`;
        a.el.style.filter = e > 0.01 ? `blur(${e * 7}px)` : "none";
      } else {
        // portada completa: se aleja y difumina al bajar
        a.el.style.opacity = 1 - e;
        a.el.style.filter = e > 0.01 ? `blur(${e * 10}px)` : "none";
        a.el.style.transform = `translate(-50%, -50%) scale(calc(var(--s) * ${1 - e * 0.08}))`;
      }
    }
    // pista de «desliza»: se va en cuanto el espectador baja del índice
    const di = d.get(secciones[1]);
    window.__pista.forEach((el) => el.classList.toggle("oculto", di < -0.08));
    // vídeos de la galería: solo se reproducen si su diapositiva está a la vista
    document.querySelectorAll(".galeria").forEach((g) => {
      const vis = Math.abs(d.get(g)) < 0.6;
      g.querySelectorAll(".g-item video").forEach((v) => { vis ? v.play().catch(() => {}) : v.pause(); });
    });
  }
  addEventListener("scroll", pedir, { passive: true });
  pintar();
  document.fonts && document.fonts.ready.then(pedir);
})();
