/* Home: the sentence and its answer, and the list of all six. */
(function () {
  'use strict';
  const S = window.Shop;
  if (!S) return;
  const { tonight, flavours, flavour, size, TASTE, SIZE, AVOID, esc, rupees, perGram, cap, has, link } = S;
  const $ = (q) => document.querySelector(q);
  const ask = $('#tonight');
  const stage = $('[data-stage]');
  const pack = $('[data-pack]');

  /* ---------- Blanks ---------- */
  function paintBlanks() {
    document.querySelectorAll('[data-blank]').forEach((el) => {
      const kind = el.dataset.blank;
      const word = {
        taste: () => TASTE[tonight.taste],
        size: () => SIZE[tonight.size].word,
        'size-plain': () => size(tonight.size).name,
        avoid: () => AVOID[tonight.avoid].word,
      }[kind]();
      const label = { taste: 'Something', size: 'Enough for', 'size-plain': 'Size', avoid: 'I can eat' }[kind];
      const btn = el.querySelector('button');
      if (!btn) el.innerHTML = S.cloth(kind === 'size-plain' ? 'size' : kind, word, label);
      else {
        btn.querySelector('.cloth__word').textContent = word;
        btn.setAttribute('aria-label', label + ': ' + word + '. Change it');
      }
    });
  }

  /* ---------- The answer ---------- */
  function answer() {
    const f = flavour(tonight.taste);
    const s = size(tonight.size);
    const avoid = tonight.avoid;
    const box = $('[data-answer]');
    const buy = $('[data-ask-buy]');
    const see = '<a class="btn btn--text ask__see" href="' + link(f.slug) + '">See the pack, front and back</a>';

    if (avoid === 'nuts') {
      box.innerHTML = '<p class="ask__name">Then none of ours, sorry.</p>' +
        '<p class="ask__has">All six flavours contain nuts.</p><p class="ask__note">' + esc(f.facility) + '</p>';
      buy.innerHTML = '<a class="btn btn--text ask__see" href="' + link(f.slug) + '">Read the full label</a>';
      return;
    }
    if (has(f, avoid)) {
      const other = flavours.find((x) => x.slug === 'himalayan-salt-pepper' && !has(x, avoid)) || flavours.find((x) => !has(x, avoid));
      box.innerHTML = '<p class="ask__name">Not the ' + esc(TASTE[f.slug]) + ' one, then.</p>' +
        '<p class="ask__has">' + esc(f.name) + ' contains ' + avoid + '.</p>' +
        '<p class="ask__note">The ' + esc(TASTE[other.slug]) + ' one doesn’t list it. All of them are made in a facility that also processes nuts and soya products.</p>';
      buy.innerHTML = '<button type="button" class="btn btn--tint" data-swap="' + other.slug + '">Try something ' + esc(TASTE[other.slug]) + '</button>' + see;
      return;
    }
    box.innerHTML = '<p class="ask__name">' + esc(f.name) + '</p>' +
      '<p class="ask__taste">' + esc(f.taste) + '</p>' +
      '<p class="ask__price">' + rupees(s.price) + ' for a ' + s.name + '<span>' + perGram(s) + '. ' + esc(S.D.price_note) + '.</span></p>' +
      '<p class="ask__has">' + esc(f.allergens) + '</p>' +
      (avoid === 'none' ? '' : '<p class="ask__note">The label doesn’t list ' + avoid + '. ' + esc(f.facility.split('. ')[0]) + '.</p>');
    buy.innerHTML = '<div class="buy" data-look="btn--tint" data-slug="' + f.slug + '" data-size="' + s.id + '"></div>' + see;
    S.paintBuys();
  }

  /* The wall and the pack change together, once the new pack has loaded. */
  let turn = 0;
  function show(animate) {
    const f = flavour(tonight.taste);
    const z = SIZE[tonight.size];
    const src = f.images[z.img];
    const mine = ++turn;
    const swap = () => {
      if (mine !== turn) return;
      ask.style.setProperty('--wall', f.colour);
      ask.style.setProperty('--tint', f.light);
      pack.width = z.w; pack.height = z.h;
      pack.src = src;
      pack.alt = 'Midnight ' + f.name + ', ' + size(tonight.size).name;
      const win = $('[data-window]');
      win.src = f.images.window;
      win.alt = f.window_scene;
      $('[data-window-line]').textContent = f.window_scene + '.';
      if (animate) {
        stage.classList.remove('is-new');
        void stage.offsetWidth; /* restart the set-down */
        stage.classList.add('is-new');
      }
    };
    if (pack.getAttribute('src') === src) { swap(); return; }
    const next = new Image();
    next.onload = swap;
    next.onerror = swap;
    next.src = src;
  }

  /* ---------- All six ---------- */
  function paintSix() {
    const s = size(tonight.size);
    const z = SIZE[s.id];
    const best = S.sizes.reduce((a, b) => (b.per_gram < a.per_gram ? b : a));
    $('[data-six-price]').innerHTML = '<b>' + rupees(s.price) + ' each</b>, ' + perGram(s) + '. ' + esc(S.D.price_note) + '. ' +
      (best.id === s.id ? 'This is the size that costs least by the gram.' : 'By the gram, the ' + best.name + ' costs least.') +
      (tonight.avoid === 'none' ? '' : '<br><b>All six are made in a facility that also processes nuts and soya products.</b>');

    const order = flavours.slice().sort((a, b) => has(a, tonight.avoid) - has(b, tonight.avoid));
    $('[data-six]').innerHTML = order.map((f, i) => {
      const stop = has(f, tonight.avoid);
      return '<li class="row" style="--row-wall:' + f.colour + '">' +
        '<a class="row__pack" href="' + link(f.slug) + '" tabindex="-1" aria-hidden="true"><img src="' + f.images[z.img] + '" alt="" width="' + z.w + '" height="' + z.h + '"' + (i > 1 && document.readyState !== 'complete' ? ' loading="lazy"' : '') + '></a>' +
        '<div class="row__text"><h3><a href="' + link(f.slug) + '"><span class="row__word">' + esc(cap(TASTE[f.slug])) + '</span><span class="row__name">' + esc(f.name) + '</span></a></h3>' +
        '<p>' + esc(f.taste) + '</p>' +
        (stop ? '<p class="row__stop">You said no ' + tonight.avoid + '. ' + esc(f.allergens) + '</p>' : '<p class="row__has">' + esc(f.allergens) + '</p>') + '</div>' +
        '<div class="row__scene"><img src="' + f.images.window + '" alt="" width="474" height="487" loading="lazy"><p>' + esc(f.window_scene) + '.</p></div>' +
        '<div class="row__buy"><div class="buy"' + (stop ? ' data-look="btn--line"' : '') + ' data-slug="' + f.slug + '" data-size="' + s.id + '"></div></div></li>';
    }).join('');
    S.paintBuys();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-swap]');
    if (!b) return;
    S.say('taste', b.dataset.swap);
    const next = ask.querySelector('[data-act="add"], [data-act="more"]');
    if (next) next.focus({ preventScroll: true });
  });

  let was = tonight.taste + tonight.size;
  document.addEventListener('shop:tonight', () => {
    paintBlanks(); answer(); paintSix();
    const now = tonight.taste + tonight.size;
    show(now !== was);
    was = now;
  });

  paintBlanks(); answer(); paintSix(); show(false);
})();
