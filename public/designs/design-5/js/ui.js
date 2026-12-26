/* Shared UI: formatting, the header count, and the bowl (cart) in all its places:
   the dialog, the shop panel on wide screens, and the dock on phones. */
(function () {
  const D = window.MIDNIGHT;

  /* ---------- helpers ---------- */
  function rupees(n) {
    const whole = Math.abs(n - Math.round(n)) < 0.001;
    return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function perGram(s) { return '₹' + s.per_gram.toFixed(2) + ' per gram'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function packs(n) { return n + (n === 1 ? ' pack' : ' packs'); }

  // The right photo for a flavour, size and face. The kit has no back photo for the jar,
  // so its back view uses the 55 g pouch back (the product page captions this).
  function packImage(f, sizeId, face) {
    const im = f.images;
    if (face === 'window') return im.window;
    if (face === 'back') return sizeId === '12g' ? im.pouch_12g_back : im.pouch_55g_back;
    if (sizeId === '12g') return im.pouch_12g;
    if (sizeId === '77g') return im.jar_77g;
    return im.pouch_55g;
  }
  // Intrinsic sizes of the kit photos, so every <img> gets width and height.
  const DIMS = {
    '55g-front': [702, 1100], '55g-back': [1084, 1700],
    '12g-front': [788, 1100], '12g-back': [1217, 1700],
    '77g-front': [381, 1100], '77g-back': [1084, 1700],
  };
  function dims(sizeId, face) { return face === 'window' ? [474, 487] : DIMS[sizeId + '-' + face]; }
  function productUrl(slug) { return 'product.html?flavour=' + encodeURIComponent(slug); }

  /* ---------- live region ---------- */
  const live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function announce(msg) {
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 40);
  }

  /* ---------- data guard (error state) ---------- */
  if (!D || !window.Cart) {
    const main = document.querySelector('main') || document.body;
    const p = document.createElement('p');
    p.className = 'load-error';
    p.setAttribute('role', 'alert');
    p.innerHTML = 'The flavours didn’t load. Refresh the page, or write to <a href="mailto:wecare@midnightbinge.com">wecare@midnightbinge.com</a>.';
    main.prepend(p);
    window.UI = null;
    return;
  }
  const Cart = window.Cart;

  /* ---------- the bowl picture ---------- */
  // One band per line, in that flavour's colour. Height = what the line costs after the
  // launch offer, as a share of the free-delivery mark. The rim is the ₹500 line.
  function bowlHTML(mini) {
    const lines = Cart.lines;
    const free = D.delivery.free_from;
    let used = 0;
    const bands = lines.map((l) => {
      const value = Cart.size(l.size).price * l.qty * 0.9;
      const h = Math.max(0, Math.min(100 - used, (value / free) * 100));
      used += h;
      return `<span class="band" style="--c:${Cart.flavour(l.slug).colour};--h:${h.toFixed(2)}%"></span>`;
    }).join('');
    return `<div class="bowl${mini ? ' mini' : ''}" aria-hidden="true"><div class="bowl-basin">${bands}</div><div class="bowl-rim"></div></div>`;
  }

  function statusHTML(t) {
    if (!Cart.lines.length) {
      return `Your bowl is empty. It’s full at ${rupees(t.freeFrom)}, when delivery is free.<span class="hand">Plenty of room.</span>`;
    }
    if (t.toFree > 0) {
      return `<strong>${rupees(t.goods)} of ${rupees(t.freeFrom)}</strong> after the launch offer. Add ${rupees(t.toFree)} more and delivery is free.`;
    }
    return `<strong>Full to the rim.</strong> Delivery is free on this bowl.<span class="hand">A good bowl.</span>`;
  }

  /* ---------- a bowl view ---------- */
  function lineHTML(l) {
    const f = Cart.flavour(l.slug);
    const s = Cart.size(l.size);
    const key = l.slug + '|' + l.size;
    const label = f.name + ', ' + s.name;
    const [w, h] = dims(l.size, 'front');
    return `<li class="bag-line">
      <img src="${packImage(f, l.size, 'front')}" alt="" width="${w}" height="${h}" loading="lazy">
      <div>
        <p class="bl-name"><a href="${productUrl(f.slug)}">${esc(f.name)}</a></p>
        <p class="bl-meta">${esc(s.name)}, ${rupees(s.price)} each</p>
      </div>
      <p class="bl-total">${rupees(s.price * l.qty)}</p>
      <div class="bl-controls">
        <div class="stepper" role="group" aria-label="Quantity of ${esc(label)}">
          <button type="button" data-act="dec" data-key="${key}" aria-label="One fewer: ${esc(label)}" ${l.qty <= 1 ? 'disabled' : ''}>−</button>
          <span class="qty">${l.qty}</span>
          <button type="button" data-act="inc" data-key="${key}" aria-label="One more: ${esc(label)}" ${l.qty >= Cart.MAX_QTY ? 'disabled' : ''}>+</button>
        </div>
        <button type="button" class="link-btn" data-act="remove" data-key="${key}" aria-label="Remove ${esc(label)}">Remove</button>
      </div>
    </li>`;
  }

  function oneEachPrice() { return D.flavours.length * Cart.size('12g').price; }

  function renderView(view) {
    const lines = Cart.lines;
    const t = Cart.totals();
    const note = Cart.persistent ? '' :
      '<p class="bag-note" role="status">This browser isn’t saving your bowl (private mode, maybe). It still works until you close the page.</p>';
    const top = `<div class="bv-top">${bowlHTML(false)}<p class="bv-status">${statusHTML(t)}</p></div>`;

    if (!lines.length) {
      view.innerHTML = note + top + `<div class="bv-empty">
        <p><button type="button" class="btn btn-solid-ink" data-act="one-each">Fill it with one of each, ${rupees(oneEachPrice())}</button></p>
        <p class="small">That’s a 12 g pouch of every flavour.</p>
        ${view.closest('dialog') ? '<p><a href="index.html#flavours" class="link-btn" data-close-bag>Or choose your own flavours</a></p>' : ''}
      </div>`;
      return;
    }
    view.innerHTML = note + top +
      `<ul class="bag-lines" role="list" aria-label="In your bowl">${lines.map(lineHTML).join('')}</ul>
      <div class="bv-sums">
        <dl class="sums">
          <dt>Subtotal, ${packs(Cart.count())}</dt><dd>${rupees(t.subtotal)}</dd>
          <dt>Launch offer, 10% off</dt><dd>−${rupees(t.discount)}</dd>
          <dt>Delivery</dt><dd>${t.delivery ? rupees(t.delivery) : 'Free'}</dd>
          <dt class="total">Total</dt><dd class="total">${rupees(t.total)}</dd>
        </dl>
        <button type="button" class="btn btn-solid-ink checkout" disabled>Checkout comes with Shopify</button>
        <p class="checkout-note">Your bowl is saved on this device until then.</p>
      </div>`;
  }

  const views = [...document.querySelectorAll('[data-bowl-view]')];
  function renderAll() { views.forEach(renderView); paintDock(); paintCount(false); }

  // One delegated handler for every view.
  views.forEach((view) => {
    view.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'one-each') {
        D.flavours.forEach((f) => Cart.add(f.slug, '12g', 1));
        added(null, null, null, 0, `Added a 12 g pouch of all ${D.flavours.length} flavours to your bowl.`);
        (view.querySelector('.bag-lines button[data-act="inc"]') || view.querySelector('[data-focus-home]') || b).focus();
        return;
      }
      const [slug, size] = b.dataset.key.split('|');
      const line = Cart.lines.find((l) => l.slug === slug && l.size === size);
      if (!line) return;
      const name = Cart.flavour(slug).name + ', ' + Cart.size(size).name;
      if (act === 'inc') { Cart.setQty(slug, size, line.qty + 1); announce(name + ': ' + (line.qty + 1)); }
      if (act === 'dec') { Cart.setQty(slug, size, line.qty - 1); announce(name + ': ' + (line.qty - 1)); }
      if (act === 'remove') { Cart.remove(slug, size); announce('Removed ' + name + ' from your bowl.'); }
      // The view re-rendered: put focus back on the same control, or the view's heading.
      const again = act !== 'remove' && view.querySelector(`button[data-act="${act}"][data-key="${b.dataset.key}"]:not(:disabled)`);
      const home = document.getElementById(view.dataset.focusHome);
      (again || home || document.body).focus();
    });
  });

  /* ---------- header count ---------- */
  const countEls = document.querySelectorAll('[data-bag-count]');
  function paintCount(bump) {
    const n = Cart.count();
    countEls.forEach((el) => {
      el.textContent = n;
      const pill = el.closest('.bag-count');
      if (!pill) return;
      pill.toggleAttribute('data-zero', n === 0);
      if (bump) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
    });
  }

  /* ---------- dock ---------- */
  const dock = document.getElementById('bowl-dock');
  function paintDock() {
    if (!dock) return;
    const n = Cart.count();
    dock.hidden = n === 0;
    document.body.classList.toggle('has-dock', n > 0);
    if (!n) return;
    const t = Cart.totals();
    dock.innerHTML = `${bowlHTML(true)}
      <span class="bd-text"><b>Your bowl, ${packs(n)}</b>
      <span>${rupees(t.total)} total. ${t.toFree > 0 ? rupees(t.toFree) + ' more for free delivery' : 'Delivery is free'}</span></span>
      <span class="bd-open" aria-hidden="true">Open</span>`;
    dock.setAttribute('aria-label', `Open your bowl: ${packs(n)}, ${rupees(t.total)} total`);
  }

  /* ---------- dialog ---------- */
  const dialog = document.getElementById('bag');
  const heading = document.getElementById('bag-title');
  let lastOpener = null;
  function open(opener) {
    lastOpener = opener || document.activeElement;
    renderAll();
    if (!dialog.open) dialog.showModal();
    heading.focus();
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', () => { if (lastOpener && document.contains(lastOpener)) lastOpener.focus(); });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close(); // a click on the backdrop lands on the dialog itself
    if (e.target.closest('[data-close-bag]')) close();
  });
  dialog.querySelector('.bag-close').addEventListener('click', close);
  document.querySelectorAll('[data-open-bag]').forEach((b) => b.addEventListener('click', () => open(b)));

  Cart.onChange(renderAll);
  renderAll();

  /* ---------- "Added" feedback ---------- */
  function added(button, f, s, qty, message) {
    paintCount(true);
    announce(message || `Added ${qty > 1 ? qty + ' × ' : ''}${f.name}, ${s.name} to your bowl. ${packs(Cart.count())} in your bowl.`);
    if (!button) return;
    const label = button.querySelector('[data-label]') || button;
    if (!button.dataset.restore) button.dataset.restore = label.textContent;
    label.textContent = 'Added to bowl';
    button.classList.add('is-added');
    clearTimeout(button._t);
    button._t = setTimeout(() => {
      label.textContent = button.dataset.restore;
      button.classList.remove('is-added');
    }, 1600);
  }

  /* ---------- images: lazy for the first paint, then fetched once the page has loaded,
     so pack photos and window art are already there when someone scrolls to them ---------- */
  function warmImages() {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  }
  if (document.readyState === 'complete') setTimeout(warmImages, 200);
  else window.addEventListener('load', () => setTimeout(warmImages, 200));

  window.UI = { rupees, perGram, esc, packs, packImage, dims, productUrl, announce, openBag: open, added, bowlHTML, oneEachPrice };
})();
