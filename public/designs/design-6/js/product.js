/* ==========================================================================
   product.js: product.html?flavour=<slug>. Falls back to Thai Sweet Heat.
   Sections: 1 state · 2 render · 3 events · 4 static sections · 5 buy bar
   ========================================================================== */
(function () {
  'use strict';
  var MB = window.MB, D = MB.data, Cart = MB.Cart, esc = MB.esc;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 1 · state ---------- */

  var asked = new URLSearchParams(location.search).get('flavour');
  var f = MB.flavour(asked) || MB.flavour('thai-sweet-heat');
  var sizesAsc = D.sizes.slice().sort(function (a, b) { return MB.grams(a.id) - MB.grams(b.id); });
  var state = { size: MB.defaultSize(), face: 'front', qty: 1 };
  var page = document.querySelector('.pdp');
  var stage = $('stage');

  MB.paint(document.body, f);
  document.title = f.name + ' makhana | Midnight';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = f.name + ': ' + f.taste + ' Front and back of the pack, ingredients, allergens, nutrition per 100 g, price and delivery.';

  $('sizes').innerHTML = sizesAsc.map(function (s) {
    return '<label class="size"><input type="radio" name="size" value="' + s.id + '">' +
      '<span class="size__box stitch"><span class="size__name">' + esc(s.name) + '</span>' +
      '<span class="size__price price-num">' + MB.rupees(s.price) + '</span></span></label>';
  }).join('');

  /* ---------- 2 · render ---------- */

  function render() {
    var s = MB.size(state.size);
    var front = MB.packImage(f, state.size, 'front');
    var back = MB.packImage(f, state.size, 'back');
    var imgF = $('img-front'), imgB = $('img-back');
    if (imgF.getAttribute('src') !== front.src) imgF.src = front.src;
    imgF.width = front.width; imgF.height = front.height; imgF.alt = front.alt;
    if (imgB.getAttribute('src') !== back.src) imgB.src = back.src;
    imgB.width = back.width; imgB.height = back.height; imgB.alt = back.alt;
    var isBack = state.face === 'back';
    imgF.setAttribute('aria-hidden', isBack ? 'true' : 'false');
    imgB.setAttribute('aria-hidden', isBack ? 'false' : 'true');
    stage.dataset.face = state.face;

    // The jar has no back photo. Say so, in plain words, whenever the back is the pouch's.
    var cap = $('stage-caption');
    if (back.note) { cap.textContent = back.note; cap.hidden = false; } else { cap.hidden = true; }

    $('stage-tag').textContent = isBack ? 'Back: what’s in it.' : 'Front: how it feels.';
    var flip = $('flip');
    flip.setAttribute('aria-pressed', isBack ? 'true' : 'false');
    flip.textContent = isBack ? 'Turn it back' : 'Turn it over';

    $('sizes').querySelectorAll('input').forEach(function (i) { i.checked = i.value === state.size; });
    $('price').textContent = MB.rupees(s.price);
    $('pergram').textContent = MB.rupees(s.per_gram) + ' per gram';
    $('qty-n').textContent = state.qty;
    $('qty-dec').disabled = state.qty <= 1;
    $('qty-inc').disabled = state.qty >= Cart.MAX_QTY;
    $('buybar-name').textContent = f.name;
    $('buybar-size').textContent = s.name + ', ' + MB.rupees(s.price);
  }

  /* ---------- 3 · events ---------- */

  $('sizes').addEventListener('change', function (e) {
    if (e.target.name === 'size') { state.size = e.target.value; render(); }
  });
  $('flip').addEventListener('click', function () { state.face = state.face === 'front' ? 'back' : 'front'; render(); });
  $('qty-dec').addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); render(); });
  $('qty-inc').addEventListener('click', function () { state.qty = Math.min(Cart.MAX_QTY, state.qty + 1); render(); });

  function add(btn) {
    var s = MB.size(state.size);
    Cart.add(f.slug, state.size, state.qty);
    MB.confirmAdd(btn, 'Added to basket');
    MB.announce(state.qty + ' × ' + f.name + ', ' + s.name + ', added. ' + Cart.count() + (Cart.count() === 1 ? ' pack' : ' packs') + ' in the basket.');
  }
  $('buy').addEventListener('submit', function (e) { e.preventDefault(); add($('add')); });
  $('buybar-add').addEventListener('click', function () { add($('buybar-add')); });

  // Full size label
  var dlg = $('label');
  $('zoom').addEventListener('click', function () {
    var back = MB.packImage(f, state.size, 'back');
    var img = $('label-img');
    img.src = back.src; img.width = back.width; img.height = back.height; img.alt = back.alt + ', full size';
    $('label-title').textContent = back.note ? back.note : 'Back of the pack, full size';
    dlg.showModal();
  });
  $('label-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- 4 · static sections ---------- */

  $('pdp-title').textContent = f.name;
  $('taste').textContent = f.taste;
  $('allergen').innerHTML = '<strong>' + esc(f.allergens) + '</strong> <span>' + esc(f.facility) + '</span>';

  var sceneImg = $('scene-img');
  sceneImg.src = f.images.window;
  sceneImg.alt = f.window_scene;
  $('scene-line').textContent = f.window_scene;
  $('scene-story').textContent = f.window_story;

  var NUT = [
    ['energy_kcal', 'Energy', 'kcal', 0], ['protein_g', 'Protein', 'g', 0], ['carbohydrate_g', 'Carbohydrate', 'g', 0],
    ['total_sugar_g', 'Total sugar', 'g', 1], ['added_sugar_g', 'Added sugar', 'g', 1],
    ['dietary_fibre_g', 'Dietary fibre', 'g', 0], ['total_fat_g', 'Total fat', 'g', 0], ['saturated_fat_g', 'Saturated fat', 'g', 1],
    ['trans_fat_g', 'Trans fat', 'g', 1], ['sodium_mg', 'Sodium', 'mg', 0], ['calcium_mg', 'Calcium', 'mg', 0], ['cholesterol_mg', 'Cholesterol', 'mg', 0]
  ];
  $('nut-list').innerHTML = NUT.map(function (n) {
    return '<div><dt' + (n[3] ? ' class="sub"' : '') + '>' + n[1] + '</dt><dd>' + f.nutrition_per_100g[n[0]] + ' ' + n[2] + '</dd></div>';
  }).join('');

  $('b-allergens').textContent = f.allergens;
  $('b-facility').textContent = f.facility;
  $('b-ingredients').textContent = f.ingredients;
  $('b-storage').textContent = D.storage;

  var C = D.company;
  var maker = C.maker.split(',');
  $('b-makers').innerHTML =
    '<div><h3>Marketed by</h3><p>' + esc(C.seller) + '</p><p>' + esc(C.address) + '</p><p class="licence">FSSAI licence no. ' + esc(C.fssai) + '</p></div>' +
    '<div><h3>Manufactured by</h3><p>' + esc(maker[0]) + '</p><p>' + esc(maker.slice(1).join(',').trim()) + '</p><p class="licence">FSSAI licence no. ' + esc(C.maker_fssai) + '</p></div>';
  $('b-origin').textContent = C.country_of_origin;

  var place = maker.slice(-2).join(',').trim().replace(/\s+\d{6}$/, '');
  var stops = [
    ['Made in ' + place.split(',')[0], place.split(',').slice(1).join(',').trim() + ', by ' + maker[0] + '.'],
    ['Ships from Delhi', 'Within 24 hours of your order.'],
    ['At your door', 'In about 3 to 5 days, all over India.']
  ];
  $('ship').textContent = D.delivery.text + ' Free delivery from ' + MB.rupees(D.delivery.free_from) + '.';
  $('route-stops').innerHTML = stops.map(function (s) { return '<li><strong class="elsie">' + esc(s[0]) + '</strong><span>' + esc(s[1]) + '</span></li>'; }).join('');
  $('route-facts').innerHTML =
    '<div><h3>Launch offer</h3><p>' + esc(D.offer.text.replace('cart', 'basket')) + '.</p></div>' +
    '<div><h3>Delivery</h3><p>Free from ' + MB.rupees(D.delivery.free_from) + '. Below that, ' + MB.rupees(D.delivery.fee_below) + '.</p></div>' +
    '<div><h3>Payment</h3><p>' + esc(D.payment) + '</p></div>' +
    '<div><h3>Returns</h3><p>' + esc(D.returns) + '</p></div>';

  $('more-row').innerHTML = D.flavours.filter(function (o) { return o.slug !== f.slug; }).map(function (o) {
    return '<li><a href="product.html?flavour=' + o.slug + '" style="--fl:' + o.colour + ';--fl-tint:' + o.light + '">' +
      '<img src="' + o.images.pouch_55g + '" width="702" height="1100" alt="" loading="lazy" decoding="async">' +
      '<span class="more__name">' + esc(o.name) + '</span>' +
      '<span class="more__from">From ' + MB.rupees(MB.size('12g').price) + '</span></a></li>';
  }).join('');

  /* ---------- 5 · buy bar: shown once the buy box has scrolled away ---------- */

  var bar = $('buybar');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var on = !entries[0].isIntersecting;
      bar.hidden = !on;
      document.body.classList.toggle('has-bar', on);
    }, { threshold: 0 }).observe($('buy'));
  }

  render();
})();
