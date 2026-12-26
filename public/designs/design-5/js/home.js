/* Home page: flavour cards, sizes, one-of-each, story, small print. */
(function () {
  const D = window.MIDNIGHT;
  const UI = window.UI;
  const Cart = window.Cart;
  if (!D || !UI) return;
  const { rupees, esc, packImage, dims, productUrl } = UI;
  const defaultSize = (D.sizes.find((s) => s.default) || D.sizes[0]).id;
  const shortSize = { '12g': '12 g', '55g': '55 g', '77g': '77 g jar' };

  /* ---------- flavour cards ---------- */
  const list = document.getElementById('flavour-list');
  list.innerHTML = D.flavours.map((f) => {
    const [pw, ph] = dims('55g', 'front');
    const sizes = D.sizes.slice().sort((a, b) => a.price - b.price).map((s) => `
      <label class="seg">
        <input type="radio" name="size-${f.slug}" value="${s.id}" ${s.id === defaultSize ? 'checked' : ''}>
        <span>${shortSize[s.id] || esc(s.name)}<b class="price">${rupees(s.price)}</b></span>
      </label>`).join('');
    const price = D.sizes.find((s) => s.id === defaultSize).price;
    return `<li class="card" style="--c:${f.colour};--t:${f.light}" data-slug="${f.slug}">
      <div class="card-art">
        <img class="card-pack" src="${packImage(f, defaultSize, 'front')}" width="${pw}" height="${ph}" loading="lazy"
             alt="${esc(f.name)}, ${shortSize[defaultSize]} pack">
        <img class="card-window" src="${f.images.window}" width="474" height="487" loading="lazy"
             alt="Window scene on the pack: ${esc(f.window_scene)}">
      </div>
      <div class="card-body">
        <h3 class="h3"><a href="${productUrl(f.slug)}">${esc(f.name)}</a></h3>
        <p class="taste">${esc(f.taste)}</p>
        <p class="story-line small">${esc(f.window_story)}</p>
        <fieldset class="segs">
          <legend class="sr-only">Size of ${esc(f.name)}</legend>
          ${sizes}
        </fieldset>
        <button type="button" class="btn add" data-add="${f.slug}">
          <span data-label>Add to bowl</span><span class="price" data-price>${rupees(price)}</span>
        </button>
        <a class="more" href="${productUrl(f.slug)}">Allergens and full details<span class="sr-only">: ${esc(f.name)}</span></a>
      </div>
    </li>`;
  }).join('');

  // Size change: swap the pack photo and the price on the button.
  list.addEventListener('change', (e) => {
    const input = e.target.closest('input[type="radio"]');
    if (!input) return;
    const card = input.closest('.card');
    const f = Cart.flavour(card.dataset.slug);
    const s = Cart.size(input.value);
    const img = card.querySelector('.card-pack');
    const [w, h] = dims(s.id, 'front');
    img.src = packImage(f, s.id, 'front');
    img.width = w; img.height = h;
    img.alt = `${f.name}, ${shortSize[s.id]} pack`;
    card.querySelector('[data-price]').textContent = rupees(s.price);
  });

  list.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-add]');
    if (!b) return;
    const card = b.closest('.card');
    const sizeId = card.querySelector('input[type="radio"]:checked').value;
    Cart.add(b.dataset.add, sizeId, 1);
    UI.added(b, Cart.flavour(b.dataset.add), Cart.size(sizeId), 1);
  });

  /* ---------- sizes ---------- */
  const sizeFlavour = { '12g': 'jalapeno-mint', '55g': 'himalayan-salt-pepper', '77g': 'peri-peri-rush' };
  const sizeNote = { '12g': 'Small enough to try every flavour.', '55g': 'The main pouch.', '77g': 'A jar for the shelf.' };
  document.getElementById('size-list').innerHTML = D.sizes.slice().sort((a, b) => a.price - b.price).map((s) => {
    const f = Cart.flavour(sizeFlavour[s.id]);
    const [w, h] = dims(s.id, 'front');
    return `<li class="size" style="--c:${f.colour};--t:${f.light}">
      <div class="size-img"><img src="${packImage(f, s.id, 'front')}" width="${w}" height="${h}" loading="lazy" alt="${esc(s.name)} of ${esc(f.name)}"></div>
      <div class="size-copy">
        <h3 class="size-name">${esc(s.name)}</h3>
        <p class="size-price price">${rupees(s.price)}</p>
        <p class="small">${UI.perGram(s)}</p>
        <p class="small size-note">${sizeNote[s.id] || ''}</p>
      </div>
    </li>`;
  }).join('');

  const oneBtn = document.getElementById('one-each-btn');
  document.getElementById('one-each-price').textContent = rupees(UI.oneEachPrice());
  oneBtn.addEventListener('click', () => {
    D.flavours.forEach((f) => Cart.add(f.slug, '12g', 1));
    UI.added(oneBtn, null, null, 0, `Added a 12 g pouch of all ${D.flavours.length} flavours to your bowl.`);
  });

  /* ---------- story ---------- */
  document.querySelectorAll('[data-story]').forEach((el) => { el.textContent = D.story.text[+el.dataset.story] || ''; });
  const cheddar = Cart.flavour('cheddar-cheezy-comfort');
  document.getElementById('story-quote').textContent = cheddar.window_story;

  /* ---------- small print ---------- */
  const c = D.company;
  const rows = [
    ['Delivery', D.delivery.text],
    ['Delivery fee', `Free from ${rupees(D.delivery.free_from)}. ${rupees(D.delivery.fee_below)} below that.`],
    ['Launch offer', D.offer.text.replace('cart', 'bowl') + '.'],
    ['Payment', D.payment],
    ['Returns', D.returns],
    ['Storage', D.storage],
    ['Questions', `Write to <a href="mailto:${c.email}">${c.email}</a> or call <a href="tel:${c.phone.replace(/[^+\d]/g, '')}">${c.phone}</a>.`],
  ];
  document.getElementById('print-list').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
})();
