/* Midnight, design-2: shared shop logic.
   Facts come from ../kit/data.js (window.MIDNIGHT). Nothing here invents a fact. */
(function () {
  'use strict';

  const D = window.MIDNIGHT;
  const Shop = (window.Shop = {});
  Shop.ok = !!(D && Array.isArray(D.flavours) && Array.isArray(D.sizes));
  Shop.data = D;
  Shop.reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Data helpers ---------- */
  Shop.flavour = (slug) => (Shop.ok ? D.flavours.find((f) => f.slug === slug) : null);
  Shop.size = (id) => (Shop.ok ? D.sizes.find((s) => s.id === id) : null);
  Shop.defaultSize = () => (D.sizes.find((s) => s.default) || D.sizes[0]).id;
  Shop.sizesByWeight = () => [...D.sizes].sort((a, b) => parseFloat(a.id) - parseFloat(b.id));
  Shop.sizeShort = (s) => s.name.replace(' pouch', '').replace(' jar', ''); // "55 g"

  // Pixel sizes of the kit images, so every <img> gets width and height.
  const DIMS = { front: { '55g': [702, 1100], '12g': [788, 1100], '77g': [381, 1100] }, back: { '55g': [1084, 1700], '12g': [1217, 1700] } };
  Shop.pack = (f, sizeId, side = 'front') => {
    const im = f.images;
    const map = {
      front: { '55g': im.pouch_55g, '12g': im.pouch_12g, '77g': im.jar_77g },
      back: { '55g': im.pouch_55g_back, '12g': im.pouch_12g_back, '77g': null },
    };
    const src = map[side][sizeId];
    if (!src) return null;
    const [w, h] = DIMS[side][sizeId];
    return { src, w, h };
  };

  /* ---------- Money (in paise, so the bill is honest to the paisa) ---------- */
  const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  Shop.money = (paise) => '₹' + (paise % 100 === 0 ? inr.format(paise / 100) : inr2.format(paise / 100));
  Shop.perGram = (s) => '₹' + s.per_gram.toFixed(2) + ' per g';
  // "10% off at launch, taken off in the cart" -> 10
  Shop.offerPct = Shop.ok ? parseFloat((D.offer.text.match(/(\d+(?:\.\d+)?)\s*%/) || [0, 0])[1]) : 0;

  /* ---------- The bill (cart) store ---------- */
  const KEY = 'design-2-bill';
  const MAX = 50;
  let items = [];
  Shop.storageOk = true;
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      items = Array.isArray(raw) ? raw.filter((i) => Shop.flavour(i.slug) && Shop.size(i.size) && i.qty > 0).map((i) => ({ slug: i.slug, size: i.size, qty: Math.min(MAX, Math.floor(i.qty)) })) : [];
    } catch (e) {
      Shop.storageOk = false;
      items = [];
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { Shop.storageOk = false; }
  }
  const listeners = [];
  Shop.onChange = (fn) => listeners.push(fn);
  let lastKey = null;
  function changed(key) {
    lastKey = key || null;
    save();
    listeners.forEach((fn) => fn(lastKey));
  }
  const find = (slug, size) => items.find((i) => i.slug === slug && i.size === size);
  Shop.keyOf = (slug, size) => slug + '|' + size;
  Shop.items = () => items.slice();
  Shop.qtyOf = (slug, size) => (find(slug, size) || { qty: 0 }).qty;
  Shop.count = () => items.reduce((n, i) => n + i.qty, 0);
  Shop.add = (slug, size, n = 1) => {
    const it = find(slug, size);
    if (it) it.qty = Math.min(MAX, it.qty + n);
    else items.push({ slug, size, qty: Math.min(MAX, n) });
    changed(Shop.keyOf(slug, size));
  };
  Shop.setQty = (slug, size, qty) => {
    const it = find(slug, size);
    if (qty <= 0) items = items.filter((i) => i !== it);
    else if (it) it.qty = Math.min(MAX, qty);
    else items.push({ slug, size, qty: Math.min(MAX, qty) });
    changed(qty > 0 ? Shop.keyOf(slug, size) : null);
  };
  Shop.remove = (slug, size) => Shop.setQty(slug, size, 0);
  Shop.MAX = MAX;

  Shop.totals = () => {
    const sub = items.reduce((t, i) => t + Shop.size(i.size).price * 100 * i.qty, 0);
    const off = Math.round((sub * Shop.offerPct) / 100);
    const freeFrom = D.delivery.free_from * 100;
    // Free delivery is judged on the MRP subtotal, before the launch offer (written in plans/plan.md).
    const delivery = sub === 0 || sub >= freeFrom ? 0 : D.delivery.fee_below * 100;
    return { sub, off, delivery, total: sub - off + delivery, toFree: Math.max(0, freeFrom - sub) };
  };

  if (Shop.ok) load();
  window.addEventListener('storage', (e) => { if (e.key === KEY) { load(); listeners.forEach((fn) => fn(null)); } });

  /* ---------- Screen-reader announcements ---------- */
  Shop.say = (msg) => {
    const live = document.getElementById('live');
    if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 30);
  };

  /* ---------- Bill render ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  Shop.esc = esc;
  const stamp = () => new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

  Shop.renderBill = (root, highlight) => {
    if (!root) return;
    // keep keyboard focus on the same control across re-renders
    const a = document.activeElement;
    const keep = a && root.contains(a) && a.dataset.act ? { act: a.dataset.act, key: a.dataset.key } : null;

    const t = Shop.totals();
    const n = Shop.count();
    let html = `<div class="receipt-head">
        <img src="../kit/logos/midnight-navy.svg" width="300" height="90" alt="Midnight">
        <p class="receipt-title">Your bill</p>
        <p class="receipt-meta">${esc(stamp())}${n ? ', ' + n + (n === 1 ? ' pack' : ' packs') : ''}</p>
      </div>`;
    if (!items.length) {
      html += `<div class="receipt-empty"><p>Nothing on the counter yet.</p><p>Pick something off the shelf and it shows up here.</p>
        <a class="btn btn-ink" href="${root.dataset.shelfHref || 'index.html#shelf'}" data-act="to-shelf">Go to the shelf</a></div>`;
    } else {
      html += '<ul class="receipt-lines">';
      for (const i of items) {
        const f = Shop.flavour(i.slug);
        const s = Shop.size(i.size);
        const p = Shop.pack(f, i.size);
        const key = Shop.keyOf(i.slug, i.size);
        const label = `${f.name}, ${s.name}`;
        html += `<li class="line${highlight === key ? ' is-new' : ''}">
          <img src="${p.src}" width="${p.w}" height="${p.h}" alt="" loading="lazy">
          <p class="line-name"><a href="product.html?flavour=${f.slug}&amp;size=${s.id}">${esc(f.name)}</a></p>
          <p class="line-total">${Shop.money(s.price * 100 * i.qty)}</p>
          <p class="line-size">${esc(s.name)}, ${Shop.money(s.price * 100)} each</p>
          <div class="line-controls">
            <span class="stepper" role="group" aria-label="Quantity of ${esc(label)}">
              <button type="button" data-act="dec" data-key="${key}" aria-label="One less ${esc(label)}" ${i.qty <= 1 ? 'disabled' : ''}>−</button>
              <span class="qty" aria-live="off">${i.qty}</span>
              <button type="button" data-act="inc" data-key="${key}" aria-label="One more ${esc(label)}" ${i.qty >= MAX ? 'disabled' : ''}>+</button>
            </span>
            <button type="button" class="link-btn" data-act="remove" data-key="${key}" aria-label="Remove ${esc(label)}">Remove</button>
          </div>
        </li>`;
      }
      html += '</ul>';
      html += `<dl class="receipt-sums">
          <dt>Subtotal (MRP)</dt><dd>${Shop.money(t.sub)}</dd>
          <dt class="offer">Launch offer, ${Shop.offerPct}% off</dt><dd class="offer">−${Shop.money(t.off)}</dd>
          <dt>Delivery</dt><dd>${t.delivery ? Shop.money(t.delivery) : 'Free'}</dd>
          <dt class="total">Total</dt><dd class="total">${Shop.money(t.total)}</dd>
        </dl>
        <p class="receipt-hint">${t.toFree > 0 ? `Add ${Shop.money(t.toFree)} more and delivery is free.` : `Delivery is free on this one. It's free from ${Shop.money(D.delivery.free_from * 100)}.`}</p>
        <p class="receipt-ship">${esc(D.delivery.text)}</p>`;
    }
    html += `<button type="button" class="btn btn-ink btn-block" disabled>Checkout opens with Shopify</button>
      <p class="receipt-note">Checkout isn't open yet. It comes with Shopify. Your bill stays saved on this device until then.</p>
      <p class="receipt-note">${esc(D.payment)}</p>
      ${Shop.storageOk ? '' : '<p class="receipt-storage">This browser isn\'t saving the bill, so it clears when you close the page.</p>'}
      <p class="receipt-thanks hand">Thank you, visit again</p>`;
    root.innerHTML = html;

    if (keep) {
      const el = root.querySelector(`[data-act="${keep.act}"][data-key="${keep.key}"]:not(:disabled)`) ||
        root.querySelector(`[data-key="${keep.key}"]:not(:disabled)`) || root.querySelector('.receipt-title');
      if (el) { if (el.classList.contains('receipt-title')) el.tabIndex = -1; el.focus({ preventScroll: true }); }
    }
  };

  // One delegated handler for every bill on the page.
  function billClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b || !b.dataset.key) {
      if (b && b.dataset.act === 'to-shelf') {
        const sheet = document.getElementById('bill-sheet');
        if (sheet && sheet.open && document.getElementById('shelf')) { e.preventDefault(); sheet.close(); document.getElementById('shelf').scrollIntoView(); }
      }
      return;
    }
    const [slug, size] = b.dataset.key.split('|');
    const q = Shop.qtyOf(slug, size);
    const name = `${Shop.flavour(slug).name}, ${Shop.size(size).name}`;
    if (b.dataset.act === 'inc') { Shop.setQty(slug, size, q + 1); Shop.say(`${q + 1} of ${name} on the bill.`); }
    if (b.dataset.act === 'dec') { Shop.setQty(slug, size, q - 1); Shop.say(`${q - 1} of ${name} on the bill.`); }
    if (b.dataset.act === 'remove') { Shop.remove(slug, size); Shop.say(`${name} removed from the bill.`); }
  }

  /* ---------- Header count + sheet ---------- */
  function paintHeader() {
    const n = Shop.count();
    const t = Shop.totals();
    document.querySelectorAll('[data-bill-count]').forEach((el) => { el.textContent = n; });
    document.querySelectorAll('.bill-btn').forEach((b) => {
      b.setAttribute('aria-label', n ? `Bill: ${n} ${n === 1 ? 'pack' : 'packs'}, ${Shop.money(t.total)}` : 'Bill: empty');
    });
  }

  Shop.inlineBill = () => {
    const el = document.querySelector('.bill-inline');
    return el && el.offsetParent !== null ? el : null;
  };
  Shop.openBill = () => {
    const inline = Shop.inlineBill();
    if (inline) {
      inline.scrollIntoView({ block: 'start', behavior: Shop.reduce.matches ? 'auto' : 'smooth' });
      const h = inline.querySelector('.receipt-title');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      return;
    }
    const sheet = document.getElementById('bill-sheet');
    if (sheet && !sheet.open) sheet.showModal();
  };
  // Where a pack "lands" when it's taken off the shelf.
  Shop.billTarget = () => {
    const inline = Shop.inlineBill();
    if (inline) return inline.querySelector('.receipt-head') || inline;
    const strip = document.querySelector('.counter-strip.is-on .strip-btn');
    if (strip && strip.offsetParent !== null) return strip;
    return document.querySelector('.bill-btn');
  };

  /* ---------- Fly a pack from the shelf to the counter ---------- */
  Shop.fly = (img, target) => {
    if (Shop.reduce.matches || !img || !target || !img.animate) return;
    const a = img.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) return;
    const c = img.cloneNode(false);
    c.removeAttribute('loading'); c.removeAttribute('fetchpriority'); c.alt = '';
    c.className = 'flyer';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const end = Math.max(0.12, Math.min(0.3, 56 / a.height));
    const anim = c.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 70}px) scale(.7) rotate(-6deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end}) rotate(0)`, opacity: 0.25 },
    ], { duration: 560, easing: 'cubic-bezier(.45,0,.25,1)' });
    anim.onfinish = () => {
      c.remove();
      target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    };
  };

  /* ---------- Footer: the licence board ---------- */
  Shop.renderFooter = (el) => {
    if (!el || !Shop.ok) return;
    const c = D.company;
    const handle = c.instagram.replace(/\/$/, '').split('/').pop();
    el.innerHTML = `<div class="board">
      <div class="board-head">
        <img src="../kit/logos/midnight-lavender.svg" width="300" height="90" alt="Midnight" loading="lazy">
        <p class="board-tagline display">${esc(D.story.tagline)}</p>
      </div>
      <div class="board-grid">
        <div>
          <h2>Sold by</h2>
          <address><strong>${esc(c.seller)}</strong><br>${esc(c.address)}</address>
          <p style="margin-top:12px">FSSAI licence no.</p>
          <p class="fssai">${esc(c.fssai)}</p>
        </div>
        <div>
          <h2>Write or call</h2>
          <ul class="board-links">
            <li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
            <li><a href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a></li>
            <li><a href="${esc(c.instagram)}" rel="noopener">Instagram: @${esc(handle)}</a></li>
          </ul>
        </div>
        <div>
          <h2>Paying and returns</h2>
          <p>${esc(D.payment)}</p>
          <p style="margin-top:10px">${esc(D.returns)}</p>
        </div>
      </div>
      <div class="board-small"><span>Made in ${esc(c.country_of_origin)}. Prices are MRP, inclusive of all taxes.</span><span>© ${new Date().getFullYear()} ${esc(c.seller)}</span></div>
    </div>`;
  };

  /* ---------- Boot shared parts ---------- */
  Shop.boot = () => {
    Shop.renderFooter(document.querySelector('[data-footer]'));
    const bills = [...document.querySelectorAll('[data-bill]')];
    bills.forEach((el) => el.addEventListener('click', billClick));
    const paintAll = (hl) => { bills.forEach((el) => Shop.renderBill(el, hl)); paintHeader(); };
    if (Shop.ok) { paintAll(null); Shop.onChange(paintAll); }

    document.querySelectorAll('[data-open-bill]').forEach((b) => b.addEventListener('click', Shop.openBill));
    const sheet = document.getElementById('bill-sheet');
    if (sheet) {
      sheet.querySelector('.sheet-close').addEventListener('click', () => sheet.close());
      sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); }); // tap on backdrop
    }
  };
})();
