/* ==========================================================================
   store.js: facts and the basket. No DOM work here.
   Reads window.MIDNIGHT (../kit/data.js). The basket lives in localStorage
   under "design-6-cart" as [{ slug, size, qty }].
   ========================================================================== */
(function () {
  'use strict';

  var D = window.MIDNIGHT;
  var KEY = 'design-6-cart';
  var MAX_QTY = 20;

  /* ---------- facts ---------- */

  // Pixel sizes of the kit images, read from the files. Used for width and height attributes.
  var IMG = {
    '55g': { front: [702, 1100], back: [1084, 1700] },
    '12g': { front: [788, 1100], back: [1217, 1700] },
    '77g': { front: [381, 1100], back: [1084, 1700] }   // the jar has no back photo, see packImage
  };

  function flavour(slug) {
    for (var i = 0; i < D.flavours.length; i++) if (D.flavours[i].slug === slug) return D.flavours[i];
    return null;
  }
  function size(id) {
    for (var i = 0; i < D.sizes.length; i++) if (D.sizes[i].id === id) return D.sizes[i];
    return null;
  }
  function defaultSize() {
    for (var i = 0; i < D.sizes.length; i++) if (D.sizes[i].default) return D.sizes[i].id;
    return D.sizes[0].id;
  }
  function grams(id) { return parseInt(id, 10) || 0; }

  // Rupees: whole numbers stay whole, anything else gets two places. Poppins carries the sign.
  function rupees(n) {
    var rounded = Math.round(n * 100) / 100;
    var whole = Math.abs(rounded - Math.round(rounded)) < 0.005;
    return '\u20B9' + (whole ? String(Math.round(rounded)) : rounded.toFixed(2));
  }

  /* The photo for a flavour, size and face.
     The jar has no back photo, so its back is the 55 g pouch back and says so. */
  function packImage(f, sizeId, face) {
    var im = f.images;
    var src, dim, note = '';
    if (face === 'back') {
      if (sizeId === '12g') { src = im.pouch_12g_back; dim = IMG['12g'].back; }
      else { src = im.pouch_55g_back; dim = IMG['55g'].back; }
      if (sizeId === '77g') note = 'Back of the 55 g pouch. The jar has no back photo yet.';
    } else {
      if (sizeId === '12g') { src = im.pouch_12g; dim = IMG['12g'].front; }
      else if (sizeId === '77g') { src = im.jar_77g; dim = IMG['77g'].front; }
      else { src = im.pouch_55g; dim = IMG['55g'].front; }
    }
    var what = sizeId === '77g' ? 'jar' : 'pouch';
    return {
      src: src, width: dim[0], height: dim[1], note: note,
      alt: f.name + ' ' + sizeId.replace('g', ' g') + ' ' + what + ', ' + (face === 'back' ? 'back' : 'front')
    };
  }

  /* ---------- basket ---------- */

  function valid(l) {
    return l && typeof l.slug === 'string' && typeof l.size === 'string' && flavour(l.slug) && size(l.size) && isFinite(l.qty);
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(valid).map(function (l) {
        return { slug: l.slug, size: l.size, qty: Math.max(1, Math.min(MAX_QTY, Math.round(l.qty))) };
      });
    } catch (e) { return []; }
  }

  var lines = load();

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) { /* private mode: basket lasts for this page only */ }
    document.dispatchEvent(new CustomEvent('cart:change'));
  }
  function find(slug, sizeId) {
    for (var i = 0; i < lines.length; i++) if (lines[i].slug === slug && lines[i].size === sizeId) return lines[i];
    return null;
  }
  function clamp(q) { return Math.max(1, Math.min(MAX_QTY, Math.round(q))); }

  var Cart = {
    MAX_QTY: MAX_QTY,
    key: function (l) { return l.slug + '|' + l.size; },

    add: function (slug, sizeId, qty) {
      if (!flavour(slug) || !size(sizeId)) return false;
      var hit = find(slug, sizeId);
      if (hit) hit.qty = clamp(hit.qty + (qty || 1));
      else lines.push({ slug: slug, size: sizeId, qty: clamp(qty || 1) });
      save();
      return true;
    },
    addMany: function (list) {
      list.forEach(function (it) {
        if (!flavour(it.slug) || !size(it.size)) return;
        var hit = find(it.slug, it.size);
        if (hit) hit.qty = clamp(hit.qty + (it.qty || 1));
        else lines.push({ slug: it.slug, size: it.size, qty: clamp(it.qty || 1) });
      });
      save();
    },
    setQty: function (key, qty) {
      for (var i = 0; i < lines.length; i++) {
        if (Cart.key(lines[i]) === key) {
          if (qty < 1) lines.splice(i, 1); else lines[i].qty = clamp(qty);
          save();
          return;
        }
      }
    },
    // Change a line's size. If the same flavour already sits in the new size, the two lines merge.
    setSize: function (key, newSize) {
      if (!size(newSize)) return;
      for (var i = 0; i < lines.length; i++) {
        if (Cart.key(lines[i]) === key) {
          var l = lines[i];
          if (l.size === newSize) return;
          var other = find(l.slug, newSize);
          if (other) { other.qty = clamp(other.qty + l.qty); lines.splice(i, 1); }
          else l.size = newSize;
          save();
          return;
        }
      }
    },
    remove: function (key) { Cart.setQty(key, 0); },
    clear: function () { lines = []; save(); },

    /* Lines with everything a view needs. */
    items: function () {
      return lines.map(function (l) {
        var f = flavour(l.slug), s = size(l.size);
        return { key: Cart.key(l), slug: l.slug, size: l.size, qty: l.qty, flavour: f, sizeInfo: s, unit: s.price, total: s.price * l.qty };
      });
    },
    count: function () { return lines.reduce(function (t, l) { return t + l.qty; }, 0); },

    /* Subtotal, launch offer, delivery, total, and how far from free delivery.
       Free delivery is judged on the subtotal before the offer. */
    totals: function () {
      var subtotal = 0, g = 0, packs = 0;
      lines.forEach(function (l) {
        var s = size(l.size);
        subtotal += s.price * l.qty; g += grams(l.size) * l.qty; packs += l.qty;
      });
      var offer = Math.round(subtotal * 10) / 100;                  // 10% of the subtotal, to the paisa
      var free = subtotal >= D.delivery.free_from;
      var delivery = lines.length === 0 ? 0 : (free ? 0 : D.delivery.fee_below);
      return {
        subtotal: subtotal, offer: offer, delivery: delivery, free: free,
        total: Math.round((subtotal - offer + delivery) * 100) / 100,
        grams: g, packs: packs,
        toFree: Math.max(0, D.delivery.free_from - subtotal),
        progress: Math.min(1, subtotal / D.delivery.free_from)
      };
    }
  };

  // Another tab changed the basket: pick it up.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { lines = load(); document.dispatchEvent(new CustomEvent('cart:change')); }
  });

  window.MB = { data: D, flavour: flavour, size: size, defaultSize: defaultSize, grams: grams, rupees: rupees, packImage: packImage, Cart: Cart, KEY: KEY };
})();
