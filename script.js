/* ==========================================================================
   Laboratorio Koch · script.js
   Sin librerías externas. Todo el contenido es visible por defecto;
   los efectos solo lo mejoran y cada revelado tiene respaldo por geometría.
   ========================================================================== */
(function () {
  'use strict';

  /* Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos) */
  const WHATSAPP_NUMERO = '529625670137';
  /* WhatsApp propio de la Matriz (+52 962 140 3770); la Sucursal y el resto usan el número de arriba */
  const WHATSAPP_MATRIZ = '529621403770';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('rm');
  const desktopMQ = window.matchMedia('(min-width:1024px)');
  let vh = window.innerHeight;

  /* ---------- WhatsApp ---------- */
  function wa(texto, numero) {
    if (!WHATSAPP_NUMERO) return '#contacto';
    return 'https://wa.me/' + (numero || WHATSAPP_NUMERO) + '?text=' + encodeURIComponent(texto);
  }
  function setupWhatsApp() {
    $$('[data-wa]').forEach(function (a) {
      if (!WHATSAPP_NUMERO) { a.hidden = true; return; }
      a.href = wa(a.getAttribute('data-wa'), a.hasAttribute('data-wa-matriz') ? WHATSAPP_MATRIZ : '');
      a.target = '_blank';
      a.rel = 'noopener';
    });
    // El enlace "Quiero conocer Koch" va a #analisis; el resto de CTA quedan como WhatsApp.
    var conocer = $('.manif .link-arrow');
    if (conocer) { conocer.href = '#analisis'; conocer.removeAttribute('target'); conocer.removeAttribute('rel'); conocer.hidden = false; }
    if (!WHATSAPP_NUMERO) {
      var fw = $('#formWrap'); if (fw) fw.hidden = true;
    }
  }
  setupWhatsApp();

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  const ldCount = $('#ldCount');
  const t0 = performance.now();
  let loaderClosed = false;
  function closeLoader() {
    if (loaderClosed) return;
    loaderClosed = true;
    if (loader) {
      loader.classList.add('done');
      setTimeout(function () { loader.classList.add('gone'); }, 900);
    }
    document.body.classList.add('loaded');
    setTimeout(function () { var w = $('#waFloat'); if (w) w.classList.add('tip'); }, 4000);
  }
  (function countUp() {
    const dur = 1600;
    function step(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      if (ldCount) ldCount.textContent = Math.round(e * 100) + '%';
      if (p < 1 && !loaderClosed) requestAnimationFrame(step);
      else if (ldCount) ldCount.textContent = '100%';
    }
    requestAnimationFrame(step);
  })();
  function scheduleClose() {
    const wait = Math.max(0, 1650 - (performance.now() - t0));
    setTimeout(closeLoader, wait);
  }
  if (document.readyState === 'complete') scheduleClose();
  else window.addEventListener('load', scheduleClose);
  setTimeout(closeLoader, 2200); // tope duro

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger');
  const menu = $('#menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
    if (menu) menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  desktopMQ.addEventListener && desktopMQ.addEventListener('change', function () { setMenu(false); });

  /* ---------- Revelados (IntersectionObserver + geometría + barrido) ---------- */
  const revealEls = $$('.reveal, .io');
  const pending = new Set(revealEls);
  function markIn(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('in');
    if (el.id === 'cifras') runCounters();
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { markIn(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { io.observe(el); });
  }
  function sweep() {
    pending.forEach(function (el) {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) markIn(el);
    });
  }
  setTimeout(sweep, 2000);
  setTimeout(function () { // a los 3.5 s se revela todo
    Array.from(pending).forEach(markIn);
    var v = $('#ventana'); if (v && !scrubReady) v.classList.add('force');
  }, 3500);

  /* ---------- Contadores ---------- */
  let countersDone = false;
  function runCounters() {
    if (countersDone) return;
    countersDone = true;
    if (reduced) return;
    $$('[data-count]').forEach(function (el) {
      const target = parseFloat(el.getAttribute('data-count'));
      const start = performance.now();
      const dur = 1400;
      el.textContent = '0';
      (function tick(now) {
        const p = clamp((now - start) / dur, 0, 1);
        const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = Math.round(e * target);
        if (p < 1) requestAnimationFrame(tick); else el.textContent = target;
      })(start);
    });
  }

  /* ---------- Manifiesto: palabras ---------- */
  const manifTxt = $('#manifTxt');
  let words = [];
  (function splitWords() {
    if (!manifTxt) return;
    function walk(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = p;
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    }
    walk(manifTxt);
    words = $$('.w', manifTxt);
    if (reduced) { words.forEach(function (w) { w.classList.add('lit'); }); $$('.kw', manifTxt).forEach(function (k) { k.classList.add('lit'); }); }
  })();

  /* ---------- Bucle de scroll (scrub) ---------- */
  const hdr = $('#hdr');
  const progress = $('#progress');
  const big30 = $('#big30');
  const vent = $('#ventana');
  const ventTxt = $('#ventTxt');
  const proc = $('#proceso');
  const steps = $$('#steps .step');
  const pns = $$('.pbar .pn');
  const pfill = $('#pfill');
  const tube = $('.tube');
  const stage = $('#stage');
  const panels = $$('.panel');
  const stItems = $$('.st-item');
  const stDots = $$('.st-dots li');
  const domFoto = $('#domFoto');
  const kochTxt = $('#kochTxt');
  const lens = $('#lens');
  const sections = ['analisis', 'proceso', 'domicilio', 'horarios', 'sedes', 'preguntas'].map(function (id) { return $('#' + id); });
  const navLinks = $$('#nav a');
  const navInd = $('#navInd');
  let scrubReady = false;
  let lastStep = -1;
  let lastPanel = -1;
  let lastNav = -2;
  let ticking = false;
  const sy = function () { return window.pageYOffset || document.documentElement.scrollTop || 0; };

  function updateNavInd(idx) {
    if (!navInd) return;
    if (idx < 0 || !navLinks[idx] || !desktopMQ.matches) { navInd.style.opacity = '0'; return; }
    const a = navLinks[idx];
    navInd.style.opacity = '1';
    navInd.style.width = a.offsetWidth - 16 + 'px';
    navInd.style.transform = 'translateX(' + (a.offsetLeft + 8) + 'px)';
  }

  function scrub() {
    ticking = false;
    const y = sy();
    const doc = document.documentElement;
    const total = doc.scrollHeight - vh;
    if (progress) progress.style.transform = 'scaleX(' + (total > 0 ? clamp(y / total, 0, 1) : 0) + ')';
    if (hdr) hdr.classList.toggle('scrolled', y > 40);

    // Lente: parallax con el scroll
    if (lens) lens.style.setProperty('--sy', (y * 0.12).toFixed(1) + 'px');

    // Manifiesto
    if (manifTxt && words.length && !reduced) {
      const r = manifTxt.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0, 1);
      const n = words.length;
      const lit = p * 1.12 * n;
      words.forEach(function (w, i) {
        const a = clamp(lit - i, 0, 1);
        w.style.opacity = (0.16 + a * 0.84).toFixed(2);
        w.classList.toggle('lit', a > 0.5);
      });
      $$('.kw', manifTxt).forEach(function (k) {
        const ws = $$('.w', k);
        k.classList.toggle('lit', ws.length && ws[ws.length - 1].classList.contains('lit'));
      });
    }
    if (big30) {
      const r = big30.parentElement.getBoundingClientRect();
      const t = clamp((vh - r.top) / (vh + r.height), 0, 1);
      big30.style.transform = 'translateY(' + ((0.5 - t) * -160).toFixed(1) + 'px)';
    }

    // Imagen que se abre
    if (vent && !reduced) {
      const r = vent.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp(-r.top / span, 0, 1) : 1;
      const k = clamp(p * 1.6, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      vent.style.setProperty('--e', e.toFixed(4));
      if (ventTxt) ventTxt.classList.toggle('on', e > 0.55);
      scrubReady = true;
    } else if (vent && reduced) {
      if (ventTxt) ventTxt.classList.add('on');
      scrubReady = true;
    }

    // Análisis: panel activo (escritorio)
    if (panels.length && desktopMQ.matches && stage) {
      let best = 0, bestD = 1e9;
      panels.forEach(function (p, i) {
        const r = p.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh / 2);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best !== lastPanel) {
        lastPanel = best;
        stage.setAttribute('data-a', best);
        stItems.forEach(function (s, i) { s.classList.toggle('on', i === best); });
        stDots.forEach(function (d, i) { d.classList.toggle('on', i === best); });
      }
    }

    // Proceso
    if (proc && !reduced) {
      const r = proc.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
      const lvl = clamp(p / 0.92, 0, 1);
      if (tube) tube.style.setProperty('--p', lvl.toFixed(4));
      const idx = Math.min(3, Math.floor(p * 4));
      if (pfill) pfill.style.setProperty('--pb', (clamp(p / 0.92, 0, 1)).toFixed(4));
      if (idx !== lastStep) {
        lastStep = idx;
        steps.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
        pns.forEach(function (n, i) { n.classList.toggle('on', i <= idx); });
      }
      proc.classList.toggle('done', p >= 0.97);
    } else if (proc && reduced) {
      proc.classList.add('done');
    }

    // Foto de domicilio: parallax -24px
    if (domFoto && !reduced) {
      const r = domFoto.parentElement.getBoundingClientRect();
      const t = clamp((vh - r.top) / (vh + r.height), 0, 1);
      domFoto.style.setProperty('--py', (-24 * t).toFixed(1) + 'px');
    }

    // KOCH gigante del pie
    if (kochTxt && !reduced) {
      const r = kochTxt.getBoundingClientRect();
      const t = clamp((vh - r.top) / (vh + r.height * 0.5), 0, 1);
      kochTxt.style.setProperty('--kx', ((0.5 - t) * 160).toFixed(1) + 'px');
      kochTxt.style.transform = 'translateX(' + ((0.5 - t) * 160).toFixed(1) + 'px)';
    }

    // Navegación activa
    let act = -1;
    sections.forEach(function (s, i) {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top <= vh * 0.4 && r.bottom > vh * 0.4) act = i;
    });
    if (act !== lastNav) {
      lastNav = act;
      navLinks.forEach(function (a, i) { a.setAttribute('aria-current', i === act ? 'true' : 'false'); });
      updateNavInd(act);
    }

    sweep();
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(scrub); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; lastNav = -2; lastPanel = -1; onScroll(); sizeSeg(); }, { passive: true });
  scrub();
  window.addEventListener('load', scrub);

  /* ---------- Campos de partículas (canvas) ---------- */
  function makeField(canvas, host, density) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], running = false, visible = true, raf = 0;
    const pointer = { x: -9999, y: -9999, on: false };
    function build() {
      const mobile = window.innerWidth < 768;
      const n = Math.round((mobile ? 38 : 90) * density);
      parts = [];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 2 + Math.random() * 5,
          vy: 0.12 + Math.random() * 0.35,
          ph: Math.random() * 6.28, sw: 0.4 + Math.random() * 0.9,
          gold: Math.random() < 0.08, a: 0.35 + Math.random() * 0.45
        });
      }
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = host.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      const time = t * 0.001;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!reduced) {
          p.y -= p.vy;
          p.x += Math.sin(time * p.sw + p.ph) * 0.25;
          if (pointer.on) {
            const dx = pointer.x - p.x, dy = pointer.y - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 180 * 180) { p.x += dx * 0.0016; p.y += dy * 0.0016; }
          }
          if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
          if (p.x < -12) p.x = w + 12; else if (p.x > w + 12) p.x = -12;
        }
      }
      // líneas
      ctx.lineWidth = 1;
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const dx = parts[i].x - parts[j].x, dy = parts[i].y - parts[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14400) {
            const a = (1 - Math.sqrt(d2) / 120) * 0.28;
            ctx.strokeStyle = 'rgba(120,190,255,' + a.toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(parts[i].x, parts[i].y); ctx.lineTo(parts[j].x, parts[j].y); ctx.stroke();
          }
        }
      }
      // discos
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 0, p.x, p.y, p.r);
        if (p.gold) { g.addColorStop(0, 'rgba(255,240,190,' + p.a + ')'); g.addColorStop(1, 'rgba(214,169,43,0.08)'); }
        else { g.addColorStop(0, 'rgba(190,225,255,' + p.a + ')'); g.addColorStop(1, 'rgba(10,98,201,0.10)'); }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function loop(t) {
      if (!running) return;
      frame(t);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (reduced || running || !visible || document.hidden) return;
      running = true; raf = requestAnimationFrame(loop);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    frame(0);
    window.addEventListener('resize', function () { size(); frame(0); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); else stop(); }).observe(host);
    } else start();
    host.addEventListener('pointermove', function (e) {
      const r = host.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = true;
    }, { passive: true });
    host.addEventListener('pointerleave', function () { pointer.on = false; });
    start();
    return { start: start, stop: stop };
  }
  const hero = $('#inicio');
  makeField($('#campo'), hero, 1);
  makeField($('#campo2'), $('#contacto'), 0.4);

  /* ---------- Hero: inclinación con puntero / oscilación automática ---------- */
  (function heroTilt() {
    if (!lens || reduced) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, used = false, heroVisible = true, raf = 0;
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      used = true;
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ty = nx * 12; tx = -ny * 12; // hasta ~6°
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { used = false; });
    function loop(t) {
      if (!heroVisible || document.hidden) { raf = 0; return; }
      if (!used) { ty = Math.sin(t * 0.0006) * 5; tx = Math.cos(t * 0.0005) * 3.5; }
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      lens.style.setProperty('--tx', cx.toFixed(2) + 'deg');
      lens.style.setProperty('--ty', cy.toFixed(2) + 'deg');
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && heroVisible && !document.hidden) raf = requestAnimationFrame(loop); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; kick(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', kick);
    kick();
  })();

  /* ---------- Teléfono: inclinación con puntero ---------- */
  (function phoneTilt() {
    const wrap = $('#phoneWrap');
    if (!wrap || reduced) return;
    wrap.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      wrap.style.setProperty('--ry', (nx * 14).toFixed(1) + 'deg');
      wrap.style.setProperty('--rx', (-ny * 10).toFixed(1) + 'deg');
    }, { passive: true });
    wrap.addEventListener('pointerleave', function () { wrap.style.setProperty('--ry', '0deg'); wrap.style.setProperty('--rx', '0deg'); });
  })();

  /* ---------- Reloj / dial 24 h ---------- */
  (function dial() {
    const clock = $('#clock');
    const state = $('#state');
    const needle = $('#needle');
    if (!clock) return;
    let fmt, fmtDay;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      fmtDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short' });
    } catch (e) { return; }
    function update() {
      try {
        const parts = fmt.formatToParts(new Date());
        const g = function (t) { return parseInt((parts.find(function (p) { return p.type === t; }) || {}).value, 10); };
        let h = g('hour'), m = g('minute'), s = g('second');
        if (isNaN(h) || isNaN(m)) throw new Error('hora');
        if (h === 24) h = 0;
        clock.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
        if (needle) needle.setAttribute('transform', 'rotate(' + ((h + m / 60 + s / 3600) / 24 * 360).toFixed(2) + ' 200 200)');
        const day = fmtDay.format(new Date());
        const open = day !== 'Sun' && h >= 7 && h < 20;
        if (state) {
          state.hidden = false;
          state.classList.toggle('open', open);
          state.textContent = open ? 'Matriz abierta ahora' : 'Matriz cerrada · Urgencias 24 h';
        }
      } catch (err) {
        if (state) state.hidden = true;
      }
    }
    update();
    setInterval(update, 1000);
  })();

  /* ---------- Sedes: pestañas ---------- */
  const seg = $('#seg');
  const segInd = $('#segInd');
  const tabs = $$('#seg [role="tab"]');
  const sedePanels = $$('.sede-panel');
  function sizeSeg() {
    if (!segInd) return;
    const cur = tabs.find(function (t) { return t.getAttribute('aria-selected') === 'true'; }) || tabs[0];
    if (!cur) return;
    segInd.style.width = cur.offsetWidth + 'px';
    segInd.style.transform = 'translateX(' + (cur.offsetLeft - 5) + 'px)';
  }
  function selectTab(i, focus) {
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', k === i ? 'true' : 'false');
      t.tabIndex = k === i ? 0 : -1;
    });
    sedePanels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    sizeSeg();
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectTab((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectTab((i + tabs.length - 1) % tabs.length, true); }
    });
  });
  sizeSeg();
  setTimeout(sizeSeg, 600);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeSeg);

  /* ---------- Preguntas: apertura animada ---------- */
  (function faq() {
    const items = $$('#faqList details');
    items.forEach(function (d) {
      d.open = true; // con JS el contenedor controla la altura
      const sum = d.querySelector('summary');
      sum.setAttribute('aria-expanded', 'false');
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        const willOpen = !d.classList.contains('is-open');
        d.classList.toggle('is-open', willOpen);
        sum.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });
  })();

  /* ---------- Formulario → WhatsApp ---------- */
  (function form() {
    const f = $('#form');
    if (!f) return;
    const nombre = $('#f-nombre'), estudio = $('#f-estudio'), com = $('#f-com');
    const eN = $('#e-nombre'), eE = $('#e-estudio');
    function check() {
      let ok = true;
      if (!nombre.value.trim()) { eN.textContent = 'Escribe tu nombre para poder responderte.'; nombre.setAttribute('aria-invalid', 'true'); ok = false; }
      else { eN.textContent = ''; nombre.removeAttribute('aria-invalid'); }
      if (!estudio.value) { eE.textContent = 'Elige el estudio o servicio que te interesa.'; estudio.setAttribute('aria-invalid', 'true'); ok = false; }
      else { eE.textContent = ''; estudio.removeAttribute('aria-invalid'); }
      return ok;
    }
    nombre.addEventListener('input', function () { if (nombre.value.trim()) { eN.textContent = ''; nombre.removeAttribute('aria-invalid'); } });
    estudio.addEventListener('change', function () { if (estudio.value) { eE.textContent = ''; estudio.removeAttribute('aria-invalid'); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!WHATSAPP_NUMERO) return;
      if (!check()) { (nombre.getAttribute('aria-invalid') ? nombre : estudio).focus(); return; }
      const lugarEl = f.querySelector('input[name="lugar"]:checked');
      let msg = 'Hola, soy ' + nombre.value.trim() + '. Me interesa: ' + estudio.value + '.';
      if (lugarEl) msg += ' Prefiero: ' + lugarEl.value + '.';
      if (com.value.trim()) msg += ' ' + com.value.trim();
      window.open(wa(msg, lugarEl && lugarEl.value === 'En la Matriz' ? WHATSAPP_MATRIZ : ''), '_blank', 'noopener');
    });
  })();

  /* ---------- Respaldo: si el cargador no cierra por algún fallo ---------- */
  window.addEventListener('pageshow', function () { if (!loaderClosed) scheduleClose(); });
})();
