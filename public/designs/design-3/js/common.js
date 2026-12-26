/* Shared helpers: data access, money, image paths, footer facts, "added" feedback.
   Loaded after ../kit/data.js on every page. */
(function () {
  'use strict';
  var M = window.MIDNIGHT;

  function money(n) {
    var v = Math.round(n * 100) / 100;
    var whole = Math.abs(v - Math.round(v)) < 0.001;
    return '\u20B9' + v.toLocaleString('en-IN', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function flavour(slug) {
    for (var i = 0; i < M.flavours.length; i++) if (M.flavours[i].slug === slug) return M.flavours[i];
    return null;
  }
  function flavourIndex(slug) {
    for (var i = 0; i < M.flavours.length; i++) if (M.flavours[i].slug === slug) return i;
    return -1;
  }
  function size(id) {
    for (var i = 0; i < M.sizes.length; i++) if (M.sizes[i].id === id) return M.sizes[i];
    return null;
  }
  function defaultSize() {
    for (var i = 0; i < M.sizes.length; i++) if (M.sizes[i].default) return M.sizes[i];
    return M.sizes[0];
  }
  /* Sizes in the order a shopper reads them: small to large. */
  function sizesByWeight() {
    return M.sizes.slice().sort(function (a, b) { return parseInt(a.id, 10) - parseInt(b.id, 10); });
  }
  /* Short label: "12 g", "55 g", "77 g" and the kind of pack. */
  function sizeShort(s) { return s.id.replace('g', ' g'); }
  function sizeKind(s) { return /jar/i.test(s.name) ? 'jar' : 'pouch'; }

  var DIM = {
    '55g': { w: 702, h: 1100 }, '12g': { w: 788, h: 1100 }, '77g': { w: 381, h: 1100 },
    '55g-back': { w: 1084, h: 1700 }, '12g-back': { w: 1217, h: 1700 }
  };
  /* Front image for a flavour at a size. */
  function packFront(f, sizeId) {
    var key = sizeId === '12g' ? 'pouch_12g' : sizeId === '77g' ? 'jar_77g' : 'pouch_55g';
    return { src: f.images[key], w: DIM[sizeId].w, h: DIM[sizeId].h };
  }
  /* Back image. There is no jar back in the kit, so the jar shows the pouch back. */
  function packBack(f, sizeId) {
    var key = sizeId === '12g' ? 'pouch_12g_back' : 'pouch_55g_back';
    var d = sizeId === '12g' ? DIM['12g-back'] : DIM['55g-back'];
    return { src: f.images[key], w: d.w, h: d.h, borrowed: sizeId === '77g' };
  }

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* Polite announcements for screen readers. */
  function say(msg) {
    var live = document.getElementById('live');
    if (!live) return;
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 30);
  }

  /* Button feedback after adding: the label changes for a moment. */
  function flashAdded(btn, text) {
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    clearTimeout(btn._t);
    btn.textContent = text;
    btn.classList.add('is-added');
    btn._t = setTimeout(function () {
      btn.textContent = btn.dataset.label;
      btn.classList.remove('is-added');
    }, 2600);
  }

  /* Company facts in the footer and anywhere marked data-co. */
  function fillCompany() {
    var c = M.company;
    document.querySelectorAll('[data-co]').forEach(function (n) {
      var k = n.getAttribute('data-co');
      if (c[k] == null) return;
      if (n.tagName === 'A') {
        if (k === 'email') n.href = 'mailto:' + c.email;
        if (k === 'phone') n.href = 'tel:' + c.phone.replace(/\s+/g, '');
        if (k === 'instagram') n.href = c.instagram;
        if (k === 'instagram') { n.textContent = '@' + c.instagram.split('/').filter(Boolean).pop(); return; }
      }
      n.textContent = c[k];
    });
    document.querySelectorAll('[data-tagline]').forEach(function (n) { n.textContent = M.story.brand_line; });
  }

  window.MB = {
    M: M, money: money, flavour: flavour, flavourIndex: flavourIndex, size: size, defaultSize: defaultSize,
    sizesByWeight: sizesByWeight, sizeShort: sizeShort, sizeKind: sizeKind,
    packFront: packFront, packBack: packBack, el: el, esc: esc, say: say, flashAdded: flashAdded
  };
  document.addEventListener('DOMContentLoaded', fillCompany);
})();
