/* Shared by both pages: what you've said tonight, the cart, the label picker, buy buttons. */
(function () {
  'use strict';

  const D = window.MIDNIGHT;
  if (!D || !D.flavours) {
    document.querySelectorAll('[data-oops]').forEach((el) => { el.hidden = false; });
    document.querySelectorAll('[data-needs-shop]').forEach((el) => { el.hidden = true; });
    return;
  }

  const CART_KEY = 'design-4-cart';
  const TONIGHT_KEY = 'design-4-tonight';
  const MOST = 99;

  /* ---------- Words. Friendly ones live here, facts come from the data. ---------- */
  const TASTE = {
    'tandoori-barbeque': 'smoky',
    'himalayan-salt-pepper': 'gently salted',
    'jalapeno-mint': 'minty',
    'thai-sweet-heat': 'sweet, then spicy',
    'cheddar-cheezy-comfort': 'creamy',
    'peri-peri-rush': 'zesty',
  };
  const SIZE = {
    '12g': { word: 'just tonight', img: 'pouch_12g', back: 'pouch_12g_back', w: 788, h: 1100 },
    '55g': { word: 'a few nights', img: 'pouch_55g', back: 'pouch_55g_back', w: 702, h: 1100 },
    '77g': { word: 'the whole sofa', img: 'jar_77g', back: null, w: 381, h: 1100 },
  };
  /* Only what the allergens line in the data can answer. */
  const AVOID = {
    none: { word: 'anything', title: 'Anything', note: 'Nothing to look out for' },
    milk: { word: 'anything but milk', title: 'Anything but milk', find: /milk/i },
    peanut: { word: 'anything but peanut', title: 'Anything but peanut', find: /peanut/i },
    soya: { word: 'anything but soya', title: 'Anything but soya', find: /soya/i },
    nuts: { word: 'anything but nuts', title: 'Anything but nuts', find: /\bnuts?\b/i },
  };

  const flavours = D.flavours;
  const sizes = ['12g', '55g', '77g'].map((id) => D.sizes.find((s) => s.id === id));
  const flavour = (slug) => flavours.find((f) => f.slug === slug);
  const size = (id) => sizes.find((s) => s.id === id);
  const usual = (D.sizes.find((s) => s.default) || D.sizes[0]).id;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rupees = (n) => '₹' + (Number.isInteger(n) ? n : n.toFixed(2)).toLocaleString('en-IN');
  const perGram = (s) => '₹' + s.per_gram.toFixed(2) + ' a gram';
  const has = (f, avoid) => avoid !== 'none' && AVOID[avoid].find.test(f.allergens);
  const link = (slug) => 'product.html?flavour=' + slug;
  const list = (words) => (words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1]);
  const emit = (name) => document.dispatchEvent(new CustomEvent(name));

  /* ---------- Saving ---------- */
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: the cart lasts until the tab closes */ }
  }

  /* ---------- What you've said tonight ---------- */
  const tonight = Object.assign({ taste: 'thai-sweet-heat', size: usual, avoid: 'none' }, read(TONIGHT_KEY, {}));
  if (!flavour(tonight.taste)) tonight.taste = 'thai-sweet-heat';
  if (!size(tonight.size)) tonight.size = usual;
  if (!AVOID[tonight.avoid]) tonight.avoid = 'none';

  function say(key, value) {
    tonight[key] = value;
    write(TONIGHT_KEY, tonight);
    emit('shop:tonight');
  }

  /* ---------- Cart ---------- */
  const clean = (rows) => (Array.isArray(rows) ? rows : [])
    .filter((r) => r && flavour(r.slug) && size(r.size) && r.qty >= 1)
    .map((r) => ({ slug: r.slug, size: r.size, qty: Math.min(MOST, Math.floor(r.qty)) }));
  let cart = clean(read(CART_KEY, []));
  let undo = null;

  const find = (slug, id) => cart.find((r) => r.slug === slug && r.size === id);
  const saveCart = () => { write(CART_KEY, cart); emit('shop:cart'); };

  function setQty(slug, id, qty) {
    const row = find(slug, id);
    if (qty <= 0) {
      if (!row) return;
      undo = { row: Object.assign({}, row), at: cart.indexOf(row) };
      cart = cart.filter((r) => r !== row);
      tell(flavour(slug).name + ', ' + size(id).name + ', taken out of your cart.');
    } else {
      undo = null;
      if (row) row.qty = Math.min(MOST, qty);
      else cart.push({ slug: slug, size: id, qty: Math.min(MOST, qty) });
      tell(flavour(slug).name + ', ' + size(id).name + ': ' + Math.min(MOST, qty) + ' in your cart.');
    }
    saveCart();
  }

  function changeSize(slug, from, to) {
    const row = find(slug, from);
    if (!row || from === to) return;
    const twin = find(slug, to);
    undo = null;
    if (twin) { twin.qty = Math.min(MOST, twin.qty + row.qty); cart = cart.filter((r) => r !== row); }
    else row.size = to;
    tell(flavour(slug).name + ' is now a ' + size(to).name + '.');
    saveCart();
  }

  function sums() {
    const packs = cart.reduce((n, r) => n + r.qty, 0);
    const subtotal = cart.reduce((n, r) => n + r.qty * size(r.size).price, 0);
    const rate = parseInt(D.offer.text, 10) / 100;
    const offer = Math.round(subtotal * rate * 100) / 100;
    /* Judged before the offer: kinder, and it is the number people see first. */
    const free = subtotal >= D.delivery.free_from;
    const fee = packs === 0 || free ? 0 : D.delivery.fee_below;
    return { packs, subtotal, offer, free, fee, total: Math.round((subtotal - offer + fee) * 100) / 100, left: Math.max(0, D.delivery.free_from - subtotal) };
  }

  /* ---------- Announcements for screen readers ---------- */
  const live = document.createElement('p');
  live.className = 'sr';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);
  function tell(text) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 60); }

  /* ---------- Cloth labels ---------- */
  const MARK = '<svg class="cloth__mark" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.500-4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const cloth = (pick, word, label, extra) =>
    '<button type="button" class="cloth" data-pick="' + pick + '" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(label + ': ' + word) + '. Change it" ' + (extra || '') + '><span class="cloth__word">' + esc(word) + '</span>' + MARK + '</button>';

  const PICKS = {
    taste: {
      title: 'What do you feel like?',
      value: () => tonight.taste,
      options: () => flavours.map((f) => ({
        value: f.slug, title: cap(TASTE[f.slug]), img: f.images.pouch_55g,
        note: f.name + (has(f, tonight.avoid) ? '. Contains ' + tonight.avoid : ''),
      })),
      choose: (v) => say('taste', v),
    },
    size: {
      title: 'How much is enough?',
      value: () => tonight.size,
      options: () => sizeOptions(flavour(tonight.taste)),
      choose: (v) => say('size', v),
    },
    avoid: {
      title: 'What can you eat?',
      value: () => tonight.avoid,
      options: () => Object.keys(AVOID).map((k) => {
        const hit = flavours.filter((f) => has(f, k)).length;
        const all = flavours.length;
        return {
          value: k, title: AVOID[k].title,
          note: AVOID[k].note || (hit === all ? 'All six contain nuts' : hit + ' of our ' + all + (hit === 1 ? ' contains ' : ' contain ') + k),
        };
      }),
      choose: (v) => say('avoid', v),
    },
    line: {
      title: 'Change the size',
      value: (btn) => btn.dataset.size,
      options: (btn) => sizeOptions(flavour(btn.dataset.slug)),
      choose: (v, btn) => changeSize(btn.dataset.slug, btn.dataset.size, v),
    },
  };
  function sizeOptions(f) {
    return sizes.map((s) => ({
      value: s.id, title: cap(SIZE[s.id].word), img: f.images[SIZE[s.id].img],
      note: s.name + ', ' + rupees(s.price) + ', ' + perGram(s),
    }));
  }

  /* ---------- The picker ---------- */
  let open = null;

  function openPicker(btn) {
    closePicker();
    const kind = PICKS[btn.dataset.pick];
    const options = kind.options(btn);
    const now = kind.value(btn);
    const host = btn.closest('dialog') || document.body;

    const shade = document.createElement('div');
    shade.className = 'pick-shade';
    const box = document.createElement('div');
    box.className = 'pick';
    box.innerHTML = '<p class="pick__title" id="pick-title">' + kind.title + '</p><div class="pick__list" role="listbox" tabindex="-1" aria-labelledby="pick-title">' +
      options.map((o, i) =>
        '<div class="pick__opt' + (o.img ? ' has-img' : '') + '" role="option" id="pick-' + i + '" data-value="' + o.value + '" aria-selected="' + (o.value === now) + '">' +
        (o.img ? '<img src="' + o.img + '" alt="" width="38" height="52">' : '') +
        '<span><b>' + esc(o.title) + '</b><small>' + esc(o.note) + '</small></span>' +
        '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="m2 8 5 6L18 2" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg></div>').join('') +
      '</div>';
    host.append(shade, box);
    const lb = box.querySelector('.pick__list');
    open = { btn, box, shade, lb, kind, options, at: 0 };
    btn.setAttribute('aria-expanded', 'true');
    place();
    light(Math.max(0, options.findIndex((o) => o.value === now)));
    lb.focus({ preventScroll: true });

    shade.addEventListener('click', () => closePicker(true));
    lb.addEventListener('click', (e) => {
      const opt = e.target.closest('[role=option]');
      if (opt) choose(opt.dataset.value);
    });
    lb.addEventListener('pointermove', (e) => {
      const opt = e.target.closest('[role=option]');
      if (opt) light([...lb.children].indexOf(opt), true);
    });
    lb.addEventListener('keydown', keys);
    lb.addEventListener('focusout', (e) => { if (open && !box.contains(e.relatedTarget)) closePicker(); });
  }

  function place() {
    if (!open || innerWidth < 600) return;
    const r = open.btn.getBoundingClientRect();
    const h = open.box.offsetHeight;
    const below = innerHeight - r.bottom - 12;
    const top = below >= h ? r.bottom + 8 : r.top >= h + 12 ? r.top - h - 8 : Math.max(8, innerHeight - h - 8);
    open.box.style.top = top + 'px';
    open.box.style.left = Math.max(12, Math.min(r.left, innerWidth - open.box.offsetWidth - 12)) + 'px';
  }

  function light(i, quiet) {
    open.at = i;
    [...open.lb.children].forEach((el, n) => el.classList.toggle('is-on', n === i));
    open.lb.setAttribute('aria-activedescendant', 'pick-' + i);
    if (!quiet) open.lb.children[i].scrollIntoView({ block: 'nearest' });
  }

  function keys(e) {
    const last = open.options.length - 1;
    const to = { ArrowDown: Math.min(last, open.at + 1), ArrowUp: Math.max(0, open.at - 1), Home: 0, End: last }[e.key];
    if (to !== undefined) { e.preventDefault(); light(to); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(open.options[open.at].value); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); closePicker(true); }
    else if (e.key.length === 1) {
      const hit = open.options.findIndex((o) => o.title.toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit >= 0) light(hit);
    }
  }

  function choose(value) {
    const { kind, btn } = open;
    const key = btn.dataset.key;
    const root = btn.closest('dialog') || document;
    closePicker(true);
    kind.choose(value, btn);
    /* The label may have been drawn again. Put focus back on the new one. */
    if (!btn.isConnected && key) {
      const again = root.querySelector('[data-key="' + key + '"]') || root.querySelector('[data-key="' + key.replace(/@.*/, '@' + value) + '"]');
      if (again) again.focus({ preventScroll: true });
    }
  }

  function closePicker(refocus) {
    if (!open) return;
    const { btn, box, shade } = open;
    open = null;
    btn.setAttribute('aria-expanded', 'false');
    if (refocus) btn.focus({ preventScroll: true });
    box.remove(); shade.remove();
  }
  addEventListener('resize', () => closePicker());
  addEventListener('scroll', place, { passive: true });

  /* ---------- Buy buttons: add, then a counter ---------- */
  function paintBuy(el) {
    const { slug, size: id } = el.dataset;
    const row = find(slug, id);
    const f = flavour(slug);
    const s = size(id);
    if (!f || !s) return;
    const held = el.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    const what = esc(f.name + ', ' + s.name);
    el.innerHTML = row
      ? '<div class="count" role="group" aria-label="' + what + ' in your cart">' +
        '<button type="button" data-act="less" aria-label="One less ' + what + '">−</button>' +
        '<output>' + row.qty + ' in cart</output>' +
        '<button type="button" data-act="more" aria-label="One more ' + what + '"' + (row.qty >= MOST ? ' disabled' : '') + '>+</button></div>'
      : '<button type="button" class="btn ' + (el.dataset.look || '') + '" data-act="add" aria-label="Add ' + what + ' to cart, ' + rupees(s.price) + '"><span>' + (el.dataset.short !== undefined ? 'Add' : 'Add to cart') + '</span><span>' + rupees(s.price) + '</span></button>';
    if (held) (el.querySelector('[data-act="' + held + '"]') || el.querySelector('[data-act="more"], [data-act="add"]')).focus({ preventScroll: true });
  }
  const paintBuys = () => document.querySelectorAll('.buy').forEach(paintBuy);

  /* ---------- Cart panel ---------- */
  const panel = document.createElement('dialog');
  panel.className = 'cart on-light';
  panel.setAttribute('aria-labelledby', 'cart-title');
  panel.innerHTML = '<div class="cart__top"><h2 id="cart-title">Your cart</h2><button type="button" class="btn--text btn" data-act="close-cart">Close</button></div><div class="cart__body"></div><div class="cart__foot"></div>';
  document.body.append(panel);
  const body = panel.querySelector('.cart__body');
  const foot = panel.querySelector('.cart__foot');

  function readBack() {
    const words = [...new Set(cart.map((r) => TASTE[r.slug]))].map((w) => 'something ' + w);
    if (words.length === 1) return 'Something ' + TASTE[cart[0].slug] + '. Good choice.';
    if (words.length === 2) return cap(words[0]) + ' and ' + words[1] + '.';
    return ['', '', '', 'Three', 'Four', 'Five', 'All six'][words.length] + ' kinds of night, covered.';
  }

  function paintCart() {
    const key = panel.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const t = sums();
    const undoBar = undo
      ? '<div class="cart__undo"><span>' + esc(flavour(undo.row.slug).name) + ' is out.</span><button type="button" class="btn btn--text" data-act="undo" data-key="undo">Put it back</button></div>' : '';

    if (!cart.length) {
      body.innerHTML = '<div class="cart__empty"><p class="cart__say">Nothing in here yet.</p><p>Tell us what you feel like, or have a look at all six.</p><a class="btn" href="index.html#six" data-act="close-cart" data-key="browse">See all six</a></div>' + undoBar;
      foot.hidden = true;
    } else {
      body.innerHTML = '<p class="cart__say">' + esc(readBack()) + '</p>' + undoBar + '<ul>' + cart.map((r) => {
        const f = flavour(r.slug); const s = size(r.size); const k = r.slug + '@' + r.size; const z = SIZE[r.size];
        const what = esc(f.name + ', ' + s.name);
        const d = 'data-slug="' + r.slug + '" data-size="' + r.size + '"';
        return '<li class="line"><a class="line__pack" href="' + link(r.slug) + '" tabindex="-1" aria-hidden="true"><img src="' + f.images[z.img] + '" alt="" width="' + z.w + '" height="' + z.h + '"></a>' +
          '<div><p class="line__name"><a href="' + link(r.slug) + '">' + esc(f.name) + '</a></p>' + cloth('line', s.name, 'Size', d + ' data-key="size-' + k + '"') + '</div>' +
          '<p class="line__sum">' + rupees(r.qty * s.price) + (r.qty > 1 ? '<span class="line__each">' + rupees(s.price) + ' each</span>' : '') + '</p>' +
          '<div class="line__tools"><div class="count" role="group" aria-label="How many ' + what + '">' +
          '<button type="button" data-act="line-less" ' + d + ' data-key="less-' + k + '" aria-label="One less ' + what + '">−</button><output>' + r.qty + '</output>' +
          '<button type="button" data-act="line-more" ' + d + ' data-key="more-' + k + '" aria-label="One more ' + what + '"' + (r.qty >= MOST ? ' disabled' : '') + '>+</button></div>' +
          '<button type="button" class="btn btn--text" data-act="line-drop" ' + d + ' data-key="drop-' + k + '" aria-label="Remove ' + what + '">Remove</button></div></li>';
      }).join('') + '</ul>';
      foot.hidden = false;
      foot.innerHTML =
        '<div class="thread" style="--sewn:' + Math.min(100, (t.subtotal / D.delivery.free_from) * 100) + '%" aria-hidden="true"><i></i><i></i></div>' +
        '<p class="thread__say">' + (t.free ? 'Delivery is free on this one.' : rupees(t.left) + ' more and delivery is free.') + '</p>' +
        '<dl class="sums"><div><dt>Subtotal</dt><dd>' + rupees(t.subtotal) + '</dd></div>' +
        '<div><dt>Launch offer, ' + parseInt(D.offer.text, 10) + '% off</dt><dd>−' + rupees(t.offer) + '</dd></div>' +
        '<div><dt>Delivery' + (t.free ? '' : ' (fee to be confirmed)') + '</dt><dd>' + (t.free ? 'Free' : rupees(t.fee)) + '</dd></div>' +
        '<div class="sums__all"><dt>Total</dt><dd>' + rupees(t.total) + '</dd></div></dl>' +
        '<p class="legal">Prices are ' + esc(D.price_note) + '.</p>' +
        '<button type="button" class="btn" data-act="checkout" data-key="checkout">Checkout comes with Shopify</button>' +
        '<p class="cart__later" role="status" data-later></p>';
    }
    if (key) {
      const el = panel.querySelector('[data-key="' + key + '"]') || panel.querySelector('[data-key="undo"]') || panel.querySelector('[data-act="close-cart"]');
      if (el) el.focus({ preventScroll: true });
    }
  }

  function paintCount() {
    const t = sums();
    document.querySelectorAll('[data-cart-button]').forEach((b) => {
      b.innerHTML = 'Cart (' + t.packs + ')' + (t.packs ? '<span class="top__sum">' + rupees(t.subtotal) + '</span>' : '');
      b.setAttribute('aria-label', 'Open cart, ' + t.packs + (t.packs === 1 ? ' pack' : ' packs'));
    });
  }
  const paintAll = () => { paintBuys(); paintCart(); paintCount(); };

  panel.addEventListener('click', (e) => { if (e.target === panel) panel.close(); });
  panel.addEventListener('cancel', (e) => { if (open) { e.preventDefault(); closePicker(true); } });
  panel.addEventListener('close', () => { undo = null; closePicker(); document.documentElement.style.overflow = ''; });

  /* ---------- One listener for everything you can press ---------- */
  document.addEventListener('click', (e) => {
    const label = e.target.closest('[data-pick]');
    if (label) { openPicker(label); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const holder = el.closest('.buy') || el;
    const { slug, size: id } = holder.dataset;
    const n = slug && id && find(slug, id) ? find(slug, id).qty : 0;
    switch (el.dataset.act) {
      case 'add': case 'more': case 'line-more': setQty(slug, id, n + 1); break;
      case 'less': case 'line-less': setQty(slug, id, n - 1); break;
      case 'line-drop': setQty(slug, id, 0); break;
      case 'undo': cart.splice(undo.at, 0, undo.row); undo = null; saveCart(); break;
      case 'open-cart': undo = null; paintCart(); panel.showModal(); document.documentElement.style.overflow = 'hidden'; break;
      case 'close-cart': panel.close(); break;
      case 'checkout': panel.querySelector('[data-later]').textContent = 'You can’t pay here yet. Your cart is saved on this phone or computer for when you can.'; break;
    }
  });

  document.addEventListener('shop:cart', paintAll);
  addEventListener('storage', (e) => {
    if (e.key === CART_KEY) { cart = clean(read(CART_KEY, [])); paintAll(); }
  });

  /* ---------- Company facts, wherever the page asks for them ---------- */
  const c = D.company;
  const FACTS = {
    seller: c.seller, address: c.address, fssai: c.fssai, maker: c.maker, maker_fssai: c.maker_fssai,
    country: c.country_of_origin, delivery: D.delivery.text, returns: D.returns, payment: D.payment, storage: D.storage,
    fee: 'Free from ' + rupees(D.delivery.free_from) + '. Below that it’s ' + rupees(D.delivery.fee_below) + ', a figure we’re still confirming.',
    offer: D.offer.text + '.', free: 'Free delivery from ' + rupees(D.delivery.free_from) + '.',
    ships: D.delivery.text.split('. ')[0] + '.', tagline: D.story.tagline,
    feeling: D.story.text[0], akshit: D.story.text[1], vansh: D.story.text[2], same: D.story.text[3], line: D.story.brand_line,
  };
  document.querySelectorAll('[data-fact]').forEach((el) => { el.textContent = FACTS[el.dataset.fact]; });
  document.querySelectorAll('[data-mail]').forEach((el) => { el.href = 'mailto:' + c.email; el.textContent = c.email; });
  document.querySelectorAll('[data-phone]').forEach((el) => { el.href = 'tel:' + c.phone.replace(/\s/g, ''); el.textContent = c.phone; });
  document.querySelectorAll('[data-insta]').forEach((el) => { el.href = c.instagram; });

  /* Pictures below the fold wait for the first screen, then all load. Nobody should scroll to an empty frame. */
  const hurry = () => document.querySelectorAll('img[loading=lazy]').forEach((img) => { img.loading = 'eager'; });
  if (document.readyState === 'complete') hurry(); else addEventListener('load', hurry);

  window.Shop = { D, TASTE, SIZE, AVOID, flavours, sizes, flavour, size, usual, tonight, say, has, cap, esc, rupees, perGram, link, list, cloth, paintBuy, paintBuys, tell };
  paintAll();
})();
