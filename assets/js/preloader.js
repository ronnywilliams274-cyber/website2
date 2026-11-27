/* =====================================================================
   Cosmos Digi — preloader
   Re-cut of the asklionel.tech "signal tunnel": a field of points rushes
   toward the viewer and stretches into streaks as loading progresses,
   with a mono HUD (count / stage / rate). Here the points are impressions,
   the accent-coloured ones are conversions, and the HUD walks the funnel:
   Audience → Impressions → Clicks → Leads → Revenue.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOUCH = root.classList.contains('touch');
  var SEEN = root.classList.contains('seen');
  var el = document.getElementById('preloader');
  var resolveDone;
  var done = new Promise(function (r) { resolveDone = r; });
  window.CDPreloader = { done: done };

  /* ---------- hero video (also one of the things we wait for) ---------- */
  function heroVideo() {
    var v = document.getElementById('heroVideo');
    if (!v) return Promise.resolve();
    var small = window.innerWidth < 768 || (navigator.connection && navigator.connection.saveData);
    v.src = small ? v.dataset.srcSm : v.dataset.srcLg;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    return new Promise(function (res) {
      if (v.readyState >= 2) return res();
      v.addEventListener('loadeddata', res, { once: true });
      v.addEventListener('error', res, { once: true });
      setTimeout(res, TOUCH ? 2500 : 4500);
    });
  }

  if (!el) { heroVideo(); resolveDone(); return; }

  var css = getComputedStyle(root);
  function rgb(name, fallback) { var v = css.getPropertyValue(name).trim(); return v || fallback; }

  /* ---------- the tunnel (Canvas 2D port of the original Three.js points shader) ---------- */
  function startTunnel(canvas, getState) {
    var ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return function () {};
    var DEPTH = 40, NEAR = 1.5, TRAIL = 2;
    var small = window.innerWidth < 768;
    var N = small ? 900 : 2200;
    var dark = css.getPropertyValue('--dark').trim() !== '0';
    var bg = css.getPropertyValue('--bg').trim() || '#0A0B0F';
    var fg = rgb('--fg-rgb', '242,239,232');
    var ac = rgb('--accent-rgb', '255,184,37');
    var seed = 20261031 >>> 0;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var P = [];
    for (var i = 0; i < N; i++) {
      var a = rnd() * Math.PI * 2, r = 0.25 + Math.pow(rnd(), 0.8) * 1.9;
      P.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.75, z: rnd() * DEPTH, s: Math.pow(rnd(), 3), c: rnd() < 0.09 });
    }
    var W = 0, H = 0, DPR = 1, F = 1, raf = 0, last = performance.now(), v = 0, travel = 0;
    function resize() {
      DPR = Math.min(small ? 1.5 : 2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth; H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      F = (H / 2) / Math.tan((45 / 2) * Math.PI / 180); // 45° vertical FOV, like the original camera
    }
    resize();
    window.addEventListener('resize', resize);
    // buckets: [colour][alpha 0..5][width 0..3] → one stroke per bucket per frame
    var AB = 6, WB = 4;
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var st = getState();
      v += (st.speed - v) * (1 - Math.exp(-4 * dt));
      travel += (0.6 + v * v * 30) * dt;
      var stretch = v * 0.22;
      var rot = now / 12000, cr = Math.cos(rot), sr = Math.sin(rot);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.lineCap = 'round';
      var cx = W / 2, cy = H / 2, t = now / 1000;
      var paths = {};
      for (var k = 0; k < P.length; k++) {
        var p = P[k];
        var m = ((p.z - travel + DEPTH) % DEPTH + DEPTH) % DEPTH;
        var z = NEAR - m;                                   // head
        var zt = NEAR - (((p.z - travel + TRAIL * stretch + DEPTH) % DEPTH + DEPTH) % DEPTH); // tail
        if (zt > z) zt = z;                                 // wrap guard
        var dx = Math.sin(t * 0.3 + p.z) * 0.12, dy = Math.cos(t * 0.25 + p.z) * 0.12;
        var px = p.x + dx, py = p.y + dy;
        var x = px * cr - py * sr, y = px * sr + py * cr;
        var depth = Math.max(0.2, -z), depthT = Math.max(0.2, -zt);
        var fade = Math.min(1, Math.max(0, 1.3 - depth / 34));
        var near = z > NEAR - 1.2 ? Math.max(0, (NEAR - z) / 1.2) : 1;
        var alpha = (0.75 + 0.25 * p.s) * fade * near * st.opacity;
        if (alpha <= 0.02) continue;
        var size = Math.max(1.1, (1.1 + p.s * 1.5) * (5.5 / depth));
        var hx = cx + (x / depth) * F, hy = cy + (y / depth) * F;
        var tx = cx + (x / depthT) * F, ty = cy + (y / depthT) * F;
        if (hx < -40 || hx > W + 40 || hy < -40 || hy > H + 40) continue;
        var ai = Math.min(AB - 1, Math.floor(alpha * AB));
        var wi = Math.min(WB - 1, Math.floor(size / 1.6));
        var key = (p.c ? 'a' : 'f') + ai + '_' + wi;
        var arr = paths[key] || (paths[key] = []);
        arr.push(tx, ty, hx, hy);
      }
      for (var key2 in paths) {
        var col = key2[0] === 'a' ? ac : fg;
        var ai2 = +key2.slice(1, key2.indexOf('_'));
        var wi2 = +key2.slice(key2.indexOf('_') + 1);
        var arr2 = paths[key2];
        ctx.strokeStyle = 'rgba(' + col + ',' + ((ai2 + 0.5) / AB * (key2[0] === 'a' ? 1 : (dark ? 0.95 : 0.8))).toFixed(3) + ')';
        ctx.lineWidth = 1.1 + wi2 * 1.25;
        ctx.beginPath();
        for (var j = 0; j < arr2.length; j += 4) {
          ctx.moveTo(arr2[j], arr2[j + 1]);
          ctx.lineTo(arr2[j + 2] + 0.01, arr2[j + 3]);
        }
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }

  /* ---------- progress + HUD (same pacing as the original) ---------- */
  var countEl = document.getElementById('plCount');
  var rateEl = document.getElementById('plRate');
  var slateEl = document.getElementById('plSlate');
  var chans = el.querySelectorAll('.pl-chan span');
  var hdr = document.getElementById('hdr');
  if (hdr) el.style.setProperty('--hud-top', hdr.getBoundingClientRect().bottom + 'px');

  var state = { speed: 0, opacity: 1 };
  var stopTunnel = function () {};
  if (!RM) stopTunnel = startTunnel(document.getElementById('plTunnel'), function () { return state; });

  var tasks = [
    document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { window.addEventListener('load', r, { once: true }); }),
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    heroVideo()
  ];
  var loaded = 0;
  tasks.forEach(function (p) { Promise.resolve(p).catch(function () {}).then(function () { loaded++; }); });

  var STAGES = ['Audience', 'Impressions', 'Clicks', 'Leads', 'Revenue'];
  // first visit: let the logo build breathe; later pages in the same session load faster
  var t0 = performance.now(), MIN = RM ? 300 : (SEEN ? 1500 : 2800), b = 0, finished = 0, raf = 0, released = false;
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function rate(x) { return pad(Math.round(120 + x * x * 4800), 4) + ' imp/s'; }

  /* ---------- the logo builds itself with the load:
     letters trace their outline → fill in, planet is drawn round, the ring sweeps into orbit,
     then a glint runs along the ring and a shine crosses the wordmark ---------- */
  var logo = document.getElementById('plLogo');
  var letters = logo ? logo.querySelectorAll('.pl-l') : [];
  var maskP = logo ? logo.querySelector('.pl-mp') : null, maskR = logo ? logo.querySelector('.pl-mr') : null;
  function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function drawLogo(p) {
    for (var i = 0; i < letters.length; i++) {
      var st = ease(c01((p - 0.02 - i * 0.034) / 0.36));
      var fi = ease(c01((p - 0.42 - i * 0.03) / 0.28));
      var l = letters[i].style;
      l.strokeDashoffset = (1 - st).toFixed(4);
      l.fillOpacity = fi.toFixed(3);
      l.strokeOpacity = (1 - fi * 0.9).toFixed(3);
    }
    if (maskP) maskP.setAttribute('stroke-dashoffset', (1 - ease(c01((p - 0.1) / 0.5))).toFixed(4));
    if (maskR) maskR.setAttribute('stroke-dashoffset', (1 - ease(c01((p - 0.28) / 0.62))).toFixed(4));
  }
  if (RM) drawLogo(1);

  // the finished logo flies into its place in the header
  function flyToHeader() {
    var target = document.querySelector('.hdr .logo__img');
    if (!logo || !target || RM) return false;
    var a = logo.getBoundingClientRect(), t = target.getBoundingClientRect();
    if (!a.width || !t.width) return false;
    var dx = (t.left + t.width / 2) - (a.left + a.width / 2), dy = (t.top + t.height / 2) - (a.top + a.height / 2);
    logo.classList.add('is-flying');
    logo.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (t.width / a.width).toFixed(4) + ')';
    return true;
  }

  function release() {
    if (released) return; released = true;
    el.setAttribute('data-handover', '');
    if (!flyToHeader() && logo) { logo.style.transition = 'opacity .5s ease'; logo.style.opacity = '0'; }
    resolveDone();
  }
  function finish(now) {
    if (finished) return;
    finished = now || performance.now();
    countEl.textContent = '100';
    drawLogo(1);
    el.setAttribute('data-done', '');
    el.classList.add('is-lit');
    try { sessionStorage.setItem('cd-seen', '1'); } catch (e) {}
    if (RM) { release(); setTimeout(cleanup, 300); return; }
    setTimeout(function () { state.speed = 0; }, 120);   // the stream decelerates…
    setTimeout(release, 760);                            // …the logo flies to the header, the hero takes over
    setTimeout(cleanup, 760 + 1060);
  }
  function cleanup() {
    cancelAnimationFrame(raf); stopTunnel();
    root.classList.remove('logo-pending');
    if (el.parentNode) el.parentNode.removeChild(el);
  }
  function tick(now) {
    if (finished) {
      state.opacity = 1 - Math.min(1, Math.max(0, (now - finished - 700) / 600));
      raf = requestAnimationFrame(tick); return;
    }
    var n = loaded / tasks.length;
    b = Math.min(b + (n - b) * 0.12 + 0.002, n, (now - t0) / MIN);
    state.speed = b;
    drawLogo(b);
    countEl.textContent = pad(Math.round(b * 100), 3);
    rateEl.textContent = rate(b);
    var si = Math.min(4, Math.floor(b * 5));
    slateEl.textContent = pad(si, 2) + ' — ' + STAGES[si] + ' · Home';
    for (var i = 0; i < chans.length; i++) chans[i].classList.toggle('on', b >= (i + 1) / chans.length - 0.001);
    el.style.setProperty('--pk', b.toFixed(3));
    if (b >= 1) finish(now);
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  // failsafes: a background tab never runs rAF, and a slow network shouldn't hold the page hostage
  setTimeout(function () { if (!finished) { loaded = tasks.length; } }, 6000);
  setTimeout(function () { if (!finished) { finish(performance.now()); release(); setTimeout(cleanup, 1100); } }, 8500);
})();
