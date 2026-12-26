/* Product page: product.html?flavour=<slug>. Defaults to Thai Sweet Heat.
   Rendered from data.js; the size choice swaps price, per gram and both plates. */
(function () {
  'use strict';
  var MB = window.MB, M = MB.M;
  var DEFAULT_SLUG = 'thai-sweet-heat';
  var f, idx, sizeId, qty = 1, C;

  var NUTRI = [
    ['Energy', 'energy_kcal', 'kcal'], ['Protein', 'protein_g', 'g'], ['Carbohydrate', 'carbohydrate_g', 'g'],
    ['Total sugar', 'total_sugar_g', 'g', 1], ['Added sugar', 'added_sugar_g', 'g', 1], ['Dietary fibre', 'dietary_fibre_g', 'g'],
    ['Total fat', 'total_fat_g', 'g'], ['Saturated fat', 'saturated_fat_g', 'g', 1], ['Trans fat', 'trans_fat_g', 'g', 1],
    ['Sodium', 'sodium_mg', 'mg'], ['Calcium', 'calcium_mg', 'mg'], ['Cholesterol', 'cholesterol_mg', 'mg']
  ];

  function params() {
    var p = new URLSearchParams(location.search);
    var slug = p.get('flavour');
    f = MB.flavour(slug) || MB.flavour(DEFAULT_SLUG);
    idx = MB.flavourIndex(f.slug);
    var s = p.get('size');
    sizeId = MB.size(s) ? s : MB.defaultSize().id;
  }
  function perGram(s) { return '\u20B9' + s.per_gram.toFixed(2) + ' per gram'; }

  function sizeRows() {
    return MB.sizesByWeight().map(function (s) {
      return '<label class="opt"><input class="sr-only" type="radio" name="pdp-size" value="' + s.id + '"' + (s.id === sizeId ? ' checked' : '') + '>' +
        '<span class="opt__face"><span class="opt__top">' + MB.sizeShort(s) + ' ' + MB.sizeKind(s) + '</span><span class="opt__bot">' + MB.money(s.price) + '</span><span class="opt__gram">' + perGram(s) + '</span></span></label>';
    }).join('');
  }

  function plateHtml(kind) {
    var img = kind === 'front' ? MB.packFront(f, sizeId) : MB.packBack(f, sizeId);
    var s = MB.size(sizeId);
    var cap = kind === 'front' ? 'Front' : 'Back';
    var note = kind === 'back' && img.borrowed ? 'Pouch back' : MB.sizeShort(s) + ' ' + MB.sizeKind(s);
    return '<figure class="plate-card" data-kind="' + kind + '">' +
      '<button type="button" class="plate-card__btn" data-zoom="' + kind + '" aria-label="Open the ' + cap.toLowerCase() + ' of the pack larger">' +
        '<span class="plate-card__frame"><img src="' + img.src + '" width="' + img.w + '" height="' + img.h + '" alt="' + MB.esc(f.name) + ', ' + cap.toLowerCase() + ' of the ' + MB.esc(s.name) + '"' + (kind === 'front' ? ' fetchpriority="high"' : ' loading="lazy"') + '></span>' +
      '</button>' +
      '<figcaption><span>' + cap + '</span><span>' + note + '</span></figcaption>' +
    '</figure>';
  }

  function nutriTable() {
    var n = f.nutrition_per_100g;
    return '<table class="nutri"><caption>Nutrition per 100 g</caption><tbody>' + NUTRI.map(function (r) {
      var v = n[r[1]];
      return '<tr' + (r[3] ? ' class="sub"' : '') + '><th scope="row">' + r[0] + '</th><td>' + v + ' ' + r[2] + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  function render() {
    var s = MB.size(sizeId), c = M.company, total = M.flavours.length;
    document.title = f.name + ', the notes | Midnight roasted makhana';
    var root = document.getElementById('pdp');
    root.style.setProperty('--flav', f.colour);
    root.style.setProperty('--tint', f.light);
    root.innerHTML =
      '<div class="wrap">' +
        '<p class="runhead"><span>Back matter. Notes on window ' + (idx + 1) + ' of ' + total + '</span><a href="index.html#window-' + (idx + 1) + '">Read the story of this window</a></p>' +
        '<div class="pdp__grid">' +
          '<div class="plates">' +
            '<div class="plates__strip" id="plates" role="region" aria-label="Front and back of the pack" tabindex="0">' + plateHtml('front') + plateHtml('back') + '</div>' +
            '<p class="plates__note" id="plates-note">' + (sizeId === '77g' ? 'There is no photo of the back of the jar, so the back shown is the pouch. Tap a plate to read it larger.' : 'Tap a plate to read it larger.') + '</p>' +
          '</div>' +
          '<div class="pdp__buy">' +
            '<h1>' + MB.esc(f.name) + '</h1>' +
            '<p class="pdp__scene hand">' + MB.esc(f.window_scene) + '</p>' +
            '<p class="pdp__taste">' + MB.esc(f.taste) + '</p>' +
            '<p class="pdp__story">' + MB.esc(f.window_story) + '</p>' +
            '<fieldset class="sizepick pdp__sizes"><legend>Size</legend><div class="sizepick__opts">' + sizeRows() + '</div></fieldset>' +
            '<p class="pdp__priceline"><strong class="pdp__price" id="pdp-price"></strong><span>' + MB.esc(M.price_note) + '</span></p>' +
            '<p class="pdp__what" id="pdp-pergram"></p>' +
            '<div class="pdp__row">' +
              '<div class="qty" role="group" aria-label="Quantity">' +
                '<button type="button" class="qty__btn" data-q="-1" aria-label="One fewer">\u2212</button>' +
                '<output class="qty__n" id="pdp-qty" aria-live="polite">1</output>' +
                '<button type="button" class="qty__btn" data-q="1" aria-label="One more">+</button>' +
              '</div>' +
              '<button type="button" class="btn btn--flav" id="pdp-add">Add to cart</button>' +
            '</div>' +
            '<aside class="allergen" aria-labelledby="allergen-label">' +
              '<p class="allergen__label" id="allergen-label">Allergens</p>' +
              '<p class="allergen__main">' + MB.esc(f.allergens) + '</p>' +
              '<p class="allergen__fine">' + MB.esc(f.facility) + '</p>' +
            '</aside>' +
            '<div class="pdp__ship"><p><strong>Delivery.</strong> ' + MB.esc(M.delivery.text) + '</p><p><strong>Launch offer.</strong> ' + MB.esc(M.offer.text) + '.</p></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<section class="wrap backmatter" aria-labelledby="notes-title">' +
        '<h2 id="notes-title">The notes</h2>' +
        '<p class="backmatter__lede">Everything printed on the back of the pack, set out so you can read it without squinting.</p>' +
        note('A', 'Ingredients', '<p>' + MB.esc(f.ingredients) + '</p>') +
        note('B', 'Allergens', '<p><strong>' + MB.esc(f.allergens) + '</strong></p><p>' + MB.esc(f.facility) + '</p>', 'allergen') +
        note('C', 'Nutrition per 100 g', nutriTable()) +
        note('D', 'Storage', '<p>' + MB.esc(M.storage) + '</p>') +
        note('E', 'Delivery', '<p>' + MB.esc(M.delivery.text) + '</p><p>Free from ' + MB.money(M.delivery.free_from) + '. Below that the fee is ' + MB.money(M.delivery.fee_below) + '.</p>') +
        note('F', 'Returns and payment', '<p>' + MB.esc(M.returns) + '</p><p>' + MB.esc(M.payment) + '</p>') +
        note('G', 'Made by and sold by',
          '<dl class="facts">' +
            '<div><dt>Made by</dt><dd>' + MB.esc(c.maker) + '<br>FSSAI ' + MB.esc(c.maker_fssai) + '</dd></div>' +
            '<div><dt>Sold by</dt><dd>' + MB.esc(c.seller) + '<br>' + MB.esc(c.address) + '<br>FSSAI ' + MB.esc(c.fssai) + '</dd></div>' +
            '<div><dt>Write or call</dt><dd><a href="mailto:' + c.email + '">' + MB.esc(c.email) + '</a><br><a href="tel:' + c.phone.replace(/\s+/g, '') + '">' + MB.esc(c.phone) + '</a></dd></div>' +
          '</dl>') +
        note('H', 'Country of origin', '<p>' + MB.esc(c.country_of_origin) + '</p>') +
      '</section>';

    wireProduct();
    updateBuy();
    renderOthers();
  }
  function note(letter, title, body, cls) {
    return '<div class="note' + (cls ? ' note--' + cls : '') + '" id="note-' + letter.toLowerCase() + '"><h3 class="note__h"><span class="note__letter" aria-hidden="true">' + letter + '</span>' + title + '</h3><div class="note__b">' + body + '</div></div>';
  }

  function updateBuy() {
    var s = MB.size(sizeId);
    document.getElementById('pdp-price').textContent = MB.money(s.price * qty);
    document.getElementById('pdp-pergram').textContent = s.name + ', ' + perGram(s) + '.';
    document.getElementById('pdp-qty').textContent = qty;
    var btn = document.getElementById('pdp-add');
    if (!btn.classList.contains('is-added')) { btn.textContent = 'Add to cart'; delete btn.dataset.label; }
  }
  function swapPlates() {
    var s = MB.size(sizeId);
    ['front', 'back'].forEach(function (k) {
      var fig = document.querySelector('.plate-card[data-kind="' + k + '"]');
      var img = k === 'front' ? MB.packFront(f, sizeId) : MB.packBack(f, sizeId);
      var im = fig.querySelector('img');
      im.src = img.src; im.width = img.w; im.height = img.h;
      im.alt = f.name + ', ' + k + ' of the ' + s.name;
      fig.querySelector('.plate-card__frame').style.aspectRatio = '';
      fig.querySelector('figcaption span:last-child').textContent = (k === 'back' && img.borrowed) ? 'Pouch back' : MB.sizeShort(s) + ' ' + MB.sizeKind(s);
    });
    document.getElementById('plates-note').textContent = sizeId === '77g'
      ? 'There is no photo of the back of the jar, so the back shown is the pouch. Tap a plate to read it larger.'
      : 'Tap a plate to read it larger.';
  }

  function wireProduct() {
    var root = document.getElementById('pdp');
    root.addEventListener('change', function (e) {
      if (e.target.name === 'pdp-size') {
        sizeId = e.target.value;
        swapPlates(); updateBuy();
        history.replaceState(null, '', '?flavour=' + f.slug + '&size=' + sizeId);
      }
    });
    root.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]');
      if (q) { qty = Math.max(1, Math.min(20, qty + parseInt(q.dataset.q, 10))); updateBuy(); return; }
      var z = e.target.closest('[data-zoom]');
      if (z) { openZoom(z.dataset.zoom); return; }
      var add = e.target.closest('#pdp-add');
      if (add) {
        var n = C.add(f.slug, sizeId, qty);
        MB.flashAdded(add, 'Added, ' + n + ' in cart');
        qty = 1; document.getElementById('pdp-qty').textContent = 1;
        document.getElementById('pdp-price').textContent = MB.money(MB.size(sizeId).price);
      }
    });
  }

  /* ---------- plate viewer ---------- */
  function openZoom(kind) {
    var d = document.getElementById('zoom'), s = MB.size(sizeId);
    var img = kind === 'front' ? MB.packFront(f, sizeId) : MB.packBack(f, sizeId);
    var im = document.getElementById('zoom-img');
    im.src = img.src; im.width = img.w; im.height = img.h;
    im.alt = f.name + ', ' + kind + ' of the ' + s.name + ', large';
    document.getElementById('zoom-title').textContent = f.name + ', ' + kind + (img.borrowed ? ' (pouch back)' : '');
    d.showModal();
  }
  function wireZoom() {
    var d = document.getElementById('zoom');
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-zoom-close]')) d.close(); });
  }

  function renderOthers() {
    document.getElementById('other-list').innerHTML = M.flavours.map(function (o, i) {
      var cur = o.slug === f.slug;
      return '<li><a class="other" style="--flav:' + o.colour + ';--tint:' + o.light + '" href="product.html?flavour=' + o.slug + '"' + (cur ? ' aria-current="page"' : '') + '>' +
        '<span class="other__img"><img src="' + o.images.window + '" width="474" height="487" alt="" loading="lazy"></span>' +
        '<span class="other__name">' + MB.esc(o.name) + '</span>' +
        '<span class="other__meta">' + (cur ? 'You are reading this one' : 'Window ' + (i + 1) + ', from ' + MB.money(Math.min.apply(null, M.sizes.map(function (s) { return s.price; }))))  + '</span></a></li>';
    }).join('');
  }

  function init() {
    C = window.MidnightCart;
    params(); render(); wireZoom();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
