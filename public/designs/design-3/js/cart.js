/* Cart: state in localStorage (key "design-3-cart"), the drawer, the totals.
   Depends on common.js. Exposes window.MidnightCart. */
(function () {
  'use strict';
  var MB = window.MB, M = MB.M;
  var KEY = 'design-3-cart';
  var MAX_QTY = 20;
  var OFFER_PCT = 10;                      /* "10% off at launch, taken off in the cart" */
  var FREE_FROM = M.delivery.free_from;    /* judged on the subtotal before the offer, so the offer never creates a fee */
  var FEE = M.delivery.fee_below;

  var lines = [];                          /* [{slug, size, qty}] */
  var canPersist = true;
  var lastFocus = null;
  var checkoutNoted = false;

  /* ---------- storage ---------- */
  function sanitize(arr) {
    var out = [];
    if (!Array.isArray(arr)) return out;
    arr.forEach(function (l) {
      if (!l || !MB.flavour(l.slug) || !MB.size(l.size)) return;
      var q = Math.max(1, Math.min(MAX_QTY, parseInt(l.qty, 10) || 0));
      if (!q) return;
      for (var i = 0; i < out.length; i++) if (out[i].slug === l.slug && out[i].size === l.size) { out[i].qty = Math.min(MAX_QTY, out[i].qty + q); return; }
      out.push({ slug: l.slug, size: l.size, qty: q });
    });
    return out;
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      lines = raw ? sanitize(JSON.parse(raw)) : [];
    } catch (e) { canPersist = false; lines = []; }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(lines)); canPersist = true; }
    catch (e) { canPersist = false; }
  }

  /* ---------- maths ---------- */
  function lineTotal(l) { return MB.size(l.size).price * l.qty; }
  function totals() {
    var count = 0, subtotal = 0;
    lines.forEach(function (l) { count += l.qty; subtotal += lineTotal(l); });
    var discount = Math.round(subtotal * OFFER_PCT) / 100;
    var delivery = count === 0 ? 0 : (subtotal >= FREE_FROM ? 0 : FEE);
    return {
      count: count, subtotal: subtotal, discount: discount, delivery: delivery,
      total: subtotal - discount + delivery,
      toFree: count && subtotal < FREE_FROM ? FREE_FROM - subtotal : 0
    };
  }
  function find(slug, size) {
    for (var i = 0; i < lines.length; i++) if (lines[i].slug === slug && lines[i].size === size) return lines[i];
    return null;
  }

  /* ---------- changes ---------- */
  function changed() {
    save();
    renderCount();
    if (dlg && dlg.open) renderDrawer();
    document.dispatchEvent(new CustomEvent('cart:change', { detail: totals() }));
  }
  function add(slug, size, qty) {
    if (!MB.flavour(slug) || !MB.size(size)) return null;
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var l = find(slug, size);
    if (l) l.qty = Math.min(MAX_QTY, l.qty + qty);
    else lines.push({ slug: slug, size: size, qty: Math.min(MAX_QTY, qty) });
    changed();
    bump();
    var f = MB.flavour(slug), t = totals();
    MB.say('Added ' + f.name + ', ' + MB.size(size).name + '. ' + t.count + (t.count === 1 ? ' pack' : ' packs') + ' in the cart.');
    return find(slug, size).qty;
  }
  function setQty(slug, size, qty) {
    var l = find(slug, size);
    if (!l) return;
    if (qty <= 0) lines.splice(lines.indexOf(l), 1);
    else l.qty = Math.min(MAX_QTY, qty);
    changed();
  }
  function bump() {
    var b = document.querySelector('[data-cart-open]');
    if (!b) return;
    b.classList.add('is-bump');
    setTimeout(function () { b.classList.remove('is-bump'); }, 320);
  }

  /* ---------- rendering ---------- */
  var dlg, body, foot;

  function renderCount() {
    var t = totals();
    document.querySelectorAll('[data-cart-count]').forEach(function (n) { n.textContent = t.count; });
    document.querySelectorAll('[data-cart-open]').forEach(function (b) {
      b.setAttribute('aria-label', 'Open cart, ' + t.count + (t.count === 1 ? ' pack' : ' packs'));
    });
  }

  function lineHtml(l) {
    var f = MB.flavour(l.slug), s = MB.size(l.size), img = MB.packFront(f, l.size);
    var key = l.slug + '|' + l.size;
    var nm = MB.esc(f.name) + ', ' + MB.esc(s.name);
    return '<li class="line" style="--flav:' + f.colour + ';--tint:' + f.light + '">' +
      '<a class="line__img" href="product.html?flavour=' + l.slug + '" tabindex="-1" aria-hidden="true"><img src="' + img.src + '" width="' + img.w + '" height="' + img.h + '" alt=""></a>' +
      '<div class="line__main">' +
        '<p class="line__name"><a href="product.html?flavour=' + l.slug + '">' + MB.esc(f.name) + '</a></p>' +
        '<p class="line__meta">' + MB.esc(s.name) + ', ' + MB.money(s.price) + ' each</p>' +
        '<div class="line__ctl">' +
          '<div class="qty" role="group" aria-label="Quantity of ' + nm + '">' +
            '<button type="button" class="qty__btn" data-act="dec" data-key="' + key + '" aria-label="One fewer ' + nm + '">\u2212</button>' +
            '<output class="qty__n" aria-live="polite">' + l.qty + '</output>' +
            '<button type="button" class="qty__btn" data-act="inc" data-key="' + key + '" aria-label="One more ' + nm + '"' + (l.qty >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
          '</div>' +
          '<button type="button" class="link-btn" data-act="rm" data-key="' + key + '" aria-label="Remove ' + nm + ' from the cart">Remove</button>' +
        '</div>' +
      '</div>' +
      '<p class="line__total">' + MB.money(lineTotal(l)) + '</p>' +
    '</li>';
  }

  function renderDrawer() {
    var t = totals();
    if (!lines.length) {
      body.innerHTML =
        '<div class="cart__empty">' +
          '<p class="cart__empty-title">Nothing here yet.</p>' +
          '<p>Six windows are lit. Pick one and it waits here for you.</p>' +
          '<a class="btn" href="' + (document.body.dataset.page === 'home' ? '#contents' : 'index.html#contents') + '" data-cart-close>See the contents</a>' +
        '</div>';
      foot.innerHTML = '';
      foot.hidden = true;
    } else {
      body.innerHTML =
        (canPersist ? '' : '<p class="cart__warn" role="alert">This browser is not saving the cart. It will be empty if you reload.</p>') +
        '<ul class="lines">' + lines.map(lineHtml).join('') + '</ul>';
      var free = t.toFree > 0
        ? '<p class="cart__free">Add ' + MB.money(t.toFree) + ' more for free delivery.</p>'
        : '<p class="cart__free">Delivery is free on this order.</p>';
      foot.hidden = false;
      foot.innerHTML =
        free +
        '<dl class="sums">' +
          '<div><dt>Subtotal</dt><dd>' + MB.money(t.subtotal) + '</dd></div>' +
          '<div class="sums__offer"><dt>Launch offer, ' + OFFER_PCT + '% off</dt><dd>\u2212' + MB.money(t.discount) + '</dd></div>' +
          '<div><dt>Delivery</dt><dd>' + (t.delivery ? MB.money(t.delivery) : 'Free') + '</dd></div>' +
          '<div class="sums__total"><dt>Total</dt><dd>' + MB.money(t.total) + '</dd></div>' +
        '</dl>' +
        '<p class="cart__fine">' + MB.esc(M.price_note) + '. ' + MB.esc(M.delivery.text) + '</p>' +
        '<button type="button" class="btn btn--block" data-act="checkout">Go to checkout</button>' +
        '<p class="cart__note" id="checkout-note" role="status"' + (checkoutNoted ? '' : ' hidden') + '>Checkout arrives with the Shopify store. Until then your cart stays saved on this device.</p>';
    }
    if (lastFocus) {
      var sel = '[data-act="' + lastFocus.act + '"][data-key="' + lastFocus.key + '"]';
      var n = dlg.querySelector(sel) || dlg.querySelector('[data-act="inc"]') || dlg.querySelector('.cart__close');
      if (n) n.focus();
      lastFocus = null;
    }
  }

  function open() {
    if (!dlg) return;
    checkoutNoted = false;
    renderDrawer();
    if (!dlg.open) dlg.showModal();
  }
  function close() { if (dlg && dlg.open) dlg.close(); }

  function onDrawerClick(e) {
    var t = e.target;
    if (t === dlg) { close(); return; }                      /* backdrop */
    var c = t.closest('[data-cart-close]');
    if (c) { close(); return; }
    var b = t.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'checkout') {
      checkoutNoted = true;
      var note = document.getElementById('checkout-note');
      if (note) { note.hidden = false; }
      MB.say('Checkout arrives with the Shopify store. Your cart stays saved on this device.');
      return;
    }
    var parts = (b.dataset.key || '').split('|');
    var l = find(parts[0], parts[1]);
    if (!l) return;
    lastFocus = { act: act === 'rm' ? 'inc' : act, key: b.dataset.key };
    if (act === 'inc') setQty(l.slug, l.size, l.qty + 1);
    if (act === 'dec') {
      if (l.qty <= 1) lastFocus = null;
      setQty(l.slug, l.size, l.qty - 1);
    }
    if (act === 'rm') { lastFocus = null; setQty(l.slug, l.size, 0); }
  }

  /* ---------- boot ---------- */
  function init() {
    dlg = document.getElementById('cart');
    if (!dlg) return;
    body = document.getElementById('cart-body');
    foot = document.getElementById('cart-foot');
    dlg.addEventListener('click', onDrawerClick);
    document.querySelectorAll('[data-cart-open]').forEach(function (b) { b.addEventListener('click', open); });
    renderCount();
    /* another tab changed the cart */
    window.addEventListener('storage', function (e) {
      if (e.key !== KEY) return;
      load(); renderCount();
      if (dlg.open) renderDrawer();
      document.dispatchEvent(new CustomEvent('cart:change', { detail: totals() }));
    });
  }

  load();
  window.MidnightCart = { add: add, setQty: setQty, totals: totals, open: open, close: close, lines: function () { return lines.slice(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
