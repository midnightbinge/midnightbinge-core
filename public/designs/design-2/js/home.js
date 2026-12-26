/* Midnight, design-2: home page (shelf, counter, lane, back room). */
(function () {
  'use strict';
  const S = window.Shop;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = S.esc;

  S.boot();

  const shelf = $('[data-shelf]');
  if (!S.ok) {
    // Error state: data.js didn't load. The email is in the HTML so it works without data.
    shelf.setAttribute('aria-busy', 'false');
    shelf.innerHTML = '<li class="shelf-msg">The shelf didn\'t load. Refresh the page, or write to <a href="mailto:wecare@midnightbinge.com">wecare@midnightbinge.com</a> and we\'ll sort out your order.</li>';
    $('.counter').hidden = true;
    $('.lane-grid').hidden = true;
    return;
  }
  const D = S.data;
  let size = S.defaultSize();

  /* ---------- Offer + delivery line under the intro ---------- */
  const offerLine = D.offer.text.replace(/in the cart$/, 'in the bill');
  $('[data-terms]').innerHTML = `<span>${esc(offerLine)}.</span><span>Delivery is free from ${S.money(D.delivery.free_from * 100)}.</span>`;

  /* ---------- Size switch ---------- */
  const opts = $('[data-size-opts]');
  opts.innerHTML = S.sizesByWeight().map((s) => `<label class="size-opt">
      <input type="radio" name="shelf-size" value="${s.id}" ${s.id === size ? 'checked' : ''}>
      <span>${esc(s.name)}<b>${S.money(s.price * 100)}</b></span>
    </label>`).join('');
  $('[data-size-switch]').hidden = false;
  opts.addEventListener('change', (e) => {
    size = e.target.value;
    renderShelf();
    S.say(`The shelf now shows ${S.size(size).name}s at ${S.money(S.size(size).price * 100)} each.`);
  });

  /* ---------- Shelf ---------- */
  function buyHTML(f) {
    const q = S.qtyOf(f.slug, size);
    const s = S.size(size);
    const label = `${f.name}, ${s.name}`;
    if (!q) return `<button type="button" class="btn btn-ink" data-add="${f.slug}" aria-label="Add ${esc(label)} to bill">Add to bill</button>`;
    return `<span class="stepper" role="group" aria-label="${esc(label)} on your bill">
        <button type="button" data-step="dec" data-slug="${f.slug}" aria-label="${q === 1 ? 'Take ' + esc(label) + ' off the bill' : 'One less ' + esc(label)}">−</button>
        <span class="qty">${q}<span class="qty-word"> on the bill</span></span>
        <button type="button" data-step="inc" data-slug="${f.slug}" aria-label="One more ${esc(label)}" ${q >= S.MAX ? 'disabled' : ''}>+</button>
      </span>`;
  }

  function renderShelf() {
    const s = S.size(size);
    shelf.innerHTML = D.flavours.map((f, i) => {
      const p = S.pack(f, size);
      const href = `product.html?flavour=${f.slug}&size=${size}`;
      const eager = i < 3 ? 'fetchpriority="high"' : 'loading="lazy"';
      return `<li class="slot" data-slot="${f.slug}">
        <a class="slot-pack" href="${href}" tabindex="-1" aria-hidden="true">
          <img src="${p.src}" width="${p.w}" height="${p.h}" alt="" ${eager}>
        </a>
        <div class="tag">
          <h3 class="tag-name"><a href="${href}">${esc(f.name)}</a></h3>
          <p class="tag-taste">${esc(f.taste)}</p>
          <p class="tag-price">${S.money(s.price * 100)}</p>
          <p class="tag-meta"><span>${esc(s.name)}</span> <span>${S.perGram(s)}</span></p>
        </div>
        <div class="slot-buy" data-buy="${f.slug}">${buyHTML(f)}</div>
      </li>`;
    }).join('');
    shelf.setAttribute('aria-busy', 'false');
  }

  function updateSlots() {
    D.flavours.forEach((f) => {
      const box = shelf.querySelector(`[data-buy="${f.slug}"]`);
      if (!box) return;
      const a = document.activeElement;
      const had = box.contains(a) ? (a.dataset.step || 'add') : null;
      box.innerHTML = buyHTML(f);
      if (had) {
        const el = box.querySelector(`[data-step="${had}"]:not(:disabled)`) || box.querySelector('[data-add]') || box.querySelector('[data-step="inc"]');
        if (el) el.focus({ preventScroll: true });
      }
    });
  }

  shelf.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    const step = e.target.closest('[data-step]');
    if (!add && !step) return;
    const slug = add ? add.dataset.add : step.dataset.slug;
    const f = S.flavour(slug);
    const s = S.size(size);
    const q = S.qtyOf(slug, size);
    const img = shelf.querySelector(`[data-slot="${slug}"] .slot-pack img`);
    if (add || step.dataset.step === 'inc') {
      S.add(slug, size, 1);
      liftAndFly(img);
      const t = S.totals();
      S.say(`${f.name}, ${s.name}, added. ${S.count()} on the bill, total ${S.money(t.total)}.`);
    } else {
      S.setQty(slug, size, q - 1);
      S.say(q - 1 ? `${q - 1} of ${f.name} on the bill.` : `${f.name} taken off the bill.`);
    }
  });

  function liftAndFly(img) {
    if (!img) return;
    const pack = img.parentElement;
    pack.classList.remove('lift'); void pack.offsetWidth; pack.classList.add('lift');
    S.fly(img, S.billTarget());
  }

  /* ---------- Counter: how this shop works ---------- */
  const free = S.money(D.delivery.free_from * 100);
  const fee = S.money(D.delivery.fee_below * 100); // placeholder fee per data.delivery.fee_note
  const rules = [
    ['Delivery', D.delivery.text, `Free from ${free}. Below that, it's ${fee}.`],
    ['Launch offer', offerLine + '.', 'It shows up as its own line on your bill.'],
    ['Paying', D.payment, ''],
    ['Returns', D.returns, ''],
    ['Keeping it crisp', D.storage, ''],
  ];
  $('[data-rules]').innerHTML = rules.map(([t, d, small]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}${small ? `<small>${esc(small)}</small>` : ''}</dd></div>`).join('');

  /* ---------- The lane: six windows ---------- */
  const winList = $('[data-windows]');
  const story = $('[data-story]');
  let current = D.flavours[0].slug;
  winList.innerHTML = D.flavours.map((f) => `<li>
      <button type="button" class="win" data-win="${f.slug}" aria-pressed="${f.slug === current}" aria-controls="story-panel">
        <img src="${f.images.window}" width="474" height="487" alt="" loading="lazy">
        <span>${esc(f.name)}</span>
      </button>
    </li>`).join('');

  function renderStory(animate) {
    const f = S.flavour(current);
    const s = S.size(S.defaultSize());
    story.innerHTML = `<p class="story-scene">${esc(f.window_scene)}</p>
      <h3 class="story-name display" style="color:${f.light}">${esc(f.name)}</h3>
      <p class="story-text">${esc(f.window_story)}</p>
      <p class="story-taste"><span>Tastes like:</span> ${esc(f.taste)}</p>
      <div class="story-actions">
        <button type="button" class="btn btn-lav" data-story-add="${f.slug}">Add a ${esc(s.name)} for ${S.money(s.price * 100)}</button>
        <a class="btn btn-line" href="product.html?flavour=${f.slug}">See the pack</a>
      </div>`;
    if (animate) { story.classList.remove('is-swapping'); void story.offsetWidth; story.classList.add('is-swapping'); }
  }
  winList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-win]');
    if (!b) return;
    current = b.dataset.win;
    winList.querySelectorAll('[data-win]').forEach((w) => w.setAttribute('aria-pressed', String(w === b)));
    renderStory(true);
    // On one-column layouts the story sits below the building: bring it into view.
    if (window.matchMedia('(max-width: 899px)').matches) {
      story.scrollIntoView({ block: 'nearest', behavior: S.reduce.matches ? 'auto' : 'smooth' });
    }
  });
  story.addEventListener('click', (e) => {
    const b = e.target.closest('[data-story-add]');
    if (!b) return;
    const sid = S.defaultSize();
    S.add(b.dataset.storyAdd, sid, 1);
    const img = winList.querySelector(`[data-win="${b.dataset.storyAdd}"] img`);
    S.fly(img, S.billTarget());
    S.say(`${S.flavour(b.dataset.storyAdd).name}, ${S.size(sid).name}, added. ${S.count()} on the bill.`);
  });

  /* ---------- Back room: founders' story, as written ---------- */
  D.story.text.forEach((t, i) => { const el = $(`[data-story-${i}]`); if (el) el.textContent = t; });
  $('[data-brand-line]').textContent = D.story.brand_line;

  /* ---------- Counter strip (phones and tablets) ---------- */
  const strip = $('[data-strip]');
  const wide = window.matchMedia('(min-width: 1100px)');
  function paintStrip() {
    const n = S.count();
    const on = n > 0 && !wide.matches;
    strip.classList.toggle('is-on', on);
    strip.inert = !on;
    document.body.style.setProperty('--strip-space', on ? '76px' : '0px');
    $('[data-strip-count]', strip).textContent = n === 1 ? '1 pack on the counter' : `${n} packs on the counter`;
    $('[data-strip-total]', strip).textContent = `Total ${S.money(S.totals().total)}`;
  }
  wide.addEventListener('change', paintStrip);

  renderShelf();
  renderStory(false);
  paintStrip();
  S.onChange(() => { updateSlots(); paintStrip(); });
})();
