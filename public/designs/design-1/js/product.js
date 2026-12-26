/* Product page: product.html?flavour=<slug>&size=<55g|12g|77g> */
(function () {
  'use strict';
  var Shop = window.Shop;
  var UI = window.ShopUI;
  if (!Shop) return;

  var one = function (sel) { return document.querySelector(sel); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var query = new URLSearchParams(window.location.search);

  var asked = query.get('flavour');
  var f = Shop.flavour(asked) || Shop.flavour('thai-sweet-heat');
  var now = { size: (Shop.size(query.get('size')) || Shop.defaultSize()).id, view: 'front' };
  one('[data-lost]').hidden = !asked || Boolean(Shop.flavour(asked));
  Shop.lastWindow(f.slug);
  UI.drawFooterLight();

  /* ---------- Things that only depend on the flavour ---------- */
  document.title = f.name + ' makhana | Midnight';
  UI.tint(document.body, f);
  document.body.style.setProperty('--sky', f.light);
  one('meta[name="theme-color"]').content = f.light;
  one('[data-name]').textContent = f.name;
  one('[data-taste]').textContent = f.taste;
  one('[data-story]').textContent = f.window_story;
  one('[data-ingredients]').textContent = f.ingredients;
  all('[data-allergens]').forEach(function (el) { el.textContent = f.allergens; });
  all('[data-facility]').forEach(function (el) { el.textContent = f.facility; });
  one('[data-scene]').src = f.images.window;
  one('[data-scene]').alt = f.window_scene;
  one('[data-thumb-scene]').src = f.images.window;

  var ROWS = [
    ['energy_kcal', 'Energy', 'kcal'], ['protein_g', 'Protein', 'g'], ['carbohydrate_g', 'Carbohydrate', 'g'],
    ['total_sugar_g', 'Total sugar', 'g', 1], ['added_sugar_g', 'Added sugar', 'g', 1], ['dietary_fibre_g', 'Dietary fibre', 'g', 1],
    ['total_fat_g', 'Total fat', 'g'], ['saturated_fat_g', 'Saturated fat', 'g', 1], ['trans_fat_g', 'Trans fat', 'g', 1],
    ['sodium_mg', 'Sodium', 'mg'], ['calcium_mg', 'Calcium', 'mg'], ['cholesterol_mg', 'Cholesterol', 'mg']
  ];
  one('[data-nutrition]').innerHTML = ROWS.map(function (r) {
    return '<tr' + (r[3] ? ' class="sub"' : '') + '><th scope="row">' + r[1] + '</th><td>' + f.nutrition_per_100g[r[0]] + ' ' + r[2] + '</td></tr>';
  }).join('');

  one('[data-next]').innerHTML = Shop.HOUSE.filter(function (s) { return s !== f.slug; }).map(function (slug) {
    var n = Shop.flavour(slug);
    return '<li class="hut"><a href="product.html?flavour=' + slug + '" style="--light:' + n.light + '">' +
      '<svg viewBox="0 0 200 44" width="200" height="44" aria-hidden="true"><path d="M0 32 100 2l57 17V6h-3V0h23v6h-3v18l26 8-3 12H3Z"/></svg>' +
      '<span class="hut__wall"><img src="' + n.images.window + '" width="474" height="487" alt="" loading="lazy">' +
      '<b>' + UI.esc(n.name) + '</b><span>' + UI.esc(n.taste) + '</span></span></a></li>';
  }).join('') + '<li class="hut hut--home"><a class="btn btn--line" href="index.html#house">Back to the big house</a></li>';

  /* ---------- Photos ---------- */
  var frame = one('.view__frame');
  var photo = one('[data-photo]');
  var note = one('[data-photo-note]');
  function drawView() {
    var back = Shop.back(f, now.size);
    frame.dataset.view = now.view;
    frame.dataset.size = now.size;
    if (now.view === 'back') UI.setImage(photo, back);
    else if (now.view === 'scene') UI.setImage(photo, { src: f.images.window, w: 474, h: 487, alt: f.window_scene + ', seen through the window' });
    else UI.setImage(photo, Shop.front(f, now.size));

    all('[data-show]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.show === now.view)); });
    note.innerHTML = now.view !== 'back' ? '' :
      (back.real ? '' : 'We don’t have a photo of the jar’s back yet. This is the 55 g pouch. ') +
      '<a href="' + back.src + '">Open this photo full size</a> or <a href="#details">read it as text</a>.';
  }
  one('[data-views]').hidden = false;
  one('[data-views]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-show]');
    if (!b) return;
    now.view = b.dataset.show;
    drawView();
  });

  /* ---------- Things that depend on the size ---------- */
  function drawSize() {
    var s = Shop.size(now.size);
    one('[data-price]').textContent = Shop.rupees(s.price);
    one('[data-price-note]').textContent = Shop.data.price_note;
    one('[data-per-gram]').textContent = Shop.rupees(s.per_gram) + ' per gram';
    one('[data-bar-name]').textContent = f.name;
    one('[data-bar-price]').textContent = Shop.rupees(s.price) + ', ' + s.name;
    var fp = Shop.front(f, now.size);
    var bp = Shop.back(f, now.size);
    UI.setImage(one('[data-thumb-front]'), fp);
    UI.setImage(one('[data-thumb-back]'), bp);
    one('[data-thumb-front]').alt = '';
    one('[data-thumb-back]').alt = '';
    all('[data-buy]').forEach(function (b) {
      b.dataset.slug = f.slug;
      b.dataset.size = s.id;
      UI.drawBuy(b);
    });
    drawView();
  }
  one('[data-sizes]').innerHTML = UI.sizeHTML('size', now.size, false);
  one('[data-sizes]').addEventListener('change', function (e) {
    now.size = e.target.value;
    if (now.view === 'scene') now.view = 'front';
    drawSize();
    // Sharing the page shares the size too.
    query.set('flavour', f.slug);
    query.set('size', now.size);
    try { window.history.replaceState(null, '', '?' + query.toString()); } catch (err) { /* opened as a file */ }
  });
  drawSize();

  /* ---------- Phone bar: whenever the main button isn't on screen ---------- */
  var bar = one('[data-bar]');
  bar.hidden = false;
  bar.inert = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var show = !es[es.length - 1].isIntersecting;
      bar.classList.toggle('is-up', show);
      bar.inert = !show;
      document.body.classList.toggle('has-bar', show);
    }).observe(one('.till .buy'));
  }
}());
