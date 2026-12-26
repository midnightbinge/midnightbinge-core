/* Product page: product.html?flavour=<slug>[&view=back|window] */
(function () {
  const D = window.MIDNIGHT;
  const UI = window.UI;
  const Cart = window.Cart;
  if (!D || !UI) return;
  const { rupees, esc, packImage, dims, productUrl } = UI;
  const $ = (id) => document.getElementById(id);

  /* ---------- which flavour ---------- */
  const params = new URLSearchParams(location.search);
  const asked = params.get('flavour');
  const fallback = D.flavours.find((x) => x.slug === 'thai-sweet-heat') || D.flavours[0];
  let f = D.flavours.find((x) => x.slug === asked);
  if (!f) {
    f = fallback;
    if (asked) {
      const nf = $('not-found');
      nf.hidden = false;
      nf.textContent = `We couldn’t find that flavour, so here is ${f.name}. All six are on the home page.`;
    }
  }
  document.documentElement.style.setProperty('--c', f.colour);
  document.documentElement.style.setProperty('--t', f.light);
  document.title = `${f.name} roasted makhana | Midnight`;

  const state = {
    size: (D.sizes.find((s) => s.default) || D.sizes[0]).id,
    view: ['back', 'window'].includes(params.get('view')) ? params.get('view') : 'front',
    qty: 1,
  };

  /* ---------- static copy ---------- */
  $('p-name').textContent = f.name;
  $('p-taste').textContent = f.taste;
  $('p-note').textContent = D.price_note;
  $('scene-img').src = f.images.window;
  $('scene-img').alt = 'Window scene on the pack: ' + f.window_scene;
  $('scene-title').textContent = 'On the pack: ' + f.window_scene.charAt(0).toLowerCase() + f.window_scene.slice(1);
  $('scene-story').textContent = f.window_story;

  $('buy-notes').innerHTML = [
    D.delivery.text,
    `Free delivery from ${rupees(D.delivery.free_from)}. ${rupees(D.delivery.fee_below)} below that.`,
    D.offer.text.replace('cart', 'bowl') + '.',
  ].map((t) => `<li>${esc(t)}</li>`).join('');

  /* ---------- sizes ---------- */
  const sizes = D.sizes.slice().sort((a, b) => a.price - b.price);
  $('size-rows').insertAdjacentHTML('beforeend', sizes.map((s) => `
    <label class="row">
      <input type="radio" name="size" value="${s.id}" ${s.id === state.size ? 'checked' : ''}>
      <span class="row-in">
        <span class="row-name">${esc(s.name)}</span>
        <span class="row-price price">${rupees(s.price)}</span>
        <span class="row-gram">${UI.perGram(s)}</span>
      </span>
    </label>`).join(''));
  $('size-rows').addEventListener('change', (e) => {
    if (e.target.name !== 'size') return;
    state.size = e.target.value;
    paint();
  });

  /* ---------- gallery ---------- */
  document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => {
    state.view = b.dataset.view;
    paintStage();
  }));

  function paintStage() {
    const s = Cart.size(state.size);
    const img = $('stage-img');
    const [w, h] = dims(state.size, state.view);
    img.width = w; img.height = h;
    img.src = packImage(f, state.size, state.view);
    let cap;
    if (state.view === 'window') {
      cap = 'The window on the pack';
      img.alt = 'Window scene on the pack: ' + f.window_scene;
    } else if (state.view === 'back' && state.size === '77g') {
      cap = 'Back of the 55 g pouch, same flavour. We don’t have a photo of the jar’s back.';
      img.alt = `${f.name}, back of the 55 g pouch with ingredients and nutrition`;
    } else {
      cap = `${state.view === 'back' ? 'Back' : 'Front'} of the ${s.name}`;
      img.alt = `${f.name}, ${s.name}, ${state.view}${state.view === 'back' ? ' with ingredients and nutrition' : ''}`;
    }
    $('stage-cap').textContent = cap;
    img.closest('.stage').dataset.view = state.view;
    document.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
  }

  /* ---------- price, quantity, preview ---------- */
  function paint() {
    const s = Cart.size(state.size);
    $('p-price').textContent = rupees(s.price * state.qty);
    $('p-gram').textContent = UI.perGram(s);
    $('q-val').textContent = state.qty;
    $('q-dec').disabled = state.qty <= 1;
    $('q-inc').disabled = state.qty >= Cart.MAX_QTY;
    paintStage();
    paintPreview();
  }

  function paintPreview() {
    const s = Cart.size(state.size);
    const t = Cart.totals();
    const adds = s.price * state.qty * 0.9;
    const after = t.goods + adds;
    const free = D.delivery.free_from;
    const what = `${state.qty > 1 ? state.qty + ' × ' : 'this '}${s.name}`;
    $('preview-bowl').innerHTML = UI.bowlHTML(true);
    let text;
    if (!Cart.lines.length) text = `Your bowl is empty. Adding ${what} puts ${rupees(after)} in it, after the launch offer.`;
    else text = `In your bowl: ${rupees(t.goods)} after the launch offer. Adding ${what} makes it ${rupees(after)}.`;
    if (t.goods >= free) text += ' Delivery is already free.';
    else if (after >= free) text += ' That makes delivery free.';
    else text += ` Free delivery starts at ${rupees(free)}.`;
    $('preview-text').textContent = text;
  }

  $('q-dec').addEventListener('click', () => { state.qty = Math.max(1, state.qty - 1); paint(); });
  $('q-inc').addEventListener('click', () => { state.qty = Math.min(Cart.MAX_QTY, state.qty + 1); paint(); });

  $('add-btn').addEventListener('click', () => {
    Cart.add(f.slug, state.size, state.qty);
    UI.added($('add-btn'), f, Cart.size(state.size), state.qty);
    state.qty = 1;
    paint();
  });
  Cart.onChange(paintPreview);

  /* ---------- what's in it ---------- */
  $('d-allergens').textContent = f.allergens;
  $('d-facility').textContent = f.facility;
  $('d-ingredients').textContent = f.ingredients;
  $('d-storage').textContent = D.storage;

  const n = f.nutrition_per_100g;
  const rows = [
    ['Energy', n.energy_kcal, 'kcal'],
    ['Protein', n.protein_g, 'g'],
    ['Carbohydrate', n.carbohydrate_g, 'g'],
    ['of which total sugars', n.total_sugar_g, 'g', true],
    ['of which added sugars', n.added_sugar_g, 'g', true],
    ['Dietary fibre', n.dietary_fibre_g, 'g'],
    ['Total fat', n.total_fat_g, 'g'],
    ['of which saturated fat', n.saturated_fat_g, 'g', true],
    ['of which trans fat', n.trans_fat_g, 'g', true],
    ['Cholesterol', n.cholesterol_mg, 'mg'],
    ['Sodium', n.sodium_mg, 'mg'],
    ['Calcium', n.calcium_mg, 'mg'],
  ];
  $('d-nutrition').tBodies[0].innerHTML = rows.map(([k, v, u, sub]) =>
    `<tr${sub ? ' class="sub"' : ''}><th scope="row">${k}</th><td>${v} ${u}</td></tr>`).join('');

  const c = D.company;
  $('d-who').innerHTML = `
    <div><dt>Made by</dt><dd>${esc(c.maker)}<br>FSSAI licence ${c.maker_fssai}</dd></div>
    <div><dt>Sold by</dt><dd>${esc(c.seller)}, ${esc(c.address)}<br>FSSAI licence ${c.fssai}</dd></div>
    <div><dt>Country of origin</dt><dd>${esc(c.country_of_origin)}</dd></div>`;

  /* ---------- getting it to you ---------- */
  $('getting-list').innerHTML = [
    ['Delivery', D.delivery.text],
    ['Delivery fee', `Free from ${rupees(D.delivery.free_from)}. ${rupees(D.delivery.fee_below)} below that.`],
    ['Launch offer', D.offer.text.replace('cart', 'bowl') + '.'],
    ['Payment', D.payment],
    ['Returns', D.returns],
    ['Questions', `Write to <a href="mailto:${c.email}">${c.email}</a> or call <a href="tel:${c.phone.replace(/[^+\d]/g, '')}">${c.phone}</a>.`],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  /* ---------- five more ---------- */
  const minPrice = Math.min(...D.sizes.map((s) => s.price));
  $('other-list').innerHTML = D.flavours.filter((x) => x.slug !== f.slug).map((x) => {
    const [w, h] = dims('55g', 'front');
    return `<li><a class="other" href="${productUrl(x.slug)}" style="--oc:${x.colour}">
      <span class="other-img"><img src="${x.images.pouch_55g}" width="${w}" height="${h}" loading="lazy" alt=""></span>
      <span class="other-copy"><span class="other-name">${esc(x.name)}</span>
      <span class="small">${esc(x.taste)}</span>
      <span class="small">From <span class="price">${rupees(minPrice)}</span></span></span>
    </a></li>`;
  }).join('');

  paint();
})();
