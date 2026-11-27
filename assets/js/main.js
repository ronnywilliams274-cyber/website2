/* =====================================================================
   Cosmos Digi — interactions
   Lenis smooth scroll + GSAP ScrollTrigger/SplitText, BusyBox motion
   system (masked line reveals, scramble hovers, dot cursor, nav→burger,
   pinned process ruler), glass dropdowns / pop-ups, 6-theme switcher,
   fit-to-screen sections, Google Sheets integrations kept from the
   original site.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------ helpers */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var RM = root.classList.contains('rm');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap, ST = window.ScrollTrigger, SPLIT = window.SplitText;
  var hasGSAP = !!(G && ST);
  if (hasGSAP) G.registerPlugin(ST); if (hasGSAP && SPLIT) G.registerPlugin(SPLIT);
  var pad = function (n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  var vh = function () { return window.innerHeight; };

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var jumpTo = location.hash && location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : null;
  if (jumpTo) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);

  /* ------------------------------------------------------------ data */
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwb92SdK3wlbNTQYfrH9XnHbYtjgi1Eq0ZSmHdSfpqEpDFDGAYk1SPYrRixGMFWm1vJ/exec';
  var REVIEW_CACHE = 'cosmos_digi_reviews_v2', RESULT_CACHE = 'cosmos_digi_results_v1';
  var WA = 'https://wa.me/918639181318?text=Hi%20Cosmos%20Digi%2C%20I%27d%20like%20to%20discuss%20a%20project.';

  var SERVICES = {
    google: { n: 'Google Ads', svc: 'Google Ads', ic: 'i-click', img: 'assets/img/google-ads.jpg', alt: 'Laptop showing Google search', from: 'From $189 / month', plan: 'google',
      s: 'Search, Display, Performance Max, remarketing, bidding strategy and continuous optimisation.',
      d: 'Intent-led search and performance campaigns — Search, Display, Performance Max and remarketing — with bidding strategy and continuous optimisation built around the demand that already exists for what you sell.',
      inc: ['Search & Display campaign setup', 'Keyword research & high-converting ad copy', 'Performance Max & remarketing', 'Smart bidding strategies & A/B tests', 'Competitor & auction analysis', 'Conversion tracking & event setup'],
      fit: 'Businesses that want to capture people already searching for what they offer — and scale the campaigns that convert.' },
    meta: { n: 'Meta Ads', svc: 'Meta Ads', ic: 'i-meta', img: 'assets/img/meta-ads.jpg', alt: 'Social media apps on a phone', from: 'From $170 / month', plan: 'meta',
      s: 'Facebook & Instagram campaigns, audience architecture, creative testing and retargeting.',
      d: 'Creative-led acquisition and retargeting across Facebook & Instagram — audience architecture, structured creative testing and remarketing that moves warm audiences to convert.',
      inc: ['Campaign & Pixel setup (FB & IG)', 'Audience mapping & creative brief', 'Creative A/B tests & optimisation', 'Lookalike & advanced segmentation', 'Dynamic remarketing & creative sequencing', 'Weekly optimisation recommendations'],
      fit: 'Brands that need to create demand, test creative quickly and retarget warm audiences across Facebook and Instagram.' },
    seo: { n: 'SEO', svc: 'SEO', ic: 'i-seo', img: 'assets/img/seo.jpg', alt: 'Laptop showing analytics charts', from: 'From $249 / month', plan: 'seo',
      s: 'Technical, on-page and local SEO built around qualified search demand.',
      d: 'Technical, on-page and local SEO built around qualified search demand — organic growth that compounds alongside your paid channels.',
      inc: ['Google Business Profile optimisation', 'Local keyword & competitor research', 'Technical + on-page SEO', 'Content & keyword roadmap', 'Local citations / authority work', 'Monthly strategy & reporting'],
      fit: 'Businesses that want durable organic visibility — locally or nationally — from people actively searching.' },
    cro: { n: 'CRO & Landing Pages', svc: 'CRO & Landing Pages', ic: 'i-cro', img: 'assets/img/cro.jpg', alt: 'Landing page wireframe sketched on a tablet', from: 'Custom scope', plan: '',
      s: 'Sharper messaging, conversion paths and landing-page recommendations.',
      d: 'Sharper messaging, clearer conversion paths and landing-page recommendations, so more of the clicks you already pay for turn into enquiries.',
      inc: ['Landing page & CRO recommendations', 'Messaging & offer clarity', 'Conversion path mapping', 'Form & funnel friction review', 'Testing roadmap', 'Ad-to-page message alignment'],
      fit: 'Accounts with healthy traffic but weak conversion — where every point of conversion rate multiplies the return on ad spend.' },
    analytics: { n: 'Tracking & Analytics', svc: 'Tracking & Analytics', ic: 'i-pulse', img: 'assets/img/analytics.jpg', alt: 'Analytics bar chart on a tablet', from: 'Custom scope', plan: '',
      s: 'GA4, conversion tracking, enhanced conversions and performance dashboards.',
      d: 'GA4, conversion tracking, enhanced conversions and performance dashboards — so every budget decision runs on clean, trustworthy data.',
      inc: ['GA4 setup & audit', 'Conversion tracking & events', 'Enhanced conversions', 'Multi-touch attribution', 'Performance dashboards', 'Monthly insights & recommendations'],
      fit: 'Teams that can’t confidently say which campaigns drive revenue — or that are about to scale spend.' },
    strategy: { n: 'Growth Strategy', svc: 'Growth Strategy', ic: 'i-spark', img: 'assets/img/strategy.jpg', alt: 'Team planning on a whiteboard with sticky notes', from: 'Custom scope', plan: '',
      s: 'Funnel planning, testing roadmaps and scale decisions tied to business outcomes.',
      d: 'Funnel planning, testing roadmaps and scale decisions tied to business outcomes — one senior partner connecting every channel to the numbers that matter.',
      inc: ['Full-funnel strategy', 'Channel mix & budget planning', 'Testing roadmaps', 'Scale playbooks', 'Priority planning & reporting', 'Quarterly strategy reviews'],
      fit: 'Founders and marketing leads who want paid, organic and conversion working as one acquisition system.' }
  };
  var ORDER = ['google', 'meta', 'seo', 'cro', 'analytics', 'strategy'];
  var REVIEWS = [];

  var PLANS = {
    google: { label: 'Google Ads', svc: 'Google Ads', desc: 'Intent-led search and performance campaigns.', plans: [
      ['Search Launch', 189, ['Search & Display campaign setup', 'Keyword research & high-converting ad copy', 'Conversion tracking & event setup', 'Monthly insights & recommendations']],
      ['Intent & Scale', 379, ['Up to 3 campaigns (Search / Display)', 'Competitor & auction analysis', 'Smart bidding strategies & A/B tests', 'Weekly optimisation cadence']],
      ['Full-funnel Intent', 589, ['Full-funnel Google strategy & remarketing', 'Landing page & CRO recommendations', 'Multi-touch attribution & dashboards', 'Priority reporting & scale playbook']]] },
    meta: { label: 'Meta Ads', svc: 'Meta Ads', desc: 'Creative-led acquisition and retargeting.', plans: [
      ['Social Launch', 170, ['Campaign & Pixel setup (FB & IG)', 'Audience mapping & creative brief', 'Initial remarketing audiences', 'Monthly performance insights']],
      ['Scale Social', 350, ['Up to 3 campaigns with structured testing', 'Creative A/B tests & optimisation', 'Lookalike & advanced segmentation', 'Weekly optimisation recommendations']],
      ['Full-funnel Social', 560, ['Full-funnel social strategy & scaling', 'Dynamic remarketing & creative sequencing', 'Custom dashboard & growth playbook', 'Priority planning & reporting']]] },
    seo: { label: 'SEO', svc: 'SEO', desc: 'Technical, local and organic growth.', plans: [
      ['Local Visibility', 249, ['Google Business Profile optimisation', 'Local keyword & competitor research', 'On-page optimisation', 'Monthly visibility report']],
      ['Growth SEO', 449, ['Technical + on-page SEO', 'Content & keyword roadmap', 'Local citations / authority work', 'Monthly strategy & reporting']],
      ['Authority Scale', 699, ['Advanced technical SEO', 'Content clusters & competitive strategy', 'Authority / digital PR roadmap', 'Priority reporting & quarterly strategy']]] }
  };

  var THEMES = [
    { id: 'eclipse', n: 'Eclipse', d: 'Midnight graphite · signature amber', mode: 'dark', sw: ['#0A0B0F', '#FFB825', '#F2EFE8'] },
    { id: 'nebula', n: 'Nebula', d: 'Deep indigo · violet light', mode: 'dark', sw: ['#0B0A18', '#A78BFA', '#F472B6'] },
    { id: 'ember', n: 'Ember', d: 'Warm charcoal · molten orange', mode: 'dark', sw: ['#160705', '#FF4A1C', '#F2E3E0'] },
    { id: 'solstice', n: 'Solstice', d: 'Warm ivory · sunlit amber', mode: 'light', sw: ['#F4EFE6', '#D9730D', '#17130D'] },
    { id: 'glacier', n: 'Glacier', d: 'Crisp frost · electric blue', mode: 'light', sw: ['#EDF1F6', '#2457E6', '#0C1526'] },
    { id: 'verdant', n: 'Verdant', d: 'Soft sage · emerald', mode: 'light', sw: ['#EDF2EA', '#0E8A5C', '#0E1C14'] }
  ];

  /* ------------------------------------------------------------ Lenis */
  var lenis = null;
  function initLenis() {
    if (!window.Lenis) return;
    lenis = new window.Lenis({
      lerp: RM ? 1 : 0.09, smoothWheel: !RM, syncTouch: false, autoRaf: false,
      prevent: function (node) { return !!(node && node.closest && node.closest('dialog, [data-lenis-prevent], .cselect__list')); },
      virtualScroll: function (d) {
        // let horizontal trackpad gestures reach the carousels
        var t = d.event && d.event.target;
        return !(Math.abs(d.deltaX) > Math.abs(d.deltaY) && t && t.closest && t.closest('.track, .snapx'));
      }
    });
    lenis.stop();
    if (hasGSAP) {
      lenis.on('scroll', ST.update);
      G.ticker.add(function (t) { lenis.raf(t * 1000); });
      G.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  function scrollY() { return lenis ? lenis.scroll : window.scrollY; }
  function onScroll(fn) { if (lenis) lenis.on('scroll', fn); else window.addEventListener('scroll', fn, { passive: true }); }
  var easeIO = function (t) { return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2; };

  var procST = null;
  function targetY(t) {
    if (!t || t.id === 'home') return 0;
    if (t.id === 'process' && procST) return procST.start;
    return Math.round(t.getBoundingClientRect().top + scrollY());
  }
  function go(t, dur) {
    var y = targetY(t);
    if (lenis) lenis.scrollTo(y, { duration: dur || 1.6, easing: easeIO, force: true });
    else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------ themes */
  function themeColor() {
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  }
  function initThemes() {
    var wrap = $('#switcher'), btn = $('#switcherBtn');
    if (!wrap) return;
    var mk = function (t) {
      return '<button class="sw" type="button" data-theme-set="' + t.id + '" aria-pressed="false">' +
        '<span class="sw__dots"><i style="background:' + t.sw[0] + '"></i><i style="background:' + t.sw[1] + '"></i><i style="background:' + t.sw[2] + '"></i></span>' +
        '<span><span class="sw__n">' + t.n + '</span><span class="sw__d">' + t.d + '</span></span>' +
        '<span class="sw__ck"><svg class="ic ic--xs"><use href="#i-check"/></svg></span></button>';
    };
    $('#themesDark').innerHTML = THEMES.filter(function (t) { return t.mode === 'dark'; }).map(mk).join('');
    $('#themesLight').innerHTML = THEMES.filter(function (t) { return t.mode === 'light'; }).map(mk).join('');
    var set = function (open) { wrap.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!wrap.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#switcher')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('is-open')) { set(false); btn.focus(); } });
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-theme-set]'); if (!b) return;
      applyTheme(b.dataset.themeSet, b);
    });
    syncThemeUI();
  }
  function syncThemeUI() {
    var cur = root.dataset.theme;
    $$('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.themeSet === cur)); });
    var t = THEMES.filter(function (x) { return x.id === cur; })[0];
    if (t && $('#themeNow')) $('#themeNow').textContent = t.n;
    themeColor();
  }
  function applyTheme(id, origin) {
    if (!id || id === root.dataset.theme) return;
    var commit = function () {
      root.dataset.theme = id;
      try { localStorage.setItem('cd-theme', id); } catch (e) {}
      syncThemeUI();
    };
    var r = (origin || $('#switcherBtn')).getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (document.startViewTransition && !RM) {
      var vt = document.startViewTransition(commit);
      vt.ready.then(function () {
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    } else {
      root.classList.add('theme-anim'); commit();
      setTimeout(function () { root.classList.remove('theme-anim'); }, 700);
    }
    var t = THEMES.filter(function (x) { return x.id === id; })[0];
    if (t) toast('Theme · ' + t.n, 'i-check');
  }

  /* ------------------------------------------------------------ header, dropdowns, menu */
  function closeAllDD(except) { $$('[data-dd]').forEach(function (d) { if (d !== except && d._close) d._close(); }); }
  function initHeader() {
    var set = function () { root.classList.toggle('is-scrolled', scrollY() > 40); };
    onScroll(function () { var was = root.classList.contains('is-scrolled'); set(); if (!was && root.classList.contains('is-scrolled')) closeAllDD(); });
    set();
    $$('[data-dd]').forEach(function (dd) {
      var btn = $('.nav__item', dd), t;
      var open = function () { clearTimeout(t); closeAllDD(dd); dd.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
      var close = function () { clearTimeout(t); dd.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
      dd._close = close;
      dd.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(open, 70); } });
      dd.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(close, 200); } });
      btn.addEventListener('click', function () { dd.classList.contains('is-open') ? close() : open(); });
      dd.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); btn.focus(); }
        if (e.key === 'ArrowDown' && e.target === btn) { e.preventDefault(); open(); var f = $('.dd a, .dd button', dd); if (f) f.focus(); }
      });
      dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) close(); });
      $('.dd', dd).addEventListener('click', function (e) { if (e.target.closest('a, button')) close(); });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('[data-dd]')) closeAllDD(); });

    var b = $('.burger'), m = $('#menu');
    var setMenu = function (o) {
      m.classList.toggle('is-open', o); m.inert = !o;
      b.setAttribute('aria-expanded', String(o)); b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      root.classList.toggle('menu-open', o);
      if (lenis) { if (o) lenis.stop(); else if (!Modal.stack.length && !root.classList.contains('is-loading')) lenis.start(); }
    };
    window.__closeMenu = function () { if (m.classList.contains('is-open')) setMenu(false); };
    b.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!m.classList.contains('is-open')); });
    m.addEventListener('click', function (e) { if (e.target.closest('a, button')) setMenu(false); });
    $('.navblur').addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) { setMenu(false); b.focus(); } });
  }

  /* ------------------------------------------------------------ modals (glass pop-ups) */
  var Modal = {
    stack: [],
    open: function (id, ds) {
      ds = ds || {};
      var d = document.getElementById('m-' + (id === 'assessment' ? 'enquiry' : id));
      if (!d) return;
      if (window.__closeMenu) window.__closeMenu();
      closeAllDD();
      if (Modals[id]) Modals[id](d, ds);
      if (!d.open) d.showModal();
      d.classList.remove('is-closing');
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('is-open'); }); });
      if (this.stack.indexOf(d) < 0) this.stack.push(d);
      if (lenis) lenis.stop();
      root.classList.add('modal-open');
      var cur = $('.cursor'); if (cur) cur.classList.remove('is-on');
      root.classList.remove('has-cursor');
      var p = $('.modal__panel', d); if (p) p.scrollTop = 0;
      if (hasGSAP && !RM) {
        var items = $$('.ticks li, .field, .stars-in, .drop, .form__foot, .story__body p, .svcm__fit', d);
        G.fromTo(items, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.035, duration: 0.6, delay: 0.15, ease: 'power3.out', clearProps: 'transform' });
      }
    },
    close: function (d) {
      if (!d || !d.open || d.classList.contains('is-closing')) return;
      var self = this;
      d.classList.remove('is-open'); d.classList.add('is-closing');
      setTimeout(function () {
        d.close(); d.classList.remove('is-closing');
        self.stack = self.stack.filter(function (x) { return x !== d; });
        if (!self.stack.length) {
          root.classList.remove('modal-open');
          if (FINE && !RM) root.classList.add('has-cursor');
          if (lenis && !root.classList.contains('menu-open')) lenis.start();
        }
      }, 360);
    }
  };
  var Modals = {
    service: function (d, ds) {
      var s = SERVICES[ds.id] || SERVICES.google;
      var img = $('#svcImg'); img.src = s.img; img.alt = s.alt;
      $('#svcIc').innerHTML = '<svg class="ic"><use href="#' + s.ic + '"/></svg>';
      $('#svcFrom').textContent = s.from;
      $('#svcTitle').textContent = s.n;
      $('#svcDesc').textContent = s.d;
      $('#svcList2').innerHTML = s.inc.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      $('#svcFit').textContent = s.fit;
      var cta = $('#svcCta'); cta.dataset.service = s.svc; cta.dataset.context = 'Service: ' + s.n;
      var pr = $('#svcPricing'); pr.hidden = !s.plan; pr.dataset.plan = s.plan || '';
    },
    enquiry: function (d, ds) { prepEnquiry(ds, false); },
    assessment: function (d, ds) { prepEnquiry(ds, true); },
    review: function (d) { resetForm(d); },
    result: function (d) { resetForm(d); },
    story: function () {},
    quote: function (d, ds) {
      var r = REVIEWS[+ds.idx] || {}, score = Math.max(0, Math.min(5, Number(r.rating) || 0)), st = '';
      for (var i = 1; i <= 5; i++) st += '<svg class="ic' + (i > score ? ' off' : '') + '"><use href="#i-star"/></svg>';
      $('#quoteStars').innerHTML = st;
      $('#quoteText').textContent = '“' + (r.comment || '') + '”';
      $('#quoteBy').textContent = (r.name || 'Client') + (r.company ? ' · ' + r.company : '');
    }
  };
  function resetForm(d) {
    var f = $('form', d), done = $('.done', d);
    if (f) { f.hidden = false; f.reset(); $$('.is-invalid', f).forEach(function (x) { x.classList.remove('is-invalid'); }); var st = $('.form__status', f); if (st) { st.textContent = ''; st.classList.remove('is-err'); } $$('select', f).forEach(function (s) { s.dispatchEvent(new Event('change')); }); }
    if (done) done.hidden = true;
    var hd = $('.modal__head', d); if (hd) hd.hidden = false;
  }
  function prepEnquiry(ds, assessment) {
    var d = $('#m-enquiry'); resetForm(d);
    var f = $('#enquiryForm');
    $('#enqTag').textContent = assessment ? 'Free growth assessment' : (ds.context && ds.context.indexOf('Package') === 0 ? 'Package enquiry' : 'Project enquiry');
    $('#enqTitle').textContent = assessment ? 'Let’s work backwards from the goal.' : 'Tell us what you want to improve.';
    $('#enqSub').textContent = assessment
      ? 'Tell us where you are today, what you want to improve and what you’ve already tried. We’ll review the opportunity and come back with the highest-impact levers.'
      : (ds.context ? ds.context + ' — a few details are enough. We will review the opportunity before getting back to you.' : 'A few details are enough. We will review the opportunity before getting back to you.');
    $('.btn__txt', f).textContent = assessment ? 'Request free assessment' : 'Send project enquiry';
    f.elements.context.value = assessment ? 'Free Growth Assessment' : (ds.context || '');
    if (ds.service) { f.elements.service.value = ds.service; f.elements.service.dispatchEvent(new Event('change')); }
  }
  function initModals() {
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-open]');
      if (opener && !opener.closest('form')) {
        e.preventDefault();
        var id = opener.dataset.open, ds = Object.assign({}, opener.dataset);
        var inDlg = opener.closest('dialog');
        if (inDlg) { Modal.close(inDlg); setTimeout(function () { Modal.open(id, ds); }, 380); }
        else Modal.open(id, ds);
        return;
      }
      var a = e.target.closest('a[href^="#"]');
      if (a) {
        var hash = a.getAttribute('href'); if (hash.length < 2) return;
        var t = document.getElementById(hash.slice(1)); if (!t) return;
        e.preventDefault(); closeAllDD();
        var plan = a.dataset.plan;
        var dlg = a.closest('dialog');
        var run = function () { go(t); if (plan) setTimeout(function () { Pricing.select(plan); }, 500); };
        if (dlg) { Modal.close(dlg); setTimeout(run, 380); } else run();
        return;
      }
      var page = e.target.closest('a[data-page]');
      if (page && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault(); var href = page.getAttribute('href');
        var c = $('.curtain') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'curtain' }));
        requestAnimationFrame(function () { c.classList.add('is-on'); });
        setTimeout(function () { location.href = href; }, RM ? 0 : 720);
        return;
      }
      var closer = e.target.closest('[data-close]');
      if (closer) { Modal.close(closer.closest('dialog')); return; }
      if (e.target.tagName === 'DIALOG') Modal.close(e.target);
    });
    $$('dialog.modal').forEach(function (d) {
      d.addEventListener('cancel', function (e) { e.preventDefault(); Modal.close(d); });
    });
  }

  /* ------------------------------------------------------------ custom select (glass drop-down) */
  function enhanceSelect(sel) {
    var wrap = document.createElement('div'); wrap.className = 'cselect';
    sel.parentNode.insertBefore(wrap, sel);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cselect__btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="cselect__v"></span><svg class="ic ic--xs"><use href="#i-chev"/></svg>';
    var list = document.createElement('ul'); list.className = 'cselect__list glass'; list.setAttribute('role', 'listbox'); list.tabIndex = -1;
    var opts = Array.prototype.slice.call(sel.options);
    var ph = opts[0] && opts[0].value === '' ? opts[0].textContent : 'Select';
    opts.forEach(function (o, i) {
      if (o.value === '') return;
      var li = document.createElement('li'); li.className = 'cselect__opt'; li.setAttribute('role', 'option'); li.dataset.v = o.value; li.id = (sel.name || 's') + '-o' + i + '-' + Math.random().toString(36).slice(2, 6);
      li.innerHTML = '<span>' + esc(o.textContent) + '</span><svg class="ic ic--xs"><use href="#i-check"/></svg>';
      list.appendChild(li);
    });
    wrap.appendChild(btn); wrap.appendChild(list); wrap.appendChild(sel);
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var items = $$('.cselect__opt', list), fi = -1;
    var sync = function () {
      var v = sel.value; $('.cselect__v', btn).textContent = v ? sel.options[sel.selectedIndex].textContent : ph;
      btn.classList.toggle('is-ph', !v);
      items.forEach(function (it) { it.setAttribute('aria-selected', String(it.dataset.v === v)); });
    };
    var focusItem = function (i) { fi = Math.max(0, Math.min(items.length - 1, i)); items.forEach(function (it, k) { it.classList.toggle('is-focus', k === fi); }); if (items[fi]) { items[fi].scrollIntoView({ block: 'nearest' }); list.setAttribute('aria-activedescendant', items[fi].id); } };
    var open = function () { wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); var s = items.findIndex(function (it) { return it.dataset.v === sel.value; }); focusItem(s < 0 ? 0 : s); list.focus({ preventScroll: true }); };
    var close = function (refocus) { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); };
    var choose = function (i) { if (!items[i]) return; sel.value = items[i].dataset.v; sel.dispatchEvent(new Event('change', { bubbles: true })); var fld = wrap.closest('.field'); if (fld) fld.classList.remove('is-invalid'); close(true); };
    btn.addEventListener('click', function () { wrap.classList.contains('is-open') ? close() : open(); });
    btn.addEventListener('keydown', function (e) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) > -1) { e.preventDefault(); open(); } });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(fi + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(fi - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(fi); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close();
    });
    list.addEventListener('click', function (e) { var it = e.target.closest('.cselect__opt'); if (it) choose(items.indexOf(it)); });
    list.addEventListener('pointermove', function (e) { var it = e.target.closest('.cselect__opt'); if (it) focusItem(items.indexOf(it)); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    sel.addEventListener('change', sync);
    sync();
  }

  /* ------------------------------------------------------------ forms → Google Sheets (same workflow as the current site) */
  function post(payload) {
    return fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(form, extra) {
    var ok = true;
    $$('[required]', form).forEach(function (inp) {
      var fld = inp.closest('.field'); var v = (inp.value || '').trim();
      var bad = !v || (inp.type === 'email' && !EMAIL.test(v));
      if (fld) fld.classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (extra && !extra()) ok = false;
    return ok;
  }
  function status(form, msg, err) { var s = $('.form__status', form); if (s) { s.textContent = msg; s.classList.toggle('is-err', !!err); } }
  function busy(form, on, label) {
    var b = $('button[type="submit"]', form), t = $('.btn__txt', b);
    if (on) { b.dataset.orig = t.textContent; t.textContent = label || 'Sending…'; b.disabled = true; }
    else { t.textContent = b.dataset.orig || t.textContent; b.disabled = false; }
  }
  function showDone(form) {
    var d = form.closest('dialog'), done = $('.done', d), hd = $('.modal__head', d);
    form.hidden = true; if (hd) hd.hidden = true; done.hidden = false;
    var p = $('.modal__panel', d); if (p) p.scrollTop = 0;
  }
  function initForms() {
    $$('select[data-cselect]').forEach(enhanceSelect);
    $$('.form').forEach(function (f) { f.addEventListener('input', function (e) { var fld = e.target.closest('.field'); if (fld) fld.classList.remove('is-invalid'); }); });

    var enq = $('#enquiryForm');
    enq.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(enq)) { status(enq, 'Please complete the highlighted fields.', true); return; }
      var d = new FormData(enq);
      if (d.get('bot-field')) { showDone(enq); return; }
      var ctx = (d.get('context') || '').trim();
      var payload = { action: 'contact', name: d.get('name'), company: d.get('company'), email: d.get('email'), whatsapp: d.get('whatsapp') || '', service: d.get('service'), message: (ctx ? '[' + ctx + '] ' : '') + d.get('message') };
      busy(enq, true); status(enq, '');
      post(payload).then(function () { busy(enq, false); showDone(enq); toast('Enquiry received — we’ll be in touch.'); })
        .catch(function () { busy(enq, false); status(enq, 'Something went wrong. Please try again, or reach us on WhatsApp.', true); });
    });

    var rating = 0, stars = $$('.stars-in button');
    stars.forEach(function (b) {
      b.addEventListener('click', function () { rating = +b.dataset.s; stars.forEach(function (x) { var on = +x.dataset.s <= rating; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(+x.dataset.s === rating)); }); var fld = b.closest('.field'); if (fld) fld.classList.remove('is-invalid'); });
      b.addEventListener('pointerenter', function () { stars.forEach(function (x) { x.classList.toggle('on', +x.dataset.s <= +b.dataset.s); }); });
      b.addEventListener('pointerleave', function () { stars.forEach(function (x) { x.classList.toggle('on', +x.dataset.s <= rating); }); });
    });
    var rev = $('#reviewForm');
    rev.addEventListener('reset', function () { rating = 0; stars.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); });
    rev.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = validate(rev, function () { var f = $('.stars-in', rev).closest('.field'); f.classList.toggle('is-invalid', !rating); return !!rating; });
      if (!ok) { status(rev, 'Please add your name, email, rating and comment.', true); return; }
      var d = new FormData(rev);
      busy(rev, true);
      post({ action: 'review', name: d.get('name'), company: d.get('company'), email: d.get('email'), rating: rating, comment: d.get('comment') })
        .then(function () { busy(rev, false); showDone(rev); toast('Review submitted for approval.'); })
        .catch(function () { busy(rev, false); status(rev, 'We could not submit the review. Please try again.', true); });
    });

    var res = $('#resultForm'), files = $('#resultFiles'), help = $('#fileHelp'), dz = $('#dropZone');
    var ALLOWED = /\.(png|jpe?g|webp|gif|pdf|csv|xlsx?|docx?)$/i, MAX = 7 * 1024 * 1024;
    var checkFiles = function () {
      var fl = Array.prototype.slice.call(files.files || []), total = fl.reduce(function (s, f) { return s + f.size; }, 0);
      var invalid = fl.filter(function (f) { return !ALLOWED.test(f.name) || f.size > MAX; })[0];
      if (fl.length > 3) { help.textContent = 'Please choose up to 3 files.'; return false; }
      if (invalid || total > MAX) { help.textContent = invalid ? 'Use supported files up to 7 MB each.' : 'Please keep all proof files under 7 MB total.'; return false; }
      help.textContent = fl.length ? fl.length + ' file' + (fl.length === 1 ? '' : 's') + ' selected · ' + (total / 1048576).toFixed(2) + ' MB total' : 'Up to 3 files, 7 MB total. Screenshots, PDFs or reports.';
      return true;
    };
    files.addEventListener('change', checkFiles);
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.remove('is-over'); }); });
    res.addEventListener('reset', function () { setTimeout(checkFiles); });
    var toData = function (file) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok({ name: file.name, type: file.type, data: r.result }); }; r.onerror = no; r.readAsDataURL(file); }); };
    res.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(res)) { status(res, 'Please complete the highlighted fields.', true); return; }
      if (!checkFiles()) { status(res, 'Please fix the selected files before submitting.', true); return; }
      var d = new FormData(res);
      busy(res, true, 'Uploading…'); status(res, 'Preparing your files…');
      Promise.all(Array.prototype.slice.call(files.files || []).map(toData)).then(function (enc) {
        status(res, 'Sending securely…');
        return post({ action: 'result', clientName: d.get('name'), company: d.get('company'), email: d.get('email'), service: d.get('service'), title: d.get('title'), summary: d.get('summary'), metric1: d.get('metric1'), metric2: d.get('metric2'), metric3: d.get('metric3'), metric4: d.get('metric4'), files: enc });
      }).then(function () { busy(res, false); showDone(res); toast('Result submitted — pending review.'); })
        .catch(function () { busy(res, false); status(res, 'We could not submit the result. Please try again.', true); });
    });
  }

  /* ------------------------------------------------------------ toasts */
  function toast(msg, icon) {
    var host = $('#toasts'); if (!host) return;
    var t = document.createElement('div'); t.className = 'toast glass';
    t.innerHTML = '<svg class="ic"><use href="#' + (icon || 'i-check') + '"/></svg><span></span>';
    t.lastChild.textContent = msg; host.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 420); }, 3400);
  }

  /* ------------------------------------------------------------ services (list + orbit) */
  var Services = { active: 0 };
  function initServices() {
    var list = $('#svcList'); if (!list) return;
    list.innerHTML = ORDER.map(function (id, i) {
      var s = SERVICES[id];
      return '<div class="srow" role="listitem" data-id="' + id + '">' +
        '<i class="cnr tl"></i><i class="cnr tr"></i><i class="cnr bl"></i><i class="cnr br"></i>' +
        '<button class="srow__btn" type="button" aria-expanded="false" aria-controls="sr-' + id + '"><span class="srow__idx">' + pad(i + 1) + '</span><span class="srow__t">' + esc(s.n) + '</span><span class="srow__ic"><svg class="ic"><use href="#' + s.ic + '"/></svg></span></button>' +
        '<div class="srow__more" id="sr-' + id + '"><div><div class="srow__more-in"><p class="srow__d">' + esc(s.s) + '</p>' +
        '<button class="btn btn--line btn--sm" type="button" data-open="service" data-id="' + id + '"><span class="btn__label"><span class="scr">View details</span><span class="star">*</span></span><svg class="ic ic--arrow"><use href="#i-arrow"/></svg></button></div></div></div>' +
        '<span class="srow__bar"></span></div>';
    }).join('');
    var rows = $$('.srow', list), nodes = $$('.orbit__node'), inView = false;
    var DUR = 5200;
    list.style.setProperty('--dur', DUR + 'ms');
    var setActive = function (i, user) {
      Services.active = (i + rows.length) % rows.length;
      rows.forEach(function (r, k) {
        var on = k === Services.active;
        r.classList.toggle('is-active', on);
        r.classList.remove('is-timing');
        $('.srow__btn', r).setAttribute('aria-expanded', String(on));
      });
      var id = rows[Services.active].dataset.id;
      nodes.forEach(function (n) { n.classList.toggle('is-active', n.dataset.node === id); });
      if (Orbit.setActive) Orbit.setActive(id);
      var r = rows[Services.active];
      if (inView && !user && !RM) { void r.offsetWidth; r.classList.add('is-timing'); }
    };
    list.addEventListener('animationend', function (e) { if (e.target.classList.contains('srow__bar')) setActive(Services.active + 1); });
    rows.forEach(function (r, k) {
      $('.srow__btn', r).addEventListener('click', function () { setActive(k, true); });
      r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && k !== Services.active) setActive(k, true); });
    });
    list.addEventListener('pointerleave', function () { if (inView && !RM) { var r = rows[Services.active]; r.classList.remove('is-timing'); void r.offsetWidth; r.classList.add('is-timing'); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        var r = rows[Services.active];
        if (inView && !RM) { r.classList.remove('is-timing'); void r.offsetWidth; r.classList.add('is-timing'); }
        else r.classList.remove('is-timing');
        if (Orbit.run) Orbit.run(inView);
      }, { threshold: 0.35 }).observe($('#services'));
    }
    setActive(0, true);
  }

  var Orbit = {};
  function initOrbit() {
    var wrap = $('#orbit'); if (!wrap) return;
    var svg = $('.orbit__svg', wrap), NS = 'http://www.w3.org/2000/svg';
    var ORB = [{ rx: 0.43, ry: 0.19, rot: -12, sp: 0.085 }, { rx: 0.3, ry: 0.36, rot: 24, sp: -0.11 }];
    var nodes = $$('.orbit__node', wrap).map(function (el, i) { return { el: el, id: el.dataset.node, o: i % 2, a: (i / 6) * Math.PI * 2 + (i % 2 ? 0.7 : 0) }; });
    var W = 0, H = 0, spokes = [], raf = 0, last = 0, running = false, activeId = 'google';
    function mk(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; }
    function build() {
      W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = '';
      mk('line', { x1: 0, y1: H / 2, x2: W, y2: H / 2, class: 'o-axis' });
      mk('line', { x1: W / 2, y1: 0, x2: W / 2, y2: H, class: 'o-axis' });
      ORB.forEach(function (o, k) { mk('ellipse', { cx: W / 2, cy: H / 2, rx: o.rx * W, ry: o.ry * H, transform: 'rotate(' + o.rot + ' ' + W / 2 + ' ' + H / 2 + ')', class: 'o-path' + (k ? ' o-path--dash' : '') }); });
      spokes = nodes.map(function () { return mk('line', { x1: W / 2, y1: H / 2, x2: W / 2, y2: H / 2, class: 'o-spoke' }); });
      place();
    }
    function pos(n) {
      var o = ORB[n.o], rx = o.rx * W, ry = o.ry * H, r = o.rot * Math.PI / 180;
      var ex = Math.cos(n.a) * rx, ey = Math.sin(n.a) * ry;
      return { x: W / 2 + ex * Math.cos(r) - ey * Math.sin(r), y: H / 2 + ex * Math.sin(r) + ey * Math.cos(r), z: Math.sin(n.a) };
    }
    function place() {
      nodes.forEach(function (n, i) {
        var p = pos(n), act = n.id === activeId;
        var s = act ? 1.08 : 0.84 + 0.16 * (p.z + 1) / 2;
        n.el.style.transform = 'translate(' + (p.x - n.el.offsetWidth / 2).toFixed(1) + 'px,' + (p.y - n.el.offsetHeight / 2).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
        n.el.style.zIndex = act ? 6 : (p.z > 0 ? 4 : 2);
        n.el.style.opacity = act ? 1 : (p.z > 0 ? 1 : 0.55);
        if (spokes[i]) { spokes[i].setAttribute('x2', p.x.toFixed(1)); spokes[i].setAttribute('y2', p.y.toFixed(1)); spokes[i].classList.toggle('is-active', act); }
      });
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      nodes.forEach(function (n) { n.a += ORB[n.o].sp * dt * (n.id === activeId ? 0.25 : 1); });
      place(); raf = requestAnimationFrame(frame);
    }
    Orbit.run = function (on) {
      if (RM) return;
      if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!on && running) { running = false; cancelAnimationFrame(raf); }
    };
    Orbit.setActive = function (id) { activeId = id; place(); };
    Orbit.build = build;
    build();
    window.addEventListener('resize', debounce(build, 150));
  }

  /* ------------------------------------------------------------ pricing */
  var Pricing = { key: 'google' };
  function initPricing() {
    var grid = $('#priceGrid'); if (!grid) return;
    var tabs = $$('[data-plan-tab]'), seg = $('#priceTabs'), ind = $('.seg__ind', seg), desc = $('#priceDesc');
    var card = function (p, i, key) {
      var g = PLANS[key], hi = i === 1;
      return '<article class="pcard glass' + (hi ? ' pcard--hi' : '') + '" data-tilt>' +
        '<div class="pcard__top"><span class="eyebrow">' + esc(g.label) + '</span>' + (hi ? '<span class="pcard__chip">Recommended</span>' : '<span class="eyebrow">' + pad(i + 1) + '</span>') + '</div>' +
        '<h3 class="pcard__name">' + esc(p[0]) + '</h3>' +
        '<div class="pcard__price"><span class="pcard__amt" data-amt="' + p[1] + '">$' + p[1] + '</span><span class="pcard__per">/ month</span></div>' +
        '<ul class="ticks">' + p[2].map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<button class="btn ' + (hi ? 'btn--accent' : 'btn--glass') + '" type="button" data-open="enquiry" data-service="' + esc(g.svc) + '" data-context="' + esc('Package: ' + g.label + ' — ' + p[0] + ' ($' + p[1] + '/month)') + '"><span class="scr">Discuss this package</span>' +
        (hi ? '<span class="btn__ic"><svg class="ic ic--xs"><use href="#i-arrow"/></svg></span>' : '<svg class="ic ic--xs"><use href="#i-arrow"/></svg>') + '</button></article>';
    };
    var moveInd = function () {
      var b = tabs.filter(function (t) { return t.dataset.planTab === Pricing.key; })[0]; if (!b) return;
      ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    };
    var render = function (key, animate) {
      var prev = $$('.pcard__amt', grid).map(function (a) { return +a.dataset.amt; });
      var draw = function () {
        grid.innerHTML = PLANS[key].plans.map(function (p, i) { return card(p, i, key); }).join('');
        bindTilt(grid); bindScramble(grid); bindMagnetic(grid); Dots.rebuild(grid); refit();
        grid.scrollLeft = 0;
        var cards = $$('.pcard', grid);
        if (animate && hasGSAP && !RM) {
          G.fromTo(cards, { opacity: 0, y: 26, rotateX: -10, filter: 'blur(6px)' }, { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', stagger: 0.08, duration: 0.8, ease: 'power3.out', clearProps: 'opacity,filter' });
          $$('.pcard__amt', grid).forEach(function (a, i) {
            var o = { v: prev[i] || 0 }, end = +a.dataset.amt;
            G.to(o, { v: end, duration: 0.9, ease: 'power3.out', onUpdate: function () { a.textContent = '$' + Math.round(o.v); } });
          });
        } else if (!$('#pricing').dataset.revealed && hasGSAP && !RM) {
          G.set(cards, { opacity: 0, y: 36 });
        }
      };
      if (animate && hasGSAP && !RM && grid.children.length) {
        G.to($$('.pcard', grid), { opacity: 0, y: -14, rotateX: 8, filter: 'blur(6px)', stagger: 0.05, duration: 0.28, ease: 'power2.in', onComplete: draw });
      } else draw();
    };
    Pricing.select = function (key) {
      if (!PLANS[key]) return;
      var changed = key !== Pricing.key; Pricing.key = key;
      tabs.forEach(function (t) { var on = t.dataset.planTab === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      desc.textContent = PLANS[key].desc;
      moveInd();
      if (changed) render(key, true);
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { Pricing.select(t.dataset.planTab); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n == null) return; e.preventDefault(); n = (n + tabs.length) % tabs.length; tabs[n].focus(); Pricing.select(tabs[n].dataset.planTab);
      });
    });
    render('google', false); moveInd();
    window.addEventListener('resize', debounce(moveInd, 100));
    if (document.fonts) document.fonts.ready.then(moveInd);
    Pricing.moveInd = moveInd;
  }

  /* ------------------------------------------------------------ reviews & results (Google Sheets) */
  function safeFetch(url, ms) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 3000);
    return fetch(url, { signal: c.signal, cache: 'no-store' }).finally(function () { clearTimeout(t); });
  }
  function initProof() {
    var rt = $('#reviewTrack'), xt = $('#resultTrack'); if (!rt) return;
    var starSvg = function (n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<svg class="ic' + (i > n ? ' off' : '') + '"><use href="#i-star"/></svg>'; return s; };
    var reviewCard = function (r) {
      var score = Math.max(0, Math.min(5, Number(r.rating) || 0)), nm = r.name || 'Client';
      return '<article class="rcard glass"><div class="rcard__stars" aria-label="' + score + ' out of 5">' + starSvg(score) + '</div>' +
        '<p class="rcard__q">“' + esc(r.comment || '') + '”</p>' +
        ((r.comment || '').length > 230 ? '<button class="rcard__more" type="button" data-open="quote" data-idx="' + r.__i + '">Read full review</button>' : '') +
        '<div class="rcard__by"><span class="rcard__av">' + esc(nm.trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(nm) + '</b>' + (r.company ? ' · ' + esc(r.company) : '') + (r.email ? '<br><span class="eyebrow">' + esc(r.email) + '</span>' : '') + '</span></div></article>';
    };
    var resultCard = function (r) {
      var metrics = [r.metric1, r.metric2, r.metric3, r.metric4].filter(Boolean);
      var links = Array.isArray(r.proofLinks) ? r.proofLinks.slice(0, 4) : [];
      return '<article class="rcard glass"><span class="rcard__kicker">' + esc(r.service || 'Result') + '</span><h3 class="rcard__t">' + esc(r.title || 'Client result') + '</h3>' +
        (r.clientName || r.company ? '<p class="eyebrow">' + esc((r.clientName || 'Client') + (r.company ? ' · ' + r.company : '')) + '</p>' : '') +
        (r.summary ? '<p class="rcard__q">' + esc(r.summary) + '</p>' : '') +
        (metrics.length ? '<ul class="rcard__metrics">' + metrics.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') +
        (links.length ? '<div class="rcard__links">' + links.map(function (u, i) { return /^https?:\/\//i.test(u) ? '<a class="btn btn--line btn--sm" href="' + esc(u) + '" target="_blank" rel="noopener"><span class="btn__label">View proof ' + (i + 1) + '</span><svg class="ic ic--arrow"><use href="#i-arrow"/></svg></a>' : ''; }).join('') + '</div>' : '') + '</article>';
    };
    var empty = function (kind) {
      return kind === 'reviews'
        ? '<article class="rcard glass rcard--empty"><svg class="ic ic-big"><use href="#i-quote"/></svg><h3 class="rcard__t">Approved client feedback will appear here.</h3><p class="rcard__q">Worked with Cosmos Digi? Your review helps other businesses choose with confidence.</p><button class="btn btn--accent btn--sm" type="button" data-open="review">Leave a review<span class="btn__ic"><svg class="ic ic--xs"><use href="#i-arrow"/></svg></span></button></article>' +
          '<article class="rcard glass rcard--empty"><svg class="ic ic-big"><use href="#i-star"/></svg><h3 class="rcard__t">Every review is checked before it’s published.</h3><p class="rcard__q">Submissions stay private until they’re approved — so what you read here is real.</p></article>'
        : '<article class="rcard glass rcard--empty"><svg class="ic ic-big"><use href="#i-trend"/></svg><h3 class="rcard__t">New case studies are on the way.</h3><p class="rcard__q">Approved and published client results will appear here automatically.</p><button class="btn btn--accent btn--sm" type="button" data-open="result">Share a result<span class="btn__ic"><svg class="ic ic--xs"><use href="#i-arrow"/></svg></span></button></article>';
    };
    var ctaCard = '<article class="rcard glass rcard--cta"><svg class="ic ic-big"><use href="#i-quote"/></svg><h3 class="rcard__t">Worked with Cosmos Digi?</h3><p class="rcard__q">Share your experience — every review is checked before it’s published.</p><button class="btn btn--accent btn--sm" type="button" data-open="review">Leave a review<span class="btn__ic"><svg class="ic ic--xs"><use href="#i-arrow"/></svg></span></button></article>';
    var skeleton = '<article class="rcard glass"><div class="skel" style="height:16px;width:96px"></div><div class="skel" style="height:14px;width:100%"></div><div class="skel" style="height:14px;width:86%"></div><div class="skel" style="height:14px;width:64%"></div></article>';
    var paint = function (track, items, kind) {
      var has = Array.isArray(items) && items.length;
      if (kind === 'reviews') REVIEWS = has ? items.slice().reverse().map(function (r, i) { return Object.assign({}, r, { __i: i }); }) : [];
      var list = kind === 'reviews' ? REVIEWS : (has ? items.slice().reverse() : []);
      var html = has ? list.map(kind === 'reviews' ? reviewCard : resultCard).join('') + (kind === 'reviews' ? ctaCard : '') : empty(kind);
      track.innerHTML = html;
      bindScramble(track); refit();
      if ($('#reviews').dataset.revealed && hasGSAP && !RM) G.from($$('.rcard', track), { opacity: 0, y: 24, stagger: 0.07, duration: 0.7, ease: 'power3.out', clearProps: 'all' });
      else if (hasGSAP && !RM) G.set($$('.rcard', track), { opacity: 0, y: 36 });
    };
    var load = function (track, action, key, kind) {
      var cached = null; try { cached = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
      if (Array.isArray(cached)) paint(track, cached, kind); else track.innerHTML = skeleton + skeleton + skeleton;
      safeFetch(ENDPOINT + '?action=' + action + '&_=' + Date.now(), kind === 'reviews' ? 6000 : 7000)
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (items) { if (!Array.isArray(items)) throw 0; try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) {} paint(track, items, kind); })
        .catch(function () { if (!Array.isArray(cached)) paint(track, [], kind); });
    };
    load(rt, 'reviews', REVIEW_CACHE, 'reviews');
    load(xt, 'results', RESULT_CACHE, 'results');

    var tabs = $$('[data-proof-tab]'), seg = $('#proofTabs'), ind = $('.seg__ind', seg), cur = 'reviews';
    var moveInd = function () { var b = tabs.filter(function (t) { return t.dataset.proofTab === cur; })[0]; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)'; };
    var select = function (k) {
      if (k === cur) return; cur = k;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.proofTab === k)); });
      var show = $('#panel-' + k), hide = $('#panel-' + (k === 'reviews' ? 'results' : 'reviews'));
      hide.hidden = true; show.hidden = false; moveInd();
      if (hasGSAP && !RM) G.fromTo($$('.rcard', show), { opacity: 0, x: 40 }, { opacity: 1, x: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out', clearProps: 'all' });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t.dataset.proofTab); }); });
    moveInd(); window.addEventListener('resize', debounce(moveInd, 100)); if (document.fonts) document.fonts.ready.then(moveInd);
    var activeTrack = function () { return cur === 'reviews' ? rt : xt; };
    $('[data-track-prev]').addEventListener('click', function () { var t = activeTrack(), c = t.firstElementChild; t.scrollBy({ left: -((c ? c.offsetWidth : 300) + 20), behavior: 'smooth' }); });
    $('[data-track-next]').addEventListener('click', function () { var t = activeTrack(), c = t.firstElementChild; t.scrollBy({ left: (c ? c.offsetWidth : 300) + 20, behavior: 'smooth' }); });
    [rt, xt].forEach(dragScroll);
  }
  function dragScroll(track) {
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-drag'); } track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; track.classList.remove('is-drag'); });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  /* ------------------------------------------------------------ FAQ */
  function initFAQ() {
    var qs = $$('.qa');
    qs.forEach(function (q) {
      $('.qa__q', q).addEventListener('click', function () {
        var open = !q.classList.contains('is-open');
        qs.forEach(function (o) { o.classList.remove('is-open'); $('.qa__q', o).setAttribute('aria-expanded', 'false'); });
        if (open) { q.classList.add('is-open'); $('.qa__q', q).setAttribute('aria-expanded', 'true'); }
      });
    });
  }

  /* ------------------------------------------------------------ carousel dots (mobile) */
  var Dots = {
    rebuild: function (car) {
      var sec = car.closest('.section'); if (!sec) return;
      var host = $('.dots[data-dots-for="' + sec.id + '"]'); if (!host) return;
      host.innerHTML = Array.prototype.map.call(car.children, function (_, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('');
    }
  };
  function initDots() {
    $$('[data-carousel]').forEach(function (car) {
      Dots.rebuild(car);
      car.addEventListener('scroll', function () {
        var sec = car.closest('.section'), host = sec && $('.dots[data-dots-for="' + sec.id + '"]'); if (!host) return;
        var kids = car.children, best = 0, bd = Infinity, mid = car.scrollLeft + car.clientWidth / 2;
        for (var i = 0; i < kids.length; i++) { var c = kids[i].offsetLeft + kids[i].offsetWidth / 2, d = Math.abs(c - mid); if (d < bd) { bd = d; best = i; } }
        $$('i', host).forEach(function (dot, k) { dot.classList.toggle('on', k === best); });
      }, { passive: true });
    });
  }

  /* ------------------------------------------------------------ BusyBox micro-interactions */
  function initCursor() {
    if (!FINE || RM) return;
    var c = document.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span class="cursor__dot"></span>';
    document.body.appendChild(c); root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      c.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
      if (!root.classList.contains('modal-open')) c.classList.add('is-on');
      c.classList.toggle('is-link', !!(e.target.closest && e.target.closest('a, button, [data-cursor], .track, input, textarea, label.drop, .orbit__core')));
    }, { passive: true });
    root.addEventListener('pointerleave', function () { c.classList.remove('is-on'); });
    window.addEventListener('pointerdown', function () { c.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { c.classList.remove('is-down'); });
  }
  var SCR_U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', SCR_L = 'abcdefghijklmnopqrstuvwxyz', SCR_D = '0123456789';
  function scramble(el) {
    if (el._scr) return;
    var orig = el.dataset.t || (el.dataset.t = el.textContent);
    var w = el.getBoundingClientRect().width; if (!w) return;
    el._scr = true; el.style.width = w + 'px';
    var t0 = performance.now(), dur = 460, n = orig.length, frame = 0;
    (function step(now) {
      var p = (now - t0) / dur;
      if (p >= 1) { el.textContent = orig; el.style.width = ''; el._scr = false; return; }
      if (frame++ % 2 === 0) {
        var out = '';
        for (var i = 0; i < n; i++) {
          var ch = orig[i];
          if (ch === ' ' || p > 0.12 + 0.88 * (i / n)) { out += ch; continue; }
          var set = /[A-Z]/.test(ch) ? SCR_U : /[a-z]/.test(ch) ? SCR_L : /[0-9]/.test(ch) ? SCR_D : null;
          out += set ? set[(Math.random() * set.length) | 0] : ch;
        }
        el.textContent = out;
      }
      requestAnimationFrame(step);
    })(t0);
  }
  function bindScramble(scope) {
    if (!FINE || RM) return;
    $$('.scr', scope).forEach(function (s) {
      var host = s.closest('a, button'); if (!host || host._scrB) return; host._scrB = true;
      host.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') $$('.scr', host).forEach(scramble); });
    });
  }
  function bindMagnetic(scope) {
    if (!FINE || RM || !hasGSAP) return;
    $$('[data-magnetic]', scope).forEach(function (el) {
      if (el._mag) return; el._mag = true;
      var xTo = G.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }), yTo = G.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * 0.25); yTo((e.clientY - (r.top + r.height / 2)) * 0.32); });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }
  function bindTilt(scope) {
    if (!FINE || RM || !hasGSAP) return;
    $$('[data-tilt]', scope).forEach(function (el) {
      if (el._tilt) return; el._tilt = true;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        G.to(el, { rotateY: (px - 0.5) * 7, rotateX: (0.5 - py) * 7, transformPerspective: 900, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      });
      el.addEventListener('pointerleave', function () { G.to(el, { rotateX: 0, rotateY: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' }); });
    });
  }

  /* ------------------------------------------------------------ split text + reveals */
  function prepSplits() {
    $$('[data-split]').forEach(function (el) {
      if (!hasGSAP || !SPLIT || RM) { el.classList.add('is-split'); return; }
      var parts = $('.t-a', el) ? $$('.t-a, .t-b', el) : [el];
      parts.forEach(function (p) {
        SPLIT.create(p, { type: 'lines', linesClass: 'line', tag: 'span', aria: 'none', autoSplit: true,
          onSplit: function (self) { if (!el.dataset.revealed) G.set(self.lines, { '--m': 100 }); } });
      });
      el.classList.add('is-split');
    });
  }
  function revealLines(el, delay) {
    if (!el) return null;
    el.dataset.revealed = '1';
    if (!hasGSAP || RM) return null;
    var lines = $$('.line', el);
    return G.fromTo(lines, { '--m': 100 }, { '--m': 0, duration: 1.6, stagger: 0.12, ease: 'power2.out', delay: delay || 0 });
  }
  function countUp(el) {
    if (!el || el._counted) return; el._counted = true;
    var end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (!hasGSAP || RM) { el.textContent = pre + end + suf; return; }
    var o = { v: 0 }; G.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = pre + Math.round(o.v) + suf; } });
  }
  var RV = '.wcard, .why__foot, .srow, .orbit, .proc__stage, .proc__labels, .out__intro > *, .bcard, .marquee, .price__ctrl, .pcard, .price__note, .about__photo, .about__lead, .about__p, .stats > div, .about__actions, .proof__ctrl, .rcard, .proof__foot, .faq__intro, .faq__card, .qa, .cta__opts .opt';
  function initReveals() {
    if (!hasGSAP || RM) { $$('[data-count]').forEach(countUp); return; }
    $$('.section:not(.hero)').forEach(function (sec) {
      var items = $$(RV, sec).filter(function (x) { return !x.hasAttribute('data-split'); });
      G.set(items, { opacity: 0, y: 36 });
      G.set($$('.sh__meta > *', sec), { opacity: 0, y: 10 });
      ST.create({ trigger: sec, start: 'top 72%', once: true, onEnter: function () {
        sec.dataset.revealed = '1';
        G.to($$('.sh__meta > *', sec), { opacity: 1, y: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out' });
        $$('[data-split]', sec).forEach(function (el, i) { revealLines(el, 0.08 + i * 0.12); });
        var live = $$(RV, sec).filter(function (x) { return !x.hasAttribute('data-split'); });
        G.fromTo(live, { opacity: 0, y: 36, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.07, duration: 1.1, delay: 0.25, ease: 'power3.out', clearProps: 'opacity,filter' });
        $$('[data-count]', sec).forEach(countUp);
        $$('.bcard__chart path, .bcard__chart circle', sec).forEach(function (p, i) {
          if (!p.getTotalLength) return; var L = p.getTotalLength(); if (!L) return;
          G.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, delay: 0.5 + (i % 8) * 0.05, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
        });
      } });
      // depth: sections rise in and recede out as you pass them (BusyBox hero-style parallax)
      if (sec.id !== 'process') {
        var fit = $('.fit', sec);
        var tl = G.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
        tl.fromTo(fit, { y: function () { return vh() * 0.08; } }, { y: 0, ease: 'none', duration: 1 })
          .to(fit, { y: function () { return vh() * 0.14; }, opacity: 0.12, ease: 'none', duration: 1 });
      }
    });
    // hero parallax driver (--hp, like BusyBox)
    ST.create({ trigger: '#home', start: 'top top', end: 'bottom top', scrub: true, onUpdate: function (s) { $('#home').style.setProperty('--hp', s.progress.toFixed(4)); } });
  }

  /* ------------------------------------------------------------ process (pinned, BusyBox ruler) */
  function initProcess() {
    var sec = $('#process'); if (!sec) return;
    var steps = $$('.pstep', sec), labels = $$('.proc__labels li', sec), strip = $('.ptl__strip', sec), read = $('.ptl__read b', sec);
    var n = steps.length, cur = 0, ticks = [], GAP = 14, i0 = 0, i1 = 0, stepIdx = [];
    function build() {
      strip.innerHTML = ''; ticks = [];
      var count = Math.ceil((innerWidth * 2.6) / GAP);
      i0 = Math.round(count * 0.25); i1 = Math.round(count * 0.75);
      stepIdx = []; for (var s = 0; s < n; s++) stepIdx.push(Math.round(i0 + (i1 - i0) * s / (n - 1)));
      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i++) {
        var t = document.createElement('span');
        t.className = 'ptl__tick' + (stepIdx.indexOf(i) > -1 ? ' ptl__tick--step' : (i % 10 === 0 ? ' ptl__tick--maj' : ''));
        t.style.left = (i * GAP) + 'px'; frag.appendChild(t); ticks.push(t);
      }
      strip.appendChild(frag); strip.style.width = (count * GAP) + 'px';
    }
    function setStep(i) {
      if (i === cur) return;
      var prev = steps[cur], next = steps[i], d = i > cur ? 1 : -1;
      if (hasGSAP && !RM) {
        G.killTweensOf([prev, next]);
        G.to(prev, { autoAlpha: 0, yPercent: -14 * d, filter: 'blur(8px)', duration: 0.45, ease: 'power2.in' });
        G.fromTo(next, { autoAlpha: 0, yPercent: 16 * d, filter: 'blur(8px)' }, { autoAlpha: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.85, delay: 0.1, ease: 'power3.out' });
      }
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      cur = i; read.textContent = pad(i + 1);
    }
    function update(p) {
      var pos = p * (n - 1);
      setStep(Math.min(n - 1, Math.round(pos)));
      labels.forEach(function (l, k) {
        l.style.setProperty('--f', Math.max(0, Math.min(1, pos - k + 1)).toFixed(3));
        l.classList.toggle('is-active', k === cur); l.classList.toggle('is-done', k < cur);
      });
      sec.style.setProperty('--pp', p.toFixed(3));
      var cx = innerWidth / 2, at = (i0 + (i1 - i0) * p) * GAP, tx = cx - at;
      strip.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
      for (var i = 0; i < ticks.length; i++) {
        var x = i * GAP + tx; if (x < -20 || x > innerWidth + 20) continue;
        var dd = Math.abs(x - cx), k = Math.max(0, 1 - dd / 260);
        ticks[i].style.transform = 'scaleY(' + (1 + 2.2 * k * k).toFixed(3) + ')';
      }
    }
    build();
    if (hasGSAP) {
      procST = ST.create({ trigger: sec, start: 'top top', end: function () { return '+=' + Math.round(vh() * 2.8); }, pin: true, anticipatePin: 1,
        onUpdate: function (s) { update(s.progress); }, onRefreshInit: build, onRefresh: function (s) { update(s.progress); } });
    }
    update(0);
  }

  /* ------------------------------------------------------------ signal line (Ask Lionel scroll HUD) */
  function initSignal() {
    var s = $('#signal'); if (!s) return;
    var track = $('.signal__track', s), packet = $('.signal__packet', s), read = $('.signal__readout', s), ticks = [];
    function build() {
      $$('.signal__tick', track).forEach(function (t) { t.remove(); });
      var lim = lenis ? lenis.limit : (document.documentElement.scrollHeight - innerHeight);
      ticks = $$('.section').map(function (sec) {
        var f = Math.min(1, targetY(sec) / Math.max(1, lim));
        var t = document.createElement('span'); t.className = 'signal__tick'; t.style.top = (f * 100).toFixed(2) + '%';
        t.innerHTML = '<span>' + esc(sec.dataset.label || sec.id) + '</span>';
        t.addEventListener('click', function () { go(sec); });
        track.appendChild(t); return { el: t, f: f };
      });
      update();
    }
    function update() {
      var lim = lenis ? lenis.limit : (document.documentElement.scrollHeight - innerHeight);
      var p = lim > 0 ? Math.min(1, Math.max(0, scrollY() / lim)) : 0;
      packet.style.transform = 'translate3d(0,' + (p * track.clientHeight).toFixed(1) + 'px,0)';
      read.textContent = pad(Math.round(p * 100), 3);
      ticks.forEach(function (t) { t.el.toggleAttribute('data-passed', t.f <= p + 0.002); });
    }
    onScroll(update);
    if (hasGSAP) ST.addEventListener('refresh', build);
    build();
  }

  /* ------------------------------------------------------------ fit every section to one screen */
  function fitAll() {
    $$('.section').forEach(function (sec) {
      var fit = $('.fit', sec); if (!fit || sec.classList.contains('hero')) return;
      // CSS zoom (not transform) so GSAP's own transforms on .fit never fight the fit
      fit.style.zoom = '';
      var cs = getComputedStyle(sec);
      var avail = sec.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (sec.id === 'process') avail -= Math.min(60, vh() * 0.06);
      var need = fit.offsetHeight;
      if (need > avail + 1) fit.style.zoom = Math.max(0.6, avail / need).toFixed(4);
    });
  }

  var refit = debounce(function () { fitAll(); }, 80);

  /* ------------------------------------------------------------ gentle section snapping */
  function initSnap() {
    if (!lenis || RM || !hasGSAP) return;
    var pts = [], t = 0, busy = false, touching = false;
    var compute = function () {
      pts = [0];
      $$('.section').forEach(function (sec) {
        if (sec.id === 'home') return;
        if (sec.id === 'process' && procST) { for (var i = 0; i < 5; i++) pts.push(procST.start + (procST.end - procST.start) * i / 4); }
        else pts.push(targetY(sec));
      });
      pts.push(lenis.limit);
    };
    ST.addEventListener('refresh', compute); compute();
    var schedule = function () { clearTimeout(t); t = setTimeout(trySnap, 200); };
    window.addEventListener('touchstart', function () { touching = true; clearTimeout(t); }, { passive: true });
    window.addEventListener('touchend', function () { touching = false; schedule(); }, { passive: true });
    lenis.on('scroll', function () { if (!busy) schedule(); });
    function trySnap() {
      if (touching || busy || Modal.stack.length || root.classList.contains('menu-open') || root.classList.contains('is-loading') || lenis.isStopped) return;
      if (lenis.isScrolling === 'smooth') { schedule(); return; }
      var y = lenis.scroll, best = null, bd = Infinity;
      pts.forEach(function (p) { var d = Math.abs(p - y); if (d < bd) { bd = d; best = p; } });
      if (best == null || bd < 3 || bd > vh() * 0.4) return;
      busy = true;
      lenis.scrollTo(best, { duration: 0.9, easing: function (x) { return 1 - Math.pow(1 - x, 3); }, onComplete: function () { busy = false; } });
      setTimeout(function () { busy = false; }, 1300);
    }
  }

  /* ------------------------------------------------------------ misc */
  function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function initClock() {
    var c = $('#clock'); if (!c) return;
    var f; try { f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { return; }
    var tick = function () { c.textContent = f.format(new Date()); }; tick(); setInterval(tick, 1000);
  }
  function initVideos() {
    var hv = $('#heroVideo'), cv = $('#ctaVideo');
    if (!('IntersectionObserver' in window)) return;
    if (hv) new IntersectionObserver(function (en) { var p; if (en[0].isIntersecting) { p = hv.play(); if (p && p.catch) p.catch(function () {}); } else hv.pause(); }, { threshold: 0.02 }).observe(hv);
    if (cv) new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { if (!cv.src) cv.src = cv.dataset.src; var p = cv.play(); if (p && p.catch) p.catch(function () {}); }
      else if (cv.src) cv.pause();
    }, { rootMargin: '300px 0px', threshold: 0 }).observe(cv);
    var fw = $('.foot__word');
    if (fw) new IntersectionObserver(function (en) { fw.classList.toggle('is-in', en[0].isIntersecting); }, { threshold: 0.4 }).observe(fw);
  }

  /* ------------------------------------------------------------ intro (after the preloader hands over) */
  function intro() {
    root.classList.remove('is-loading');
    if (lenis && !Modal.stack.length) lenis.start();
    if (!hasGSAP || RM) { $$('[data-count]').forEach(countUp); afterIntro(); return; }
    var tl = G.timeline({ defaults: { ease: 'power3.out' }, onComplete: afterIntro });
    tl.from('.hero__media', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
      .from('.hero__video', { scale: 1.16, duration: 2.8, ease: 'power2.out' }, 0)
      .from('.hero__axis:not(.hero__axis--v)', { scaleX: 0, duration: 1.7, ease: 'expo.inOut' }, 0.1)
      .from('.hero__axis--v', { scaleY: 0, duration: 1.7, ease: 'expo.inOut' }, 0.2)
      .from('.hero__rays .rays, .hero__rays .ray-tips', { scale: 0, svgOrigin: '0 0', opacity: 0, duration: 1.6, ease: 'expo.out', stagger: 0.1 }, 0.55)
      .from('.hero__node', { scale: 0, rotate: -120, opacity: 0, duration: 1.3, ease: 'back.out(1.6)', clearProps: 'opacity' }, 0.6)
      .from('.hero__head .tag', { opacity: 0, y: 12, filter: 'blur(6px)', duration: 0.9, clearProps: 'filter' }, 0.55)
      .add(function () { revealLines($('.hero__title')); }, 0.6)
      .add(function () { revealLines($('.hero__text')); }, 0.95)
      .from('.hero__ctas > *', { opacity: 0, y: 18, stagger: 0.08, duration: 0.9, clearProps: 'opacity' }, 1.05)
      .from('.hero__card', { opacity: 0, y: 30, filter: 'blur(10px)', duration: 1.2, clearProps: 'opacity,filter' }, 1.1)
      .add(function () { $$('.hero [data-count]').forEach(countUp); }, 1.2)
      .from('.hero__hud .hud-row', { opacity: 0, y: 8, stagger: 0.07, duration: 0.7 }, 1.25)
      .from('.scroll-cue', { opacity: 0, duration: 0.8 }, 1.4)
      .from('.hdr .logo, .hdr .nav, .hdr__right', { opacity: 0, y: -16, stagger: 0.07, duration: 0.9, clearProps: 'all' }, 0.35)
      .from('.switcher, .signal', { opacity: 0, y: 16, duration: 0.8, stagger: 0.1, clearProps: 'all' }, 1.3);
  }
  function afterIntro() {
    if (jumpTo) { var t = document.getElementById(jumpTo); jumpTo = null; if (t) setTimeout(function () { go(t, 1.8); }, 150); }
  }

  /* ------------------------------------------------------------ boot */
  function boot() {
    var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
    initLenis();
    initThemes();
    initHeader();
    initModals();
    initForms();
    initServices();
    initOrbit();
    initPricing();
    initProof();
    initFAQ();
    initDots();
    initClock();
    initVideos();
    initCursor();
    bindScramble(document); bindMagnetic(document); bindTilt(document);

    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      prepSplits();
      fitAll();
      initProcess();
      initReveals();
      initSignal();
      initSnap();
      if (hasGSAP) ST.refresh();
      if (Orbit.build) Orbit.build();
      var onResize = debounce(function () { fitAll(); if (hasGSAP) ST.refresh(); }, 220);
      window.addEventListener('resize', onResize);
      var pre = window.CDPreloader ? window.CDPreloader.done : Promise.resolve();
      pre.then(intro);
    });
    // failsafe: never leave the page locked
    setTimeout(function () { if (root.classList.contains('is-loading')) { var p = $('#preloader'); if (p) p.remove(); intro(); } }, 10000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
