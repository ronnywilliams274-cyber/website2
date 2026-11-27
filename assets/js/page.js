/* Cosmos Digi — lightweight script for secondary pages (privacy):
   page curtain transitions, dot cursor, scrolled header. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, RM = root.classList.contains('rm');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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

  // cursor
  if (FINE && !RM) {
    var cu = document.createElement('div'); cu.className = 'cursor'; cu.innerHTML = '<span class="cursor__dot"></span>'; document.body.appendChild(cu); root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) { cu.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; cu.classList.add('is-on'); cu.classList.toggle('is-link', !!e.target.closest('a,button')); }, { passive: true });
    root.addEventListener('pointerleave', function () { cu.classList.remove('is-on'); });
  }

  // toc smooth scroll
  $$('.legal__toc a').forEach(function (a) { a.addEventListener('click', function (e) { var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }); });
})();
