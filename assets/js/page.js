/* Cosmos Digi — lightweight script for secondary pages (privacy):
   theme switcher, page curtain transitions, dot cursor, scrolled header. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, RM = root.classList.contains('rm');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var THEMES = [
    { id: 'eclipse', n: 'Eclipse', d: 'Midnight graphite · signature amber', mode: 'dark', sw: ['#0A0B0F', '#FFB825', '#F2EFE8'] },
    { id: 'nebula', n: 'Nebula', d: 'Deep indigo · violet light', mode: 'dark', sw: ['#0B0A18', '#A78BFA', '#F472B6'] },
    { id: 'ember', n: 'Ember', d: 'Warm charcoal · molten orange', mode: 'dark', sw: ['#160705', '#FF4A1C', '#F2E3E0'] },
    { id: 'solstice', n: 'Solstice', d: 'Warm ivory · sunlit amber', mode: 'light', sw: ['#F4EFE6', '#D9730D', '#17130D'] },
    { id: 'glacier', n: 'Glacier', d: 'Crisp frost · electric blue', mode: 'light', sw: ['#EDF1F6', '#2457E6', '#0C1526'] },
    { id: 'verdant', n: 'Verdant', d: 'Soft sage · emerald', mode: 'light', sw: ['#EDF2EA', '#0E8A5C', '#0E1C14'] }
  ];
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // curtain in
  var c = $('#curtain');
  requestAnimationFrame(function () { requestAnimationFrame(function () { if (c) { c.style.clipPath = 'inset(0 0 100% 0)'; c.classList.remove('is-on'); } }); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-page]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); var href = a.getAttribute('href');
    if (c) { c.style.clipPath = ''; c.classList.add('is-on'); }
    setTimeout(function () { location.href = href; }, RM ? 0 : 720);
  });

  // header
  var setS = function () { root.classList.toggle('is-scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', setS, { passive: true }); setS();

  // themes
  var wrap = $('#switcher'), btn = $('#switcherBtn');
  var mk = function (t) { return '<button class="sw" type="button" data-theme-set="' + t.id + '" aria-pressed="false"><span class="sw__dots"><i style="background:' + t.sw[0] + '"></i><i style="background:' + t.sw[1] + '"></i><i style="background:' + t.sw[2] + '"></i></span><span><span class="sw__n">' + t.n + '</span><span class="sw__d">' + t.d + '</span></span><span class="sw__ck"><svg class="ic ic--xs"><use href="#i-check"/></svg></span></button>'; };
  $('#themesDark').innerHTML = THEMES.filter(function (t) { return t.mode === 'dark'; }).map(mk).join('');
  $('#themesLight').innerHTML = THEMES.filter(function (t) { return t.mode === 'light'; }).map(mk).join('');
  var sync = function () {
    var cur = root.dataset.theme;
    $$('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.themeSet === cur)); });
    var t = THEMES.filter(function (x) { return x.id === cur; })[0]; if (t) $('#themeNow').textContent = t.n;
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  };
  var set = function (o) { wrap.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(!wrap.classList.contains('is-open')); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#switcher')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest('[data-theme-set]'); if (!b || b.dataset.themeSet === root.dataset.theme) return;
    var id = b.dataset.themeSet, r = b.getBoundingClientRect(), x = r.left + r.width / 2, yy = r.top + r.height / 2;
    var commit = function () { root.dataset.theme = id; try { localStorage.setItem('cd-theme', id); } catch (er) {} sync(); };
    if (document.startViewTransition && !RM) {
      document.startViewTransition(commit).ready.then(function () {
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(yy, innerHeight - yy));
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + yy + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + yy + 'px)'] }, { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    } else { root.classList.add('theme-anim'); commit(); setTimeout(function () { root.classList.remove('theme-anim'); }, 700); }
  });
  sync();

  // cursor
  if (FINE && !RM) {
    var cu = document.createElement('div'); cu.className = 'cursor'; cu.innerHTML = '<span class="cursor__dot"></span>'; document.body.appendChild(cu); root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) { cu.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; cu.classList.add('is-on'); cu.classList.toggle('is-link', !!e.target.closest('a,button')); }, { passive: true });
    root.addEventListener('pointerleave', function () { cu.classList.remove('is-on'); });
  }

  // toc smooth scroll
  $$('.legal__toc a').forEach(function (a) { a.addEventListener('click', function (e) { var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }); });
})();
