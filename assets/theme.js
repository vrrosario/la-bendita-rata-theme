/* La Bendita Rata — theme.js (v3, limpio) */
(function () {
  'use strict';
  var T = window.theme || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- utilidades ---------- */
  function money(cents) {
    var f = T.moneyFormat || '${{amount}}';
    var v = (cents / 100).toFixed(2);
    var parts = v.split('.');
    var withComma = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1];
    return f.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) {
      if (k === 'amount_no_decimals') return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (k === 'amount_with_comma_separator') return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + parts[1];
      return withComma;
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function handleize(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function fileKey(url) { return String(url || '').split('?')[0].split('/').pop().replace(/_\d+x\d*(?=\.)/, '').toLowerCase(); }
  function sized(url, w) { return String(url).replace(/(\.[a-z]+)(\?|$)/i, '_' + w + 'x$1$2'); }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }
  // '/' en español, '/en/' en inglés
  function rootPath() { return String(T.routes.root || '/').replace(/\/*$/, '/'); }
  function lock(on) { document.body.classList.toggle('is-locked', !!on); }

  /* ---------- loader: una vez por sesión, ~1.5 s ---------- */
  function initLoader() {
    var l = $('#loader');
    if (!l || document.documentElement.classList.contains('no-loader')) return;
    var done = false;
    function hide() {
      if (done) return; done = true;
      l.classList.add('is-out');
      try { sessionStorage.setItem('lbr_loaded', '1'); } catch (e) {}
      setTimeout(function () { l.remove(); }, 600);
    }
    setTimeout(hide, 1500);
    l.addEventListener('click', hide);
  }

  /* ---------- cursor: solo el aplastado al hacer clic ---------- */
  function initCursor() {
    if (!document.body.classList.contains('custom-cursor')) return;
    var t;
    document.addEventListener('mousedown', function () {
      document.body.classList.add('fly-squash');
      clearTimeout(t); t = setTimeout(function () { document.body.classList.remove('fly-squash'); }, 180);
    });
  }

  /* ---------- header ---------- */
  function initHeader() {
    var h = $('#header'); if (!h || h.classList.contains('header--solid')) return;
    var on = function () { h.classList.toggle('is-scrolled', window.scrollY > 60); };
    window.addEventListener('scroll', on, { passive: true }); on();
  }
  function closeMenu() {
    var b = $('#burger'), m = $('#mobileMenu'); if (!b || !m) return;
    b.setAttribute('aria-expanded', 'false'); m.classList.remove('is-open');
    document.body.classList.remove('menu-open'); lock(false);
  }

  /* ---------- banner ---------- */
  function initMarquee() {
    $$('[data-marquee]').forEach(function (mq) {
      var track = $('.marquee-track', mq); if (!track) return;
      var speed = parseFloat(mq.getAttribute('data-speed')) || 70;
      var item = track.innerHTML;
      function build() {
        track.classList.remove('is-running');
        track.innerHTML = item;
        var first = track.firstElementChild; if (!first) return;
        var gap = parseFloat(getComputedStyle(track).columnGap) || 48;
        var unit = first.offsetWidth + gap;
        if (!unit) return;
        var copies = Math.ceil((window.innerWidth * 2) / unit) + 1;
        var html = ''; for (var i = 0; i < copies; i++) html += item;
        track.innerHTML = html;
        if (reduceMotion) return;
        track.style.setProperty('--mq-dist', unit + 'px');
        track.style.setProperty('--mq-dur', (unit / speed) + 's');
        track.classList.add('is-running');
      }
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
      var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    });
  }

  /* ---------- vídeo del hero (la foto se queda debajo hasta que el vídeo arranca) ---------- */
  function initHeroVideo() {
    var vids = $$('[data-hero-video]');
    if (!vids.length || reduceMotion) return;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    var active = null;
    function choose() {
      var pick = vids.filter(function (v) { var m = v.getAttribute('data-media'); return m === 'all' || window.matchMedia(m).matches; })[0];
      if (pick === active) return;
      if (active) { active.pause(); active.classList.remove('is-playing'); }
      active = pick;
      if (!pick) return;
      if (!pick.getAttribute('src')) {
        pick.addEventListener('playing', function () { pick.classList.add('is-playing'); }, { once: true });
        pick.src = pick.getAttribute('data-src');
      }
      var p = pick.play();
      if (p && p.catch) p.catch(function () {});
    }
    var start = function () { choose(); var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(choose, 250); }); };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  }

  /* ---------- carrito ---------- */
  function openCart() {
    var d = $('#cartDrawer'), b = $('#cartBackdrop'); if (!d) return;
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); if (b) b.classList.add('open'); lock(true);
  }
  function closeCart() {
    var d = $('#cartDrawer'), b = $('#cartBackdrop'); if (!d) return;
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); if (b) b.classList.remove('open'); lock(false);
  }
  function setCount(n) {
    var c = $('#cartCount'); if (!c) return;
    c.textContent = n; c.classList.toggle('is-empty', !n);
  }
  function refreshCart() {
    return Promise.all([
      fetch(T.routes.cart, { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }),
      fetch((T.routes.root || '/') + '?section_id=cart-drawer').then(function (r) { return r.text(); })
    ]).then(function (res) {
      setCount(res[0].item_count);
      var doc = new DOMParser().parseFromString(res[1], 'text/html');
      var fresh = doc.querySelector('#cartDrawer'), cur = $('#cartDrawer');
      if (fresh && cur) { cur.innerHTML = fresh.innerHTML; }
    });
  }

  /* ---------- producto (página y quick view comparten esto) ---------- */
  function variantsOf(root) { try { return JSON.parse($('[data-variants]', root).textContent); } catch (e) { return []; } }
  function optIndex(root, kind) { var f = $('.opt--' + kind, root); return f ? parseInt(f.getAttribute('data-opt'), 10) : -1; }
  function picked(f) { return $('[aria-checked="true"]', f); }
  function selected(root) { return $$('.opt', root).map(function (f) { var c = picked(f); return c ? c.getAttribute('data-value') : null; }); }
  function findVariant(root) {
    var sel = selected(root);
    return variantsOf(root).filter(function (v) {
      return sel.every(function (val, i) { return v['option' + (i + 1)] === val; });
    })[0] || null;
  }
  function colorValue(root) { var f = $('.opt--color', root); var c = f && picked(f); return c ? c.getAttribute('data-value') : ''; }
  function pick(btn) { $$('[role="radio"]', btn.closest('.opt')).forEach(function (b) { b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); }); }

  // Muestra al instante la miniatura (ya cargada) y cambia a la grande cuando llega.
  function setMain(gallery, thumb) {
    var main = $('[data-gallery-main]', gallery);
    if (main) {
      var small = $('img', thumb), large = thumb.getAttribute('data-large'), set = thumb.getAttribute('data-srcset') || '';
      var token = String(Date.now() + Math.random()); main.setAttribute('data-token', token);
      if (small && small.complete && small.currentSrc) { main.removeAttribute('srcset'); main.src = small.currentSrc; }
      var pre = new Image();
      if (set) { pre.sizes = main.sizes || '(min-width: 769px) 50vw, 100vw'; pre.srcset = set; }
      pre.src = large;
      var swap = function () { if (main.getAttribute('data-token') !== token) return; if (set) main.srcset = set; else main.removeAttribute('srcset'); main.src = large; };
      if (pre.complete) swap(); else { pre.onload = swap; pre.onerror = swap; }
    }
    $$('.thumb', gallery).forEach(function (t) { t.removeAttribute('aria-current'); });
    thumb.setAttribute('aria-current', 'true');
    updateCount(gallery);
  }

  // Contador 1|N y deslizar entre fotos (movil, sin miniaturas a la vista).
  function visibleThumbs(gallery) { return $$(".thumb", gallery).filter(function (t) { return !t.hidden; }); }
  function updateCount(gallery) {
    var c = $("[data-gallery-count]", gallery); if (!c) return;
    var vis = visibleThumbs(gallery), cur = vis.filter(function (t) { return t.getAttribute("aria-current") === "true"; })[0];
    var i = Math.max(0, vis.indexOf(cur));
    c.textContent = (i + 1) + "|" + vis.length; c.hidden = vis.length < 2;
  }
  function initSwipe() {
    $$("[data-gallery]").forEach(function (g) {
      // Pase automatico en movil hasta que la persona toque algo de la ficha.
      var mq = window.matchMedia("(max-width: 768px)"), still = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.matches && !still.matches) {
        var timer = setInterval(function () {
          if (document.hidden) return;
          var r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
          var vis = visibleThumbs(g); if (vis.length < 2) return;
          var cur = vis.filter(function (t) { return t.getAttribute("aria-current") === "true"; })[0];
          setMain(g, vis[(Math.max(0, vis.indexOf(cur)) + 1) % vis.length]);
        }, 3500);
        var root = g.closest("[data-product]") || g;
        var stop = function () { clearInterval(timer); root.removeEventListener("click", stop); g.removeEventListener("touchstart", stop); };
        root.addEventListener("click", stop); g.addEventListener("touchstart", stop, { passive: true });
      }
      var box = $(".gallery-main", g); if (!box) return;
      var x0 = null, y0 = 0;
      box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      box.addEventListener("touchend", function (e) {
        if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        var vis = visibleThumbs(g); if (vis.length < 2) return;
        var cur = vis.filter(function (t) { return t.getAttribute("aria-current") === "true"; })[0];
        var i = Math.max(0, vis.indexOf(cur)) + (dx < 0 ? 1 : -1);
        setMain(g, vis[(i + vis.length) % vis.length]);
      }, { passive: true });
    });
  }

  /* ---------- tarjetas: el color cambia con el puntero ---------- */
  function cardDots(card) { return $$('.card-dot', card); }
  function cardShow(card, i) {
    var dots = cardDots(card), img = $('[data-card-img]', card); if (!img || !dots[i]) return;
    if (dots[i].getAttribute('aria-pressed') === 'true') return;
    dots.forEach(function (d, j) { d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    img.removeAttribute('loading');
    img.srcset = dots[i].getAttribute('data-srcset');
  }
  function cardPreload(card) {
    if (card._pre) return; card._pre = 1;
    var img = $('[data-card-img]', card);
    cardDots(card).forEach(function (d) { var p = new Image(); p.sizes = img ? img.sizes : '25vw'; p.srcset = d.getAttribute('data-srcset'); });
  }
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointerover', function (e) {
      var m = e.target.closest && e.target.closest('[data-card-swap]'); if (m) cardPreload(m.closest('.card'));
    });
    document.addEventListener('pointermove', function (e) {
      var m = e.target.closest && e.target.closest('[data-card-swap]'); if (!m) return;
      var card = m.closest('.card'), n = cardDots(card).length, r = m.getBoundingClientRect();
      cardShow(card, Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * n))));
    });
    document.addEventListener('pointerout', function (e) {
      var m = e.target.closest && e.target.closest('[data-card-swap]'); if (!m || m.contains(e.relatedTarget)) return;
      cardShow(m.closest('.card'), 0);
    });
  }

  /* ---------- barra de compra en escritorio: aparece en cuanto se hace scroll ---------- */
  (function () {
    var pp = $('.pp[data-product]'), bar = $('[data-buy-bar]');
    if (!pp || !bar) return;
    var btn = $('[data-buy-btn]', pp), price = $('[data-price]', pp), bb = $('[data-bar-btn]', bar), bp = $('[data-bar-price]', bar);
    if (!btn || !bb) return;
    function sync() { bb.textContent = btn.textContent; bb.disabled = btn.disabled; if (price && bp) bp.textContent = price.textContent; }
    var mo = new MutationObserver(sync);
    mo.observe(btn, { childList: true, characterData: true, subtree: true, attributes: true });
    if (price) mo.observe(price, { childList: true, characterData: true, subtree: true });
    sync();
    var wide = window.matchMedia('(min-width: 769px)');
    var ticking = false;
    function check() {
      ticking = false;
      var on = wide.matches && (window.scrollY || document.documentElement.scrollTop) > 10;
      if (on !== bar.classList.contains('is-on')) { bar.classList.toggle('is-on', on); bb.tabIndex = on ? 0 : -1; }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    check();
    bb.addEventListener('click', function () {
      btn.click();
      setTimeout(function () { var m = $('[data-form-msg]', pp); if (m && m.textContent.trim()) m.closest('form').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
    });
  })();

  // Fotos de un color, en orden: el mock plano primero, las lifestyle despues.
  function photosFor(root, color) {
    var g = $('[data-gallery]', root); if (!g || !color) return [];
    var thumbs = $$('.thumb', g);
    var h = handleize(color), low = color.toLowerCase();
    // Coincidencia exacta 'color <nombre> -' en el alt, para que Black no traiga Graphite Black.
    var exact = 'color ' + low + ' -';
    var show = thumbs.filter(function (t) { return (t.getAttribute('data-alt') || '').indexOf(exact) > -1; });
    if (!show.length) show = thumbs.filter(function (t) {
      return (t.getAttribute('data-key') || '').indexOf(h) > -1 || (t.getAttribute('data-alt') || '').indexOf(low) > -1;
    });
    if (!show.length) {
      var ci = optIndex(root, 'color'), key = '';
      variantsOf(root).some(function (v) {
        if (v['option' + (ci + 1)] === color && v.featured_image) { key = fileKey(v.featured_image.src); return true; }
        return false;
      });
      show = thumbs.filter(function (t) { return key && t.getAttribute('data-key') === key; });
    }
    function isLife(t) { return ((t.getAttribute('data-key') || '') + ' ' + (t.getAttribute('data-alt') || '')).indexOf('lifestyle') > -1; }
    return show.filter(function (t) { return !isLife(t); }).concat(show.filter(isLife)).slice(0, 7);
  }

  // Posicion de la foto que se esta viendo (0 = la primera).
  function curPos(g) {
    var vis = visibleThumbs(g), cur = vis.filter(function (t) { return t.getAttribute('aria-current') === 'true'; })[0];
    return Math.max(0, vis.indexOf(cur));
  }

  // Cambia solo la foto grande, sin tocar las miniaturas (para la vista previa).
  function previewMain(g, thumb) {
    var main = $('[data-gallery-main]', g); if (!main || !thumb) return;
    var large = thumb.getAttribute('data-large'), set = thumb.getAttribute('data-srcset') || '';
    var token = String(Date.now() + Math.random()); main.setAttribute('data-token', token);
    var pre = new Image();
    if (set) { pre.sizes = main.sizes || '(min-width: 769px) 50vw, 100vw'; pre.srcset = set; }
    pre.src = large;
    var swap = function () { if (main.getAttribute('data-token') !== token) return; if (set) main.srcset = set; else main.removeAttribute('srcset'); main.src = large; };
    if (pre.complete) swap(); else { pre.onload = swap; pre.onerror = swap; }
  }

  // Solo fotos del color elegido. Con keep, se queda en la misma posicion (foto 2 -> foto 2 del nuevo color).
  function filterGallery(root, keep) {
    var g = $('[data-gallery]', root); if (!g) return;
    var thumbs = $$('.thumb', g);
    var pos = keep ? curPos(g) : 0;
    var show = photosFor(root, colorValue(root));
    if (!show.length) show = thumbs.slice(0, 1);
    thumbs.forEach(function (t) { t.hidden = show.indexOf(t) === -1; });
    var row = $('[data-gallery-thumbs]', g);
    if (row) { show.forEach(function (t) { row.appendChild(t); }); row.hidden = show.length < 2; }
    g.removeAttribute('data-preview');
    if (show.length) setMain(g, show[Math.min(pos, show.length - 1)]);
  }

  // Vista previa del color al pasar el raton por la muestra (solo con raton).
  function endPreview(g) {
    if (!g.hasAttribute('data-preview')) return;
    g.removeAttribute('data-preview');
    var cur = $('.thumb[aria-current="true"]', g); if (cur) previewMain(g, cur);
  }
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointerover', function (e) {
      var sw = e.target.closest ? e.target.closest('.opt--color .swatch') : null;
      if (!sw) { $$('[data-gallery][data-preview]').forEach(endPreview); return; }
      var root = sw.closest('[data-product]'); if (!root) return;
      var g = $('[data-gallery]', root); if (!g) return;
      var val = sw.getAttribute('data-value');
      if (val === colorValue(root)) { endPreview(g); return; }
      if (g.getAttribute('data-preview') === val) return;
      var list = photosFor(root, val); if (!list.length) return;
      g.setAttribute('data-preview', val);
      previewMain(g, list[Math.min(curPos(g), list.length - 1)]);
    });
  }

  // Oculta tallas que no existen para el color elegido.
  function filterSizes(root) {
    var si = optIndex(root, 'size'); if (si < 0) return;
    var ci = optIndex(root, 'color'), color = colorValue(root), vs = variantsOf(root);
    var firstOk = null, needMove = false;
    $$('.opt--size .chip', root).forEach(function (chip) {
      var size = chip.getAttribute('data-value');
      var ok = vs.some(function (v) { return v['option' + (si + 1)] === size && (ci < 0 || v['option' + (ci + 1)] === color); });
      chip.hidden = !ok;
      if (ok && !firstOk) firstOk = chip;
      if (!ok && chip.getAttribute('aria-checked') === 'true') needMove = true;
    });
    if (needMove && firstOk) pick(firstOk);
  }

  function syncProduct(root) {
    filterSizes(root);
    $$('.opt', root).forEach(function (f) { var c = picked(f), o = $('[data-opt-value]', f); if (c && o) o.textContent = c.getAttribute('data-value'); });
    var v = findVariant(root);
    var btn = $('[data-buy-btn]', root), id = $('[data-variant-id]', root), price = $('[data-price]', root);
    if (!btn) return;
    if (!v) { btn.disabled = true; btn.textContent = T.strings.unavailable; return; }
    if (id) id.value = v.id;
    if (price) price.textContent = money(v.price);
    btn.disabled = !v.available;
    btn.textContent = v.available ? T.strings.addToCart : T.strings.soldOut;
  }

  function initProduct(root) { filterSizes(root); filterGallery(root); syncProduct(root); }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.opt [role="radio"]'); if (!btn) return;
    var root = btn.closest('[data-product]'); if (!root) return;
    e.preventDefault();
    pick(btn);
    if (btn.closest('.opt--color')) { filterSizes(root); filterGallery(root, true); }
    syncProduct(root);
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-buy-form]'); if (!form) return;
    e.preventDefault();
    var btn = $('[data-buy-btn]', form), msg = $('[data-form-msg]', form);
    if (msg) msg.textContent = '';
    if (!btn || btn.disabled) return;
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = T.strings.adding;
    var qty = $('[name="quantity"]', form);
    var body = new FormData();
    body.append('id', $('[name="id"]', form).value);
    body.append('quantity', Math.max(1, parseInt(qty ? qty.value : 1, 10) || 1));
    fetch(T.routes.cartAdd, { method: 'POST', headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: body })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || res.d.status) throw new Error(res.d.description || res.d.message || T.strings.error);
        return refreshCart().then(function () { closeQuickView(); openCart(); toast(T.strings.added); });
      })
      .catch(function (err) { if (msg) msg.textContent = err.message || T.strings.error; })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  /* ---------- quick view ---------- */
  var swatchHex = {};
  String(T.swatches || '').split(';').forEach(function (p) { var kv = p.trim().split('|'); if (kv.length === 2) swatchHex[kv[0]] = kv[1]; });
  var lastFocus = null;
  var keyboardMode = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') keyboardMode = true; });
  document.addEventListener('pointerdown', function () { keyboardMode = false; });

  function isSize(name) { name = name.toLowerCase(); return name.indexOf('talla') > -1 || name.indexOf('size') > -1; }

  function renderQuickView(p) {
    var body = $('#qvBody');
    var vs = p.variants;
    var first = vs.filter(function (v) { return v.available; })[0] || vs[0];
    var alts = {};
    (p.media || []).forEach(function (m) { if (m.src) alts[fileKey(m.src)] = (m.alt || '').toLowerCase(); });

    var thumbs = p.images.map(function (url, i) {
      var key = fileKey(url);
      return '<button type="button" class="thumb" data-key="' + esc(key) + '" data-alt="' + esc(alts[key] || '') + '" data-large="' + esc(sized(url, 900)) + '" aria-label="' + esc(T.strings.photo) + ' ' + (i + 1) + '"><img src="' + esc(sized(url, 200)) + '" alt="" width="91" height="91" loading="lazy"></button>';
    }).join('');

    var single = vs.length === 1 && /^default/i.test(vs[0].title);
    var opts = single ? '' : p.options.map(function (o, i) {
      var name = typeof o === 'string' ? o : o.name;
      var label = isSize(name) ? T.strings.size : (name.toLowerCase() === 'color' ? T.strings.color : name);
      var values = o.values || vs.map(function (v) { return v['option' + (i + 1)]; }).filter(function (x, j, a) { return a.indexOf(x) === j; });
      var size = isSize(name), cur = first['option' + (i + 1)];
      var items = values.map(function (val) {
        var a = ' data-value="' + esc(val) + '" role="radio" aria-checked="' + (val === cur ? 'true' : 'false') + '"';
        if (size) return '<button type="button" class="chip"' + a + '><span>' + esc(val) + '</span></button>';
        return '<button type="button" class="swatch"' + a + '><span class="swatch-dot" style="background:' + (swatchHex[val.toLowerCase()] || '#e6e6e6') + '"></span><span class="swatch-name">' + esc(val) + '</span></button>';
      }).join('');
      return '<div role="radiogroup" aria-label="' + esc(label) + '" class="opt ' + (size ? 'opt--size' : 'opt--color') + '" data-opt="' + i + '"><p class="opt-label">' + esc(label) + ' <span data-opt-value>' + esc(cur) + '</span></p><div class="opt-values">' + items + '</div></div>';
    }).join('');

    body.innerHTML =
      '<div class="gallery" data-gallery>' +
        '<div class="gallery-main"><img data-gallery-main src="' + esc(sized(p.featured_image || p.images[0] || '', 900)) + '" alt="' + esc(p.title) + '"></div>' +
        '<div class="gallery-thumbs" data-gallery-thumbs>' + thumbs + '</div>' +
      '</div>' +
      '<div class="qv-info">' +
        '<h2 class="qv-title">' + esc(p.title) + '</h2>' +
        '<p class="qv-price" data-price>' + money(first.price) + '</p>' +
        '<form class="buy-form" data-buy-form>' +
          '<input type="hidden" name="id" value="' + first.id + '" data-variant-id>' + opts +
          '<button type="submit" class="cta buy-btn" data-buy-btn>' + esc(T.strings.addToCart) + '</button>' +
          '<p class="form-msg" data-form-msg role="alert"></p>' +
        '</form>' +
        '<a class="qv-more" href="' + esc(rootPath() + 'products/' + p.handle) + '">' + esc(T.strings.details) + ' →</a>' +
      '</div>' +
      '<script type="application/json" data-variants>' + JSON.stringify(vs).replace(/</g, '\\u003c') + '<\/script>';
    body.setAttribute('data-product', '');
    initProduct(body);
  }

  function openQuickView(handle, trigger) {
    var qv = $('#quickView'), body = $('#qvBody'); if (!qv || !body) return;
    lastFocus = trigger;
    body.removeAttribute('data-product');
    body.innerHTML = '<p class="qv-loading">…</p>';
    qv.hidden = false; lock(true);
    var c = $('.qv-close', qv); if (c && keyboardMode) c.focus();
    fetch(rootPath() + 'products/' + encodeURIComponent(handle) + '.js', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(renderQuickView)
      .catch(function () { window.location.href = rootPath() + 'products/' + handle; });
  }
  function closeQuickView() {
    var qv = $('#quickView'); if (!qv || qv.hidden) return;
    qv.hidden = true; lock(false);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true, focusVisible: false }); } catch (e) { lastFocus.focus(); } if (!keyboardMode) lastFocus.blur(); }
  }

  /* ---------- clics globales ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;
    if ((el = t.closest('#burger'))) {
      var m = $('#mobileMenu'), open = el.getAttribute('aria-expanded') !== 'true';
      el.setAttribute('aria-expanded', open ? 'true' : 'false');
      m.classList.toggle('is-open', open); document.body.classList.toggle('menu-open', open); lock(open);
      return;
    }
    if (t.closest('#mobileMenu a')) { closeMenu(); return; }
    if ((el = t.closest('[data-cart-open]'))) { e.preventDefault(); openCart(); return; }
    if (t.closest('[data-cart-close]')) { closeCart(); return; }
    if ((el = t.closest('[data-cart-qty]'))) {
      el.disabled = true;
      fetch(T.routes.cartChange, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: el.getAttribute('data-cart-qty'), quantity: parseInt(el.getAttribute('data-qty'), 10) }) })
        .then(refreshCart).catch(function () { toast(T.strings.error); el.disabled = false; });
      return;
    }
    if ((el = t.closest('[data-quick-view]'))) { e.preventDefault(); openQuickView(el.getAttribute('data-quick-view'), el); return; }
    if (t.closest('[data-qv-close]')) { closeQuickView(); return; }
    if ((el = t.closest('.thumb'))) { var g = el.closest('[data-gallery]'); if (g) setMain(g, el); return; }
    if ((el = t.closest('[data-qty]'))) {
      var inp = $('input', el.closest('.qty'));
      inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(el.getAttribute('data-qty'), 10));
      return;
    }
    if ((el = t.closest('a[data-download]'))) {
      e.preventDefault();
      var url = el.getAttribute('href'), name = el.getAttribute('data-download') || 'fondo';
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name + '.' + ((blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'));
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }).catch(function () { window.open(url, '_blank', 'noopener'); });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeQuickView(); closeCart(); closeMenu(); }
  });

  /* ---------- idioma: recuerda lo que elige el visitante ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-lang]'); if (!a) return;
    try { localStorage.setItem('lbr-lang', a.getAttribute('data-lang')); } catch (err) {}
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.location.href = a.getAttribute('href') + window.location.search.replace(/[?&]lang=[a-z]{2}/i, '').replace(/^&/, '?') + window.location.hash;
  });

  /* ---------- arranque ---------- */
  function init() {
    initLoader();
    initCursor();
    initHeader();
    initMarquee();
    initHeroVideo();
    $$('[data-product]').forEach(initProduct);
    initSwipe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
