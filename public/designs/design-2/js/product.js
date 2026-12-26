/* Midnight, design-2: product page. The pack in your hands, turned over. */
(function () {
  'use strict';
  const S = window.Shop;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = S.esc;

  S.boot();

  const msg = $('[data-msg]');
  if (!S.ok) {
    msg.innerHTML = 'This pack didn\'t load. Refresh the page, or write to <a href="mailto:wecare@midnightbinge.com">wecare@midnightbinge.com</a>.';
    return;
  }
  const D = S.data;

  /* ---------- Which pack? ---------- */
  const params = new URLSearchParams(location.search);
  const DEFAULT = 'thai-sweet-heat';
  const asked = params.get('flavour');
  let f = S.flavour(asked) || S.flavour(DEFAULT);
  let size = S.size(params.get('size')) ? params.get('size') : S.defaultSize();
  let side = 'front';
  let qty = 1;
  if (asked && !S.flavour(asked)) {
    const note = $('[data-note]');
    note.textContent = `We couldn't find that flavour, so here's ${f.name}.`;
    note.hidden = false;
  }

  // Set on the root so the sticky bar and bill sheet (outside <main>) get this flavour's colours too.
  document.documentElement.style.setProperty('--fl', f.colour);
  document.documentElement.style.setProperty('--fl-light', f.light);
  document.title = `${f.name} roasted makhana from Midnight`;
  msg.hidden = true;
  $('[data-pdp]').hidden = false;
  document.querySelectorAll('[data-only-ok]').forEach((el) => { el.hidden = false; });

  /* ---------- Static facts for this flavour ---------- */
  $('[data-name]').textContent = f.name;
  $('[data-taste]').textContent = f.taste;
  $('[data-mrp]').textContent = D.price_note;
  $('[data-allergens]').textContent = f.allergens;
  $('[data-facility]').textContent = f.facility;
  const free = S.money(D.delivery.free_from * 100);
  $('[data-facts]').innerHTML = [
    D.delivery.text,
    `Delivery is free from ${free}. Below that, it's ${S.money(D.delivery.fee_below * 100)}.`,
    D.offer.text.replace(/in the cart$/, 'in the bill') + '.',
    D.returns,
  ].map((t) => `<li>${esc(t)}</li>`).join('');

  /* ---------- Size cards ---------- */
  const sizesBox = $('[data-sizes]');
  sizesBox.innerHTML = S.sizesByWeight().map((s) => `<label class="size-card">
      <input type="radio" name="size" value="${s.id}" ${s.id === size ? 'checked' : ''}>
      <span><b>${esc(s.name)}</b><span class="sc-price">${S.money(s.price * 100)}</span><span class="sc-pg">${S.perGram(s)}</span></span>
    </label>`).join('');
  sizesBox.addEventListener('change', (e) => {
    size = e.target.value;
    params.set('flavour', f.slug); params.set('size', size);
    history.replaceState(null, '', '?' + params.toString());
    if (size === '77g' && side === 'back') side = 'back'; // keep the user's side; caption explains the jar
    paint();
    S.say(`${S.size(size).name}, ${S.money(S.size(size).price * 100)}.`);
  });

  /* ---------- Front / back ---------- */
  const flip = $('[data-flip]');
  const imgF = $('[data-front]');
  const imgB = $('[data-back]');
  const cap = $('[data-cap]');
  document.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => {
    side = b.dataset.side;
    paintSide();
  }));
  function paintSide() {
    flip.classList.toggle('is-back', side === 'back');
    document.querySelectorAll('[data-side]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
    const s = S.size(size);
    if (side === 'front') cap.textContent = `Front of the ${s.name}.`;
    else if (size === '77g') cap.textContent = 'Back of the 55 g pouch. We don\'t have a photo of the jar\'s back yet. The ingredients and nutrition below are the same for this flavour.';
    else cap.textContent = `Back of the ${s.name}. The label is reprinted large below.`;
    imgF.setAttribute('aria-hidden', String(side !== 'front'));
    imgB.setAttribute('aria-hidden', String(side !== 'back'));
  }

  /* ---------- Paint everything that depends on size or quantity ---------- */
  const addBtn = $('[data-add]');
  function paint() {
    const s = S.size(size);
    const front = S.pack(f, size, 'front');
    const back = S.pack(f, size, 'back') || S.pack(f, '55g', 'back');
    imgF.src = front.src; imgF.width = front.w; imgF.height = front.h;
    imgF.alt = `${f.name} ${s.name}, front of the pack`;
    imgB.src = back.src; imgB.width = back.w; imgB.height = back.h;
    imgB.alt = `${f.name}, back of the pack with ingredients, nutrition and the window story`;
    $('[data-price]').textContent = S.money(s.price * 100);
    $('[data-pg]').textContent = `₹${s.per_gram.toFixed(2)} per gram`;
    paintQty();
    paintSide();
    paintLabel();
    paintMore();
    $('[data-bar-name]').textContent = `${f.name}, ${s.name}`;
  }
  function paintQty() {
    const s = S.size(size);
    $('[data-qty]').textContent = qty;
    $('[data-q="dec"]').disabled = qty <= 1;
    $('[data-q="inc"]').disabled = qty >= S.MAX;
    addBtn.textContent = `Add to bill, ${S.money(s.price * 100 * qty)}`;
    $('[data-bar-price]').textContent = S.money(s.price * 100);
  }
  document.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
    qty = Math.max(1, Math.min(S.MAX, qty + (b.dataset.q === 'inc' ? 1 : -1)));
    paintQty();
  }));

  function addToBill(fromBar) {
    const s = S.size(size);
    const n = fromBar ? 1 : qty;
    S.add(f.slug, size, n);
    const inBill = S.qtyOf(f.slug, size);
    const text = `Added ${n} × ${s.name}. ${inBill} of these on your bill now.`;
    $('[data-added-text]').textContent = text;
    $('[data-added]').hidden = false;
    S.fly(side === 'front' ? imgF : imgB, document.querySelector('.bill-btn'));
    S.say(`${text} Total ${S.money(S.totals().total)}.`);
    qty = 1; paintQty();
  }
  addBtn.addEventListener('click', () => addToBill(false));
  $('[data-bar-add]').addEventListener('click', () => addToBill(true));

  /* ---------- The label, in large type ---------- */
  function paintLabel() {
    const n = f.nutrition_per_100g;
    const c = D.company;
    const g = (v) => `${v} g`;
    const rows = [
      ['Energy', `${n.energy_kcal} kcal`], ['Protein', g(n.protein_g)], ['Carbohydrate', g(n.carbohydrate_g)],
      ['Total sugar', g(n.total_sugar_g), 1], ['Added sugar', g(n.added_sugar_g), 1], ['Dietary fibre', g(n.dietary_fibre_g)],
      ['Total fat', g(n.total_fat_g)], ['Saturated fat', g(n.saturated_fat_g), 1], ['Trans fat', g(n.trans_fat_g), 1],
      ['Sodium', `${n.sodium_mg} mg`], ['Calcium', `${n.calcium_mg} mg`], ['Cholesterol', `${n.cholesterol_mg} mg`],
    ];
    $('[data-label]').innerHTML = `
      <div class="lb lb-ingredients">
        <h3>Ingredients</h3>
        <p class="lb-big">${esc(f.ingredients)}</p>
        <h3 class="lb-gap">Allergens</h3>
        <p class="lb-big"><strong>${esc(f.allergens)}</strong></p>
        <p>${esc(f.facility)}</p>
      </div>
      <div class="lb lb-nutrition">
        <table class="nutri">
          <caption><h3>Nutrition, per 100 g</h3></caption>
          <thead><tr><th scope="col">Nutrient</th><th scope="col">Per 100 g</th></tr></thead>
          <tbody>${rows.map(([k, v, sub]) => `<tr${sub ? ' class="sub"' : ''}><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <dl class="lb lb-facts">
        <div><dt>Net weight</dt><dd>${esc(S.size(size).name)}</dd></div>
        <div><dt>Storage</dt><dd>${esc(D.storage)}</dd></div>
        <div><dt>Country of origin</dt><dd>${esc(c.country_of_origin)}</dd></div>
        <div><dt>Made by</dt><dd>${esc(c.maker)}<span class="lic">FSSAI licence no. <b>${esc(c.maker_fssai)}</b></span></dd></div>
        <div><dt>Sold by</dt><dd>${esc(c.seller)}, ${esc(c.address)}<span class="lic">FSSAI licence no. <b>${esc(c.fssai)}</b></span></dd></div>
        <div><dt>Delivery</dt><dd>${esc(D.delivery.text)} Free from ${free}.</dd></div>
        <div><dt>Returns</dt><dd>${esc(D.returns)}</dd></div>
        <div><dt>Paying</dt><dd>${esc(D.payment)}</dd></div>
        <div><dt>Questions</dt><dd><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br><a href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a></dd></div>
      </dl>`;
  }

  /* ---------- Printed on the back ---------- */
  const win = $('[data-win]');
  win.src = f.images.window;
  win.alt = f.window_scene;
  $('[data-story]').textContent = f.window_story;
  $('[data-scene]').textContent = `On the ${f.name} pack: ${f.window_scene.charAt(0).toLowerCase() + f.window_scene.slice(1)}.`;

  /* ---------- More on the shelf ---------- */
  function paintMore() {
    const s = S.size(size);
    $('[data-more]').innerHTML = D.flavours.filter((o) => o.slug !== f.slug).map((o) => {
      const p = S.pack(o, size);
      return `<li class="mini">
        <a href="product.html?flavour=${o.slug}&amp;size=${size}">
          <span class="mini-pack"><img src="${p.src}" width="${p.w}" height="${p.h}" alt="" loading="lazy"></span>
          <span class="mini-name">${esc(o.name)}</span>
          <span class="mini-price">${S.money(s.price * 100)} <span>${esc(s.name)}</span></span>
        </a>
      </li>`;
    }).join('');
  }

  /* ---------- Sticky buy bar on phones, once the main button scrolls away ---------- */
  const bar = $('[data-buybar]');
  const barBtn = $('[data-bar-add]');
  const narrow = window.matchMedia('(max-width: 899px)');
  function paintBar() {
    // Show once the main Add button has scrolled up out of view.
    const on = narrow.matches && addBtn.getBoundingClientRect().bottom < 0;
    if (on === bar.classList.contains('is-on') && bar.dataset.painted) return;
    bar.dataset.painted = '1';
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', String(!on));
    barBtn.tabIndex = on ? 0 : -1;
    document.body.style.setProperty('--strip-space', narrow.matches ? '76px' : '0px');
  }
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; paintBar(); });
  }, { passive: true });
  narrow.addEventListener('change', () => { delete bar.dataset.painted; paintBar(); });

  paint();
  paintBar();
})();
