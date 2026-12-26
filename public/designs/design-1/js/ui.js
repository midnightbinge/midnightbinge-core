/* Shared pieces: add buttons, size choice, the cart, the tiny house, the moon. */
(function () {
  'use strict';
  var Shop = window.Shop;

  if (!Shop) {
    // The facts didn't load. Say so, once, where the buying would be.
    document.querySelectorAll('[data-needs-data]').forEach(function (el) {
      el.innerHTML = '<p class="allergen" role="alert"><b>Our prices didn’t load.</b> Check your connection and refresh the page. ' +
        'If it keeps happening, write to <a href="mailto:wecare@midnightbinge.com">wecare@midnightbinge.com</a>.</p>';
    });
    return;
  }

  var cart = Shop.cart;
  var rupees = Shop.rupees;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function tint(el, f) {
    el.style.setProperty('--flavour', f.colour);
    el.style.setProperty('--light', f.light);
  }
  function setImage(img, photo) {
    img.width = photo.w;
    img.height = photo.h;
    img.alt = photo.alt;
    if (img.getAttribute('src') !== photo.src) img.src = photo.src;
  }

  /* Plain facts. The HTML holds a copy for a page without JavaScript;
     the data file has the last word. data-fact="company.fssai" and so on. */
  document.querySelectorAll('[data-fact]').forEach(function (el) {
    var v = el.dataset.fact.split('.').reduce(function (o, k) { return o && o[k]; }, Shop.data);
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-delivery-cost]').forEach(function (el) {
    var d = Shop.data.delivery;
    el.textContent = 'Delivery is free from ' + rupees(d.free_from) + '. Below that, it’s ' + rupees(d.fee_below) + '.';
  });

  /* Says things out loud for screen readers. */
  var live = document.createElement('p');
  live.className = 'vh';
  live.setAttribute('role', 'status');
  document.body.appendChild(live);
  function say(text) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 60); }

  /* ---------- Add, then minus and plus ---------- */
  function buyHTML(slug, sizeId, more) {
    var f = Shop.flavour(slug);
    var s = Shop.size(sizeId);
    var n = cart.qty(slug, sizeId);
    var what = f.name + ', ' + s.name;
    var attrs = ' data-slug="' + slug + '" data-size="' + sizeId + '"';
    if (!n) {
      return '<button type="button" class="btn btn--flavour" data-act="add"' + attrs + '>Add to cart<span class="vh">: ' + esc(what) + '</span></button>';
    }
    return '<div class="stepper" role="group" aria-label="' + esc(what) + ' in your cart">' +
      '<button type="button" data-act="less"' + attrs + ' aria-label="One less ' + esc(what) + '">−</button>' +
      '<output>' + n + '</output>' +
      '<button type="button" data-act="more"' + attrs + ' aria-label="One more ' + esc(what) + '">+</button></div>' +
      (more ? '<button type="button" class="link" data-act="open">Open cart</button>' : '');
  }
  function drawBuy(el) {
    var had = el.contains(document.activeElement) && document.activeElement.dataset.act;
    var slug = el.dataset.slug;
    var f = Shop.flavour(slug);
    if (!f) return;
    tint(el, f);
    el.innerHTML = buyHTML(slug, el.dataset.size, el.hasAttribute('data-more'));
    if (had) {
      // Keep the keyboard where the person left it.
      var next = el.querySelector('[data-act="' + had + '"]') || el.querySelector('[data-act="more"], [data-act="add"]');
      if (next) next.focus({ preventScroll: true });
    }
  }
  function drawAllBuys() { document.querySelectorAll('.buy[data-slug]').forEach(drawBuy); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var slug = b.dataset.slug;
    var sizeId = b.dataset.size;
    switch (b.dataset.act) {
      case 'add': case 'more': cart.add(slug, sizeId, 1); break;
      case 'less': cart.add(slug, sizeId, -1); break;
      case 'remove': cart.set(slug, sizeId, 0); break;
      case 'open': openCart(); break;
      case 'close': dialog.close(); break;
      case 'each': cart.addEach(sizeId); openCart(); break;
    }
  });

  /* ---------- Size choice ---------- */
  function sizeHTML(name, current, showPerGram) {
    return Shop.data.sizes.map(function (s) {
      var id = name + '-' + s.id;
      return '<div class="size"><input type="radio" id="' + id + '" name="' + name + '" value="' + s.id + '"' + (s.id === current ? ' checked' : '') + '>' +
        '<label for="' + id + '"><b>' + esc(s.name) + '</b><span>' + rupees(s.price) +
        (showPerGram ? '<br>' + rupees(s.per_gram) + ' per g' : '') + '</span></label></div>';
    }).join('');
  }

  /* ---------- The makhana moon ---------- */
  // Drawn from the seeds on the packs: a big puff, a smaller one that burst
  // out beside it, a fold between them, and husk marks gathered on one side.
  var SEED_BODY = 'M47 12C62 4 80 7 90 18c13 3 23 15 23 29 5 9 4 21-3 29-2 16-15 28-31 29-12 8-29 8-41 0C22 103 9 91 8 75 1 62 4 45 15 36c4-13 17-23 32-24Z';
  var SEED = '<path d="' + SEED_BODY + '" fill="#fffaf5"/>' +
    // Shaded down one side, the way a moon is, with a dimple where it burst.
    '<path d="M47 12C32 13 19 23 15 36 4 45 1 62 8 75c1 16 14 28 30 30 12 8 29 8 41 0C52 102 31 86 27 62 24 42 32 24 47 12Z" fill="#ffe4d9"/>' +
    '<path d="M70 40c10-5 21 0 23 9-9-3-17-1-22 4-4-3-5-9-1-13Z" fill="#ffe4d9"/>' +
    '<g fill="#5b3a22">' +
    '<path d="M50 29c4-4 9-5 13-3-2 4-8 7-13 3Z"/><path d="M39 45c1-5 4-8 8-9 1 5-3 10-8 9Z"/><path d="M57 45c2-2 5-2 6 0-1 3-5 3-6 0Z"/><path d="M73 22c3-1 5 0 6 2-2 2-5 1-6-2Z"/>' +
    '<path d="M79 72c5-3 11-2 14 2-4 4-11 3-14-2Z"/><path d="M70 82c3-1 6 1 6 4-4 1-6-1-6-4Z"/><path d="M96 62c3 1 5 4 4 7-4 0-6-4-4-7Z"/><path d="M60 68c2-3 5-3 7-1-1 3-5 4-7 1Z"/><path d="M84 88c2-2 5-2 6 0-2 3-5 2-6 0Z"/>' +
    '</g><g fill="#5b3a22" fill-opacity=".55"><path d="M22 52c2-2 4-2 5 0-1 2-4 2-5 0Z"/><path d="M17 72c3-1 5 0 5 3-3 1-5-1-5-3Z"/><path d="M34 88c2-2 5-1 6 1-2 2-5 1-6-1Z"/><path d="M47 60c2-1 3 0 3 2-2 1-3 0-3-2Z"/><path d="M55 93c2-1 4 0 5 2-2 1-5 0-5-2Z"/></g>';
  function moon(share) {
    if (share === undefined || share >= 1) return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + SEED + '</svg>';
    // A thin crescent even at zero, so it always reads as a moon.
    var p = 0.2 + share * 0.68;
    var rx = Math.abs(60 * (1 - 2 * p)).toFixed(1);
    var lit = 'M60 0H120V120H60A' + rx + ' 60 0 0 ' + (p < 0.5 ? 0 : 1) + ' 60 0Z';
    return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs><clipPath id="phase"><path d="' + lit + '"/></clipPath></defs>' +
      '<path d="' + SEED_BODY + '" fill="#aca8e0"/><g clip-path="url(#phase)">' + SEED + '</g></svg>';
  }
  document.querySelectorAll('[data-moon]').forEach(function (el) { el.innerHTML = moon(); });

  /* ---------- The tiny house ---------- */
  var ROOF = 'M0 24 50 4l22 9V3h12v15l16 6v5H0Z';
  function tinyHouse(lit) {
    return '<svg viewBox="0 0 100 112" width="100" height="112" aria-hidden="true" focusable="false"><path d="' + ROOF + '" fill="#060b28"/><path d="M8 28h84v84H8Z" fill="#060b28"/>' +
      Shop.HOUSE.map(function (slug, i) {
        var on = lit.indexOf(slug) > -1;
        return '<rect class="tiny-w' + (on ? ' on' : '') + '" style="--w:' + Shop.flavour(slug).light + '" x="' + (22 + (i % 2) * 32) + '" y="' + (36 + Math.floor(i / 2) * 24) + '" width="24" height="18"/>';
      }).join('') + '</svg>';
  }
  /* The same house in the cart, big enough to show who's home. */
  function cartHouse(lit) {
    return '<svg viewBox="0 0 140 158" width="140" height="158" aria-hidden="true" focusable="false">' +
      '<path d="M0 34 70 6l32 13V4h15v21l23 9v7H0Z" fill="#060b28"/><path d="M12 40h116v118H12Z" fill="#060b28"/>' +
      Shop.HOUSE.map(function (slug, i) {
        var x = 32 + (i % 2) * 42;
        var y = 50 + Math.floor(i / 2) * 36;
        var on = lit.indexOf(slug) > -1;
        return '<g><rect x="' + x + '" y="' + y + '" width="34" height="30" fill="#272d57"/>' +
          '<path d="M' + (x + 17) + ' ' + y + 'v8M' + x + ' ' + (y + 8) + 'h34" stroke="#060b28" stroke-width="1.6"/>' +
          (on ? '<image class="cart-light" href="' + Shop.flavour(slug).images.window + '" x="' + x + '" y="' + y + '" width="34" height="30" preserveAspectRatio="xMidYMax slice"/>' : '') + '</g>';
      }).join('') + '</svg>';
  }

  /* ---------- The cart ---------- */
  var dialog = document.createElement('dialog');
  dialog.className = 'cart';
  dialog.id = 'cart';
  dialog.setAttribute('aria-labelledby', 'cart-title');
  dialog.innerHTML =
    '<div class="cart__in">' +
      '<div class="cart__head"><h2 id="cart-title" tabindex="-1">Your cart</h2><button type="button" class="cart__close" data-act="close">Close</button></div>' +
      '<div class="cart__scene"><div class="cart__moon"></div><div class="cart__house"></div>' +
      '<p class="cart__say"><b></b><span></span></p></div>' +
      '<div class="cart__body"></div>' +
      '<div class="cart__sum"></div>' +
    '</div>';
  document.body.appendChild(dialog);
  var $ = function (sel) { return dialog.querySelector(sel); };

  function lights(n) {
    if (n === 0) return 'All the lights are off.';
    if (n === 1) return 'One light on.';
    if (n === 6) return 'Every light is on. Full house.';
    return ['', '', 'Two', 'Three', 'Four', 'Five'][n] + ' lights on.';
  }

  var shownLit = [];
  function drawCart() {
    var t = cart.totals();
    var lit = cart.lit();
    var lines = cart.lines();
    var old = shownLit;
    shownLit = lit;

    $('.cart__moon').innerHTML = moon(t.share);
    $('.cart__house').innerHTML = cartHouse(lit);
    // Only a light that has just come on gets to fade up.
    dialog.querySelectorAll('.cart-light').forEach(function (img, i) {
      if (old.indexOf(lit[i]) === -1) img.classList.add('just-on');
    });
    $('.cart__say b').textContent = lights(lit.length);
    $('.cart__say span').textContent = !lines.length ? 'Each flavour you add turns one on.'
      : t.toFree > 0 ? 'The moon is full at ' + rupees(Shop.data.delivery.free_from) + '. That’s ' + rupees(t.toFree) + ' away, and then delivery is free.'
        : 'The moon is full, so delivery is free.';

    var active = document.activeElement;
    var keep = $('.cart__body').contains(active) && active.dataset.act ? { act: active.dataset.act, slug: active.dataset.slug, size: active.dataset.size } : null;

    if (!lines.length) {
      $('.cart__body').innerHTML = '<div class="cart__empty"><p>Nothing in here yet. Pick a window and we’ll leave the light on for you.</p>' +
        '<a class="btn" href="index.html#house" data-act="close">Pick a flavour</a></div>';
      var last = Shop.flavour(Shop.lastWindow());
      if (last) {
        var ls = Shop.defaultSize();
        var lp = Shop.front(last, ls.id);
        $('.cart__body').insertAdjacentHTML('beforeend', '<div class="cart__last"><img src="' + lp.src + '" width="' + lp.w + '" height="' + lp.h + '" alt="">' +
          '<div><p>The last window you looked at</p><b>' + esc(last.name) + '</b><span>' + esc(ls.name) + ', ' + rupees(ls.price) + '</span>' +
          '<div class="buy" data-slug="' + last.slug + '" data-size="' + ls.id + '"></div></div></div>');
        drawBuy($('.cart__last .buy'));
      }
      $('.cart__sum').innerHTML = '';
    } else {
      $('.cart__body').innerHTML = '<ul>' + lines.map(function (l) {
        var f = Shop.flavour(l.slug);
        var s = Shop.size(l.size);
        var p = Shop.front(f, l.size);
        var a = ' data-slug="' + l.slug + '" data-size="' + l.size + '"';
        var what = esc(f.name + ', ' + s.name);
        return '<li class="line" style="--flavour:' + f.colour + ';--light:' + f.light + '">' +
          '<a class="line__pic" href="product.html?flavour=' + l.slug + '&amp;size=' + l.size + '" tabindex="-1" aria-hidden="true"><img src="' + p.src + '" width="' + p.w + '" height="' + p.h + '" alt=""></a>' +
          '<div class="line__what"><a href="product.html?flavour=' + l.slug + '&amp;size=' + l.size + '">' + esc(f.name) + '</a><span>' + esc(s.name) + ', ' + rupees(s.price) + '</span></div>' +
          '<p class="line__cost">' + rupees(s.price * l.qty) + '</p>' +
          '<div class="stepper" role="group" aria-label="Quantity of ' + what + '"><button type="button" data-act="less"' + a + ' aria-label="One less ' + what + '">−</button><output>' + l.qty + '</output><button type="button" data-act="more"' + a + ' aria-label="One more ' + what + '">+</button></div>' +
          '<button type="button" class="link line__remove" data-act="remove"' + a + '>Remove<span class="vh"> ' + what + '</span></button></li>';
      }).join('') + '</ul>';
      $('.cart__sum').innerHTML = '<dl>' +
        '<div><dt>Subtotal</dt><dd>' + rupees(t.subtotal) + '</dd></div>' +
        '<div><dt>Launch offer, 10% off</dt><dd>−' + rupees(t.off) + '</dd></div>' +
        '<div><dt>Delivery</dt><dd>' + (t.delivery ? rupees(t.delivery) : 'Free') + '</dd></div>' +
        '<div class="cart__total"><dt>Total <small>inclusive of all taxes</small></dt><dd>' + rupees(t.total) + '</dd></div></dl>' +
        '<button type="button" class="btn" disabled>Checkout comes with Shopify</button>' +
        '<p>' + (cart.isSaved() ? 'We aren’t taking orders here yet. Your cart stays saved on this device.' : 'We aren’t taking orders here yet. Your browser is blocking storage, so this cart will go when you close the page.') + '</p>';
    }

    if (keep && dialog.open) {
      var q = '[data-act="' + keep.act + '"][data-slug="' + keep.slug + '"][data-size="' + keep.size + '"]';
      (dialog.querySelector(q) || $('#cart-title')).focus({ preventScroll: true });
    }

    document.querySelectorAll('.top__cart').forEach(function (b) {
      var n = cart.count();
      b.innerHTML = tinyHouse(lit) + '<span>' + (n ? n : 'Cart') + '</span>';
      b.setAttribute('aria-label', n ? 'Cart, ' + n + (n === 1 ? ' pack' : ' packs') : 'Cart, empty');
    });
  }

  function openCart() {
    if (dialog.open) return;
    if (!cart.count()) drawCart(); // The last window may have changed.
    dialog.showModal();
    $('.cart__body').scrollTop = 0;
    $('#cart-title').focus({ preventScroll: true });
  }
  // A tap on the dark area beside the cart closes it.
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  cart.onChange(function (d) {
    drawAllBuys();
    drawCart();
    if (d.all) say('One of each flavour added, ' + Shop.size(d.size).name + '. ' + cart.count() + ' packs in your cart.');
    else if (d.slug) {
      var name = Shop.flavour(d.slug).name + ', ' + Shop.size(d.size).name;
      say(d.qty === 0 ? name + ' removed. ' + cart.count() + ' in your cart.' : name + ', ' + d.qty + ' in your cart. Subtotal ' + rupees(cart.totals().subtotal) + '.');
    }
  });

  /* ---------- Footer: one light still on ---------- */
  function drawFooterLight() {
    var img = document.querySelector('[data-last-light]');
    if (!img) return;
    var f = Shop.flavour(Shop.lastWindow() || 'thai-sweet-heat');
    img.setAttribute('href', f.images.window);
  }

  drawCart();
  drawFooterLight();

  window.ShopUI = {
    esc: esc, tint: tint, setImage: setImage, sizeHTML: sizeHTML,
    drawBuy: drawBuy, drawAllBuys: drawAllBuys, moon: moon, say: say,
    drawFooterLight: drawFooterLight
  };
}());
