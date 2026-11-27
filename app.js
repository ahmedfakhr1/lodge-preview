(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- cover: first-visit veil, repeat-visit hold ---------- */
  (function () {
    var cover = $('#cover');
    if (!cover) return;
    var veil = h.classList.contains('veil'), hold = h.classList.contains('hold');
    if (!veil && !hold) return;
    var t0 = Date.now(), line = $('.cover-line b', cover), ready = false, done = false;
    var min = veil ? 1200 : 0, cap = veil ? 2500 : 3000, fade = veil ? 800 : 500;
    var hero = $('.hero-photo img') || $('.m-photo img');
    var imgOk = !hero ? Promise.resolve() : (hero.decode ? hero.decode().catch(function () {}) :
      (hero.complete ? Promise.resolve() : new Promise(function (r) { hero.onload = hero.onerror = r; })));
    Promise.all([d.fonts ? d.fonts.ready : 1, imgOk]).then(function () { ready = true; });
    function finish() {
      if (done) return;
      done = true;
      if (line) line.style.transform = 'scaleX(1)';
      try { localStorage.setItem('lodge-seen', '1'); } catch (e) {}
      cover.classList.add('out');
      setTimeout(function () { h.classList.remove('veil', 'hold'); }, reduce ? 0 : fade + 60);
    }
    function tick() {
      if (done) return;
      var t = Date.now() - t0;
      if (veil && line) line.style.transform = 'scaleX(' + (ready ? 1 : Math.min(.85, t / 1500)) + ')';
      if ((ready && t >= min) || t >= cap) { finish(); return; }
      setTimeout(tick, 60);
    }
    tick();
  })();

  /* ---------- drawer ---------- */
  var drawer = $('#drawer'), burger = $('.hdr .burger');
  function openDrawer() {
    drawer.hidden = false; burger.setAttribute('aria-expanded', 'true'); h.classList.add('noscroll');
    var c = $('.drawer-close', drawer); if (c) c.focus();
  }
  function closeDrawer(back) {
    if (drawer.hidden) return;
    drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); h.classList.remove('noscroll');
    if (back) burger.focus();
  }
  if (drawer && burger) {
    burger.addEventListener('click', openDrawer);
    $('.drawer-close', drawer).addEventListener('click', function () { closeDrawer(true); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { closeDrawer(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(true); });
    matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) closeDrawer(false); });
  }

  /* ---------- Arabic note ---------- */
  var dlg = $('#ar-dialog');
  $$('[data-ar]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!dlg) return;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg && dlg.close) dlg.close(); });

  /* ---------- header logo: shown once the big hero logo has gone ---------- */
  var heroLogo = $('.hero-logo');
  if (heroLogo && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      d.body.classList.toggle('at-hero', es[0].isIntersecting);
    }, { threshold: 0 }).observe(heroLogo);
  } else { d.body.classList.remove('at-hero'); }

  /* ---------- bottom bar and floating block ---------- */
  var bar = $('#bar'), fab = $('#fab'), over = { footer: false, plan: false, block: false };
  function barState() { if (bar) bar.classList.toggle('hide', over.footer || over.plan || over.block || scrolledDown); }
  function fabState() { if (fab) fab.classList.toggle('gone', over.footer || over.block); }
  var lastY = window.scrollY, scrolledDown = false, ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (y > lastY + 8 && y > 120) scrolledDown = true;
      else if (y < lastY - 8 || y <= 120) scrolledDown = false;
      lastY = y; ticking = false; barState();
    });
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    var foot = $('#footer'), plan = $('#plan');
    if (foot) new IntersectionObserver(function (es) {
      over.footer = es[0].isIntersecting;
      fabState(); barState();
    }, { threshold: 0 }).observe(foot);
    if (plan) new IntersectionObserver(function (es) { over.plan = es[0].isIntersecting; barState(); }, { threshold: 0, rootMargin: '0px 0px -25% 0px' }).observe(plan);
    /* the large block is the one menu action in its own moment: the floating block and the bar step aside while it is on screen */
    var big = $('.block-lg');
    if (big) new IntersectionObserver(function (es) { over.block = es[0].isIntersecting; fabState(); barState(); }, { threshold: 0, rootMargin: '-8% 0px -8% 0px' }).observe(big);
  }

  /* ---------- one gentle fade per section ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      rv.forEach(function (n) { io.observe(n); });
    } else { rv.forEach(function (n) { n.classList.add('in'); }); }
  }

  /* ---------- menu chips ---------- */
  var chipsBar = $('.chips-in');
  if (chipsBar) {
    var chips = $$('.chip-a', chipsBar), secs = $$('.m-sec');
    var setActive = function (id) {
      chips.forEach(function (c) {
        var on = c.getAttribute('href') === '#' + id;
        if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
        if (on) {
          var left = c.offsetLeft - (chipsBar.clientWidth - c.offsetWidth) / 2;
          chipsBar.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    };
    if ('IntersectionObserver' in window) {
      var hdr = parseFloat(getComputedStyle(h).getPropertyValue('--hdr')) || 56;
      var top = Math.round(hdr + 56 + 24);
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
      }, { rootMargin: '-' + top + 'px 0px -70% 0px', threshold: 0 });
      secs.forEach(function (s) { so.observe(s); });
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { setActive(c.getAttribute('href').slice(1)); }); });
  }

  /* ---------- plan a table ---------- */
  var form = $('#plan-form');
  if (form) {
    var BR = {
      madinaty: ['Madinaty', '201100586556', '+201100586556'],
      marassi: ['Clubhouse, Marassi', '201127852889', '+201127852889'],
      playa: ['The Spine, Playa', '201280811361', '+201280811361']
    };
    var send = $('#pf-send'), call = $('#pf-call'), err = $('#pf-error');
    var nameI = $('#pf-name'), dateI = $('#pf-date'), timeI = $('#pf-time'), guestsI = $('#pf-guests');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var now = new Date();
    dateI.min = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var checked = function (n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ''; };
    var niceDate = function (v) {
      if (!v) return '';
      var p = v.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
      return dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    };
    function update() {
      var b = BR[checked('branch')] || BR.madinaty, occ = checked('occasion');
      var lines = ['Hello Lodge, I would like to plan a table.',
        'Name: ' + nameI.value.trim(), 'Branch: ' + b[0], 'Date: ' + niceDate(dateI.value),
        'Time: ' + (timeI.value || ''), 'Guests: ' + guestsI.value];
      if (occ) lines.push('Occasion: ' + occ);
      send.href = 'https://wa.me/' + b[1] + '?text=' + encodeURIComponent(lines.join('\n'));
      call.href = 'tel:' + b[2];
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    var LBL = { 'pf-name': 'your name', 'pf-date': 'a date', 'pf-time': 'a time' };
    var req = [nameI, dateI, timeI];
    function mark(f, on) {
      if (on) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'pf-error'); }
      else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
    }
    function settle() {
      if (!req.some(function (f) { return f.getAttribute('aria-invalid'); })) err.hidden = true;
    }
    req.forEach(function (f) {
      var fix = function () { if (f.value.trim()) { mark(f, false); settle(); } };
      f.addEventListener('input', fix); f.addEventListener('change', fix);
    });
    send.addEventListener('click', function (e) {
      update();
      var empty = req.filter(function (f) { return !f.value.trim(); });
      req.forEach(function (f) { mark(f, empty.indexOf(f) > -1); });
      if (!empty.length) { err.hidden = true; return; }
      e.preventDefault();
      var list = empty.map(function (f) { return LBL[f.id]; });
      err.textContent = 'Add ' + (list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0]) + ' first.';
      err.hidden = false; empty[0].focus();
    });
    update();
  }

  /* ---------- signature ---------- */
  (function () {
    var a = document.querySelector('a.sig');
    if (!a) return;
    function play() { a.classList.remove('on'); void a.getBoundingClientRect(); a.classList.add('on'); }
    a.addEventListener('mouseenter', function () { if (!a.classList.contains('on')) play(); });
    if (!matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(play, 400); } }, { threshold: .9 });
    io.observe(a);
  })();
})();
