/* ==========================================================================
   home.js: the stage, the rail, the buy column, and the sections below.
   Sections: 1 state · 2 stage · 3 rail and sizes · 4 buy · 5 try one of each
             6 compare table · 7 route and facts · 8 story · 9 buy bar
   ========================================================================== */
(function () {
  'use strict';
  var MB = window.MB, D = MB.data, Cart = MB.Cart, esc = MB.esc;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 1 · state ---------- */

  var sizesAsc = D.sizes.slice().sort(function (a, b) { return MB.grams(a.id) - MB.grams(b.id); });
  var state = { slug: 'thai-sweet-heat', size: MB.defaultSize(), face: 'front' };   // Thai Sweet Heat, 55 g

  var hero = document.querySelector('.hero');
  var stage = $('stage');

  /* ---------- 3 · rail and sizes (built once) ---------- */

  var rail = $('rail');
  rail.innerHTML = D.flavours.map(function (f) {
    return '<button type="button" class="chip" data-slug="' + f.slug + '" aria-pressed="false" style="--fl:' + f.colour + ';--fl-tint:' + f.light + '">' +
      '<img src="' + f.images.pouch_55g + '" width="702" height="1100" alt="">' +
      '<span class="chip__name">' + esc(f.name) + '</span>' +
    '</button>';
  }).join('');

  var sizesEl = $('sizes');
  sizesEl.innerHTML = sizesAsc.map(function (s) {
    return '<label class="size">' +
      '<input type="radio" name="size" value="' + s.id + '">' +
      '<span class="size__box stitch"><span class="size__name">' + esc(s.name) + '</span>' +
      '<span class="size__price price-num">' + MB.rupees(s.price) + '</span></span>' +
    '</label>';
  }).join('');

  /* ---------- 2 · stage and 4 · buy: one render for everything that depends on the choice ---------- */

  function render() {
    var f = MB.flavour(state.slug), s = MB.size(state.size);
    MB.paint(hero, f);
    MB.paint(document.getElementById('buybar'), f);

    // photos: both faces, always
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

    var cap = $('stage-caption');
    if (isBack && back.note) { cap.textContent = back.note; cap.hidden = false; } else { cap.hidden = true; }

    $('stage-tag').textContent = isBack ? 'Back: what’s in it.' : 'Front: how it feels.';
    var flip = $('flip');
    flip.setAttribute('aria-pressed', isBack ? 'true' : 'false');
    flip.textContent = isBack ? 'Turn it back' : 'Turn it over';

    // text
    $('stage-name').textContent = f.name;
    // The front says how it feels, the back says what is in it.
    $('stage-taste').textContent = isBack ? f.allergens : f.taste;
    $('stage-story').textContent = isBack ? 'Ingredients: ' + f.ingredients : f.window_story;
    $('stage-more').textContent = isBack ? 'See the nutrition too' : 'Read the whole back';
    $('stage-more').href = 'product.html?flavour=' + f.slug;
    $('stage-more').setAttribute('aria-label', (isBack ? 'See the nutrition too, ' : 'Read the whole back of ') + f.name);

    // rail
    rail.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.slug === state.slug ? 'true' : 'false'); });

    // sizes and price
    sizesEl.querySelectorAll('input').forEach(function (i) { i.checked = i.value === state.size; });
    $('price').textContent = MB.rupees(s.price);
    $('pergram').textContent = MB.rupees(s.per_gram) + ' per gram';
    $('allergen').innerHTML = '<strong>' + esc(f.allergens) + '</strong> <span>' + esc(f.facility) + '</span>';

    // phone buy bar
    $('buybar-name').textContent = f.name;
    $('buybar-size').textContent = s.name + ', ' + MB.rupees(s.price);
  }

  /* ---------- events ---------- */

  rail.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    state.slug = b.dataset.slug;
    render();
  });
  sizesEl.addEventListener('change', function (e) {
    if (e.target.name === 'size') { state.size = e.target.value; render(); }
  });
  $('flip').addEventListener('click', function () {
    state.face = state.face === 'front' ? 'back' : 'front';
    render();
  });

  function addCurrent(btn) {
    var f = MB.flavour(state.slug), s = MB.size(state.size);
    Cart.add(state.slug, state.size, 1);
    MB.confirmAdd(btn, 'Added to basket');
    MB.announce(f.name + ', ' + s.name + ', added. ' + Cart.count() + (Cart.count() === 1 ? ' pack' : ' packs') + ' in the basket.');
  }
  $('buy').addEventListener('submit', function (e) { e.preventDefault(); addCurrent($('add')); });
  $('buybar-add').addEventListener('click', function () { addCurrent($('buybar-add')); });

  /* ---------- 5 · try one of each ---------- */

  var small = MB.size('12g');
  var sampleTotal = D.flavours.length * small.price;
  $('try-copy').textContent = 'Six ' + small.name.replace('12 g pouch', '12 g pouches') + ', one in every flavour. ' +
    MB.rupees(small.price) + ' each, ' + MB.rupees(sampleTotal) + ' in all.';
  $('try-add').textContent = 'Add one of each, ' + MB.rupees(sampleTotal);
  $('try-row').innerHTML = D.flavours.map(function (f) {
    return '<li style="--fl:' + f.colour + ';--fl-tint:' + f.light + '"><a href="product.html?flavour=' + f.slug + '">' +
      '<img src="' + f.images.pouch_12g + '" width="788" height="1100" alt="" loading="lazy" decoding="async">' +
      '<span class="try__name">' + esc(f.name) + '</span></a></li>';
  }).join('');
  $('try-add').addEventListener('click', function () {
    Cart.addMany(D.flavours.map(function (f) { return { slug: f.slug, size: '12g', qty: 1 }; }));
    MB.confirmAdd($('try-add'), 'Six pouches added');
    MB.announce('One 12 g pouch of every flavour added. ' + Cart.count() + ' packs in the basket.');
  });

  /* ---------- 6 · compare table ---------- */

  var NUT = [
    ['energy_kcal', 'Energy', 'kcal'], ['protein_g', 'Protein', 'g'], ['carbohydrate_g', 'Carbohydrate', 'g'],
    ['total_sugar_g', 'of which total sugar', 'g'], ['added_sugar_g', 'of which added sugar', 'g'],
    ['dietary_fibre_g', 'Dietary fibre', 'g'], ['total_fat_g', 'Total fat', 'g'], ['saturated_fat_g', 'of which saturated', 'g'],
    ['trans_fat_g', 'Trans fat', 'g'], ['sodium_mg', 'Sodium', 'mg'], ['calcium_mg', 'Calcium', 'mg'], ['cholesterol_mg', 'Cholesterol', 'mg']
  ];
  var cols = D.flavours.length;
  var thead = '<thead><tr><td class="compare__corner"><span class="sr-only">Flavour</span></td>' +
    D.flavours.map(function (f) {
      return '<th scope="col" style="--fl:' + f.colour + ';--fl-tint:' + f.light + '"><a href="product.html?flavour=' + f.slug + '">' +
        '<img src="' + f.images.pouch_12g + '" width="788" height="1100" alt="" loading="lazy" decoding="async">' +
        '<span>' + esc(f.name) + '</span></a></th>';
    }).join('') + '</tr></thead>';
  var front = '<tbody><tr class="compare__group"><th scope="colgroup" colspan="' + (cols + 1) + '">On the front</th></tr>' +
    '<tr><th scope="row">How it tastes</th>' + D.flavours.map(function (f) { return '<td>' + esc(f.taste) + '</td>'; }).join('') + '</tr></tbody>';
  var back = '<tbody><tr class="compare__group"><th scope="colgroup" colspan="' + (cols + 1) + '">On the back, per 100 g</th></tr>' +
    '<tr><th scope="row">Contains</th>' + D.flavours.map(function (f) { return '<td class="compare__allergen">' + esc(f.allergens.replace(/^Contains /, '').replace(/\.$/, '')) + '</td>'; }).join('') + '</tr>' +
    NUT.map(function (n) {
      return '<tr><th scope="row">' + n[1] + ' <span class="compare__unit">' + n[2] + '</span></th>' +
        D.flavours.map(function (f) { return '<td class="price-num">' + f.nutrition_per_100g[n[0]] + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody>';
  $('compare').innerHTML = '<caption class="sr-only">Taste, allergens and nutrition per 100 g, one column for each of the six flavours</caption>' + thead + front + back;

  /* ---------- 7 · route and facts ---------- */

  var maker = D.company.maker.split(',');
  var place = maker.slice(-2).join(',').trim().replace(/\s+\d{6}$/, '');          // "Hathras, Uttar Pradesh"
  var city = place.split(',')[0];
  var stops = [
    ['Made in ' + city, place.split(',').slice(1).join(',').trim() + ', by ' + maker[0] + '.'],
    ['Ships from Delhi', 'Within 24 hours of your order.'],
    ['At your door', 'In about 3 to 5 days, all over India.']
  ];
  $('route-stops').innerHTML = stops.map(function (s) { return '<li><strong class="elsie">' + esc(s[0]) + '</strong><span>' + esc(s[1]) + '</span></li>'; }).join('');
  $('route-facts').innerHTML =
    '<div><h3>Launch offer</h3><p>' + esc(D.offer.text.replace('cart', 'basket')) + '.</p></div>' +
    '<div><h3>Delivery</h3><p>Free from ' + MB.rupees(D.delivery.free_from) + '. Below that, ' + MB.rupees(D.delivery.fee_below) + '.</p></div>' +
    '<div><h3>Payment</h3><p>' + esc(D.payment) + '</p></div>' +
    '<div><h3>Returns</h3><p>' + esc(D.returns) + '</p></div>';

  /* ---------- 8 · story, as written in the data ---------- */

  var t = D.story.text;
  $('story-text').innerHTML =
    '<h2 id="story-title">' + esc(t[0]) + '</h2>' +
    '<p>' + esc(t[1]) + '</p>' +
    '<p>' + esc(t[2]) + '</p>' +
    '<p class="story__line elsie">' + esc(t[3]) + '</p>' +
    '<p class="note">' + esc(D.story.brand_line) + '</p>';

  /* ---------- 9 · phone buy bar ---------- */

  var bar = $('buybar');
  var buy = $('buy');
  function barState(entries) {
    var e = entries[0];
    var belowFold = !e.isIntersecting && e.boundingClientRect.top > 0;
    bar.hidden = !belowFold;
    document.body.classList.toggle('has-bar', belowFold);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(barState, { threshold: 0 }).observe(buy);

  // Start on whatever the address asks for: #flavours stays, ?flavour=slug picks a flavour.
  var q = new URLSearchParams(location.search).get('flavour');
  if (q && MB.flavour(q)) state.slug = q;

  render();
})();
