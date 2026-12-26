/* The shop's facts and the cart. No page markup in here. */
(function () {
  'use strict';

  var data = window.MIDNIGHT;
  var CART_KEY = 'design-1-cart';
  var WINDOW_KEY = 'design-1-window';
  var MOST = 99;

  // Left to right, top floor to ground floor, exactly as the packs print them.
  var HOUSE = [
    'himalayan-salt-pepper', 'jalapeno-mint',
    'thai-sweet-heat', 'cheddar-cheezy-comfort',
    'tandoori-barbeque', 'peri-peri-rush'
  ];

  // Real pixel sizes, so images keep their space while loading.
  var PHOTOS = {
    '55g': { front: 'pouch_55g', back: 'pouch_55g_back', w: 702, h: 1100, bw: 1084, bh: 1700 },
    '12g': { front: 'pouch_12g', back: 'pouch_12g_back', w: 788, h: 1100, bw: 1217, bh: 1700 },
    '77g': { front: 'jar_77g', back: null, w: 381, h: 1100 }
  };

  if (!data || !data.flavours) {
    document.documentElement.classList.add('no-data');
    window.Shop = null;
    return;
  }

  function flavour(slug) {
    return data.flavours.find(function (f) { return f.slug === slug; }) || null;
  }
  function size(id) {
    return data.sizes.find(function (s) { return s.id === id; }) || null;
  }
  function defaultSize() {
    return data.sizes.find(function (s) { return s.default; }) || data.sizes[0];
  }

  function rupees(n) {
    return '₹' + n.toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function front(f, sizeId) {
    var p = PHOTOS[sizeId];
    return { src: f.images[p.front], w: p.w, h: p.h, alt: f.name + ' makhana, ' + size(sizeId).name + ', front' };
  }
  function back(f, sizeId) {
    var p = PHOTOS[sizeId];
    var real = Boolean(p.back);
    var q = real ? p : PHOTOS['55g'];
    return {
      src: f.images[q.back], w: q.bw, h: q.bh, real: real,
      alt: 'Back of the ' + f.name + ' ' + size(real ? sizeId : '55g').name + ', with ingredients and nutrition'
    };
  }

  /* Storage can be blocked or hold something old, so read it with care. */
  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function load() {
    var raw;
    try { raw = JSON.parse(read(CART_KEY)); } catch (e) { raw = null; }
    if (!Array.isArray(raw)) return [];
    var seen = {};
    return raw.filter(function (l) {
      var id = l && l.slug + '|' + l.size;
      var ok = l && flavour(l.slug) && size(l.size) && Number.isInteger(l.qty) && l.qty > 0 && !seen[id];
      if (ok) seen[id] = true;
      return ok;
    }).map(function (l) {
      return { slug: l.slug, size: l.size, qty: Math.min(l.qty, MOST) };
    });
  }

  var lines = load();
  var listeners = [];
  var saved = true;

  function changed(detail) {
    saved = write(CART_KEY, JSON.stringify(lines));
    listeners.forEach(function (fn) { fn(detail || {}); });
  }
  function find(slug, sizeId) {
    return lines.find(function (l) { return l.slug === slug && l.size === sizeId; });
  }

  var cart = {
    lines: function () { return lines.slice(); },
    qty: function (slug, sizeId) { var l = find(slug, sizeId); return l ? l.qty : 0; },
    count: function () { return lines.reduce(function (n, l) { return n + l.qty; }, 0); },
    isSaved: function () { return saved; },
    lit: function () {
      return HOUSE.filter(function (slug) {
        return lines.some(function (l) { return l.slug === slug; });
      });
    },
    set: function (slug, sizeId, qty) {
      var l = find(slug, sizeId);
      var before = l ? l.qty : 0;
      qty = Math.max(0, Math.min(MOST, qty));
      if (qty === before) return;
      if (qty === 0) lines = lines.filter(function (x) { return x !== l; });
      else if (l) l.qty = qty;
      else lines.push({ slug: slug, size: sizeId, qty: qty });
      changed({ slug: slug, size: sizeId, qty: qty, before: before });
    },
    add: function (slug, sizeId, n) { cart.set(slug, sizeId, cart.qty(slug, sizeId) + (n || 1)); },
    addEach: function (sizeId) {
      HOUSE.forEach(function (slug) {
        var l = find(slug, sizeId);
        if (l) l.qty = Math.min(MOST, l.qty + 1);
        else lines.push({ slug: slug, size: sizeId, qty: 1 });
      });
      changed({ all: true, size: sizeId });
    },
    onChange: function (fn) { listeners.push(fn); },

    /* Whole paise, so 10% off ₹199 can't drift.
       Free delivery looks at the subtotal before the offer, so the
       offer never costs anyone their free delivery. */
    totals: function () {
      var subtotal = lines.reduce(function (n, l) { return n + size(l.size).price * l.qty; }, 0) * 100;
      var off = Math.round(subtotal / 10);
      var freeFrom = data.delivery.free_from * 100;
      var delivery = subtotal === 0 || subtotal >= freeFrom ? 0 : data.delivery.fee_below * 100;
      return {
        subtotal: subtotal / 100,
        off: off / 100,
        delivery: delivery / 100,
        total: (subtotal - off + delivery) / 100,
        toFree: Math.max(0, freeFrom - subtotal) / 100,
        share: Math.min(1, subtotal / freeFrom)
      };
    }
  };

  // Another tab changed the cart.
  window.addEventListener('storage', function (e) {
    if (e.key !== CART_KEY) return;
    lines = load();
    listeners.forEach(function (fn) { fn({}); });
  });

  window.Shop = {
    data: data,
    HOUSE: HOUSE,
    flavour: flavour,
    size: size,
    defaultSize: defaultSize,
    rupees: rupees,
    front: front,
    back: back,
    cart: cart,
    lastWindow: function (slug) {
      if (slug) { write(WINDOW_KEY, slug); return slug; }
      var s = read(WINDOW_KEY);
      return flavour(s) ? s : null;
    }
  };
}());
