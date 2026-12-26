/* Product: one flavour, three sizes. */
(function () {
  'use strict';
  const S = window.Shop;
  if (!S) return;
  const { tonight, flavours, flavour, size, TASTE, SIZE, AVOID, esc, rupees, perGram, cap, has, link } = S;
  const $ = (q) => document.querySelector(q);
  const all = (q) => document.querySelectorAll(q);

  const f = flavour(new URLSearchParams(location.search).get('flavour')) || flavour('thai-sweet-heat');

  /* ---------- Things that depend only on the flavour ---------- */
  document.title = f.name + ' makhana by Midnight';
  $('meta[name=description]').content = f.taste + ' Roasted makhana by Midnight. Price, ingredients, allergens and nutrition.';
  document.documentElement.style.setProperty('--wall', f.colour);
  document.documentElement.style.setProperty('--tint', f.light);
  $('#name').textContent = f.name;
  $('[data-taste]').textContent = f.taste;
  all('[data-allergens]').forEach((el) => { el.textContent = f.allergens; });
  $('[data-facility]').textContent = f.facility;
  $('[data-ingredients]').textContent = f.ingredients;
  $('[data-story]').textContent = f.window_story;
  $('[data-scene]').textContent = f.window_scene + '. The window on this pack.';
  $('[data-window]').src = f.images.window;
  $('[data-window]').alt = f.window_scene;

  const n = f.nutrition_per_100g;
  $('[data-nutrition]').innerHTML = [
    ['Energy', n.energy_kcal, 'kcal'], ['Protein', n.protein_g, 'g'], ['Carbohydrate', n.carbohydrate_g, 'g'],
    ['Total sugar', n.total_sugar_g, 'g', 1], ['Added sugar', n.added_sugar_g, 'g', 1], ['Dietary fibre', n.dietary_fibre_g, 'g', 1],
    ['Total fat', n.total_fat_g, 'g'], ['Saturated fat', n.saturated_fat_g, 'g', 1], ['Trans fat', n.trans_fat_g, 'g', 1],
    ['Sodium', n.sodium_mg, 'mg'], ['Calcium', n.calcium_mg, 'mg'], ['Cholesterol', n.cholesterol_mg, 'mg'],
  ].map((r) => '<div' + (r[3] ? ' class="is-sub"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + ' ' + r[2] + '</dd></div>').join('');

  $('[data-others]').innerHTML = flavours.filter((x) => x !== f).map((x) =>
    '<li><a href="' + link(x.slug) + '" style="--row-wall:' + x.colour + '"><img src="' + x.images.pouch_55g + '" alt="" width="702" height="1100" loading="lazy">' +
    '<span><span class="others__word">' + esc(cap(TASTE[x.slug])) + '</span><span class="others__name">' + esc(x.name) + '</span></span></a></li>').join('');

  $('[data-sizes]').innerHTML = S.sizes.map((s) =>
    '<label class="size"><input type="radio" name="size" value="' + s.id + '"><span class="size__face"><span class="size__dot"></span>' +
    '<span><b>' + s.name + '</b><small>Enough for ' + SIZE[s.id].word + '</small></span>' +
    '<span class="size__money"><b>' + rupees(s.price) + '</b><small>' + perGram(s) + '</small></span></span></label>').join('');

  /* ---------- Things that change with the size ---------- */
  const front = $('[data-front]');
  const back = $('[data-back]');
  function paintSize() {
    const s = size(tonight.size);
    const z = SIZE[s.id];
    const backSize = z.back ? s : size('55g'); /* there is no photo of the back of the jar */
    $('.pdp__photos').className = 'pdp__photos is-' + s.id;
    front.width = z.w; front.height = z.h;
    front.src = f.images[z.img];
    front.alt = f.name + ', ' + s.name + ', front';
    back.width = backSize.id === '12g' ? 1217 : 1090; back.height = 1700;
    back.src = f.images[SIZE[backSize.id].back];
    back.alt = f.name + ', ' + backSize.name + ', back, with ingredients and nutrition';
    $('[data-caps]').textContent = (z.back ? 'Front and back of the ' + s.name : 'Front of the jar, and the back of the 55 g pouch') + '. Tap either to read it.';
    $('[data-mrp]').textContent = 'Prices are ' + S.D.price_note + '.';
    all('[name=size]').forEach((r) => { r.checked = r.value === s.id; });
    $('[data-main-buy]').innerHTML = '<div class="buy" data-look="btn--tint" data-slug="' + f.slug + '" data-size="' + s.id + '"></div>';
    $('[data-stick-buy]').innerHTML = '<div class="buy" data-look="btn--tint" data-short data-slug="' + f.slug + '" data-size="' + s.id + '"></div>';
    $('[data-stick-text]').innerHTML = '<b>' + esc(f.name) + '</b>' + s.name;
    S.paintBuys();
  }
  document.addEventListener('change', (e) => { if (e.target.name === 'size') S.say('size', e.target.value); });

  /* ---------- What you can eat ---------- */
  function paintAllergy() {
    const el = $('[data-blank=avoid]');
    const word = AVOID[tonight.avoid].word;
    const btn = el.querySelector('button');
    if (!btn) el.innerHTML = S.cloth('avoid', word, 'I can eat');
    else {
      btn.querySelector('.cloth__word').textContent = word;
      btn.setAttribute('aria-label', 'I can eat: ' + word + '. Change it');
    }
    const made = esc(f.facility.split('. ')[0]) + '.';
    let reply = 'Is there something you can’t have? Change the label and we’ll check this one.';
    if (tonight.avoid === 'nuts') reply = '<b>Then not this one.</b> All six of our flavours contain nuts.';
    else if (has(f, tonight.avoid)) {
      const ok = flavours.filter((x) => !has(x, tonight.avoid)).map((x) => '<a href="' + link(x.slug) + '">' + esc(x.name) + '</a>');
      reply = '<b>Then not this one.</b> It contains ' + tonight.avoid + '. These don’t list it: ' + S.list(ok) + '.';
    } else if (tonight.avoid !== 'none') reply = '<b>The label doesn’t list ' + tonight.avoid + '.</b> ' + made;
    $('[data-reply]').innerHTML = reply;
  }

  let was = tonight.size;
  document.addEventListener('shop:tonight', () => {
    if (tonight.size !== was) { was = tonight.size; paintSize(); }
    paintAllergy();
  });
  paintSize(); paintAllergy();

  /* ---------- Big photo ---------- */
  const box = $('[data-zoom-box]');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zoom]');
    if (b) {
      const from = b.querySelector('img');
      const img = $('[data-zoom-img]');
      img.setAttribute('width', from.getAttribute('width')); img.setAttribute('height', from.getAttribute('height'));
      img.src = from.src; img.alt = from.alt;
      $('[data-zoom-name]').textContent = from.alt.split(', with')[0];
      $('.zoom__view').classList.toggle('is-jar', b.dataset.zoom === 'front');
      box.showModal();
      $('.zoom__view').scrollTop = 0;
    }
    if (e.target.closest('[data-zoom-close]') || e.target === box) box.close();
  });

  /* ---------- Phone buy bar ---------- */
  const stick = $('[data-stick]');
  new IntersectionObserver(([hit]) => {
    const past = !hit.isIntersecting; /* also on landing, when a long name pushes the button below the fold */
    stick.hidden = !past;
    document.body.classList.toggle('has-stick', past);
  }, { threshold: 1 }).observe($('[data-main-buy]'));
})();
