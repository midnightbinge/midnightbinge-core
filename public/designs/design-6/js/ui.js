/* ==========================================================================
   ui.js: parts shared by both pages.
   Sections: 1 helpers · 2 header count · 3 basket drawer · 4 footer
   Needs store.js first.
   ========================================================================== */
(function () {
  'use strict';
  var MB = window.MB;
  var D = MB.data, Cart = MB.Cart;

  /* ---------- 1 · helpers ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  // A flavour owns two colours. Put them on a wrapper and everything inside can use them.
  function paint(el, f) {
    el.style.setProperty('--fl', f.colour);
    el.style.setProperty('--fl-tint', f.light);
  }
  var live = document.getElementById('live');
  function announce(msg) {
    if (!live) return;
    live.textContent = '';
    window.setTimeout(function () { live.textContent = msg; }, 40);
  }
  function sizeLabel(s) { return s.name; }

  /* One place for the "added" moment: the button says so for a second and the count nudges. */
  var flashTimers = new WeakMap();
  function confirmAdd(btn, text) {
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = text || 'Added to basket';
    btn.classList.add('is-done');
    window.clearTimeout(flashTimers.get(btn));
    flashTimers.set(btn, window.setTimeout(function () {
      btn.textContent = btn.dataset.label;
      btn.classList.remove('is-done');
    }, 1800));
  }

  MB.esc = esc; MB.paint = paint; MB.announce = announce; MB.confirmAdd = confirmAdd;

  /* ---------- 2 · header count ---------- */

  var countEls = document.querySelectorAll('[data-basket-count]');
  var basketBtns = document.querySelectorAll('.basket-btn');
  var lastCount = Cart.count();
  function renderCount() {
    var n = Cart.count();
    countEls.forEach(function (el) { el.textContent = n; });
    basketBtns.forEach(function (b) {
      b.setAttribute('aria-label', 'Basket, ' + n + (n === 1 ? ' pack' : ' packs'));
      if (n > lastCount) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }
    });
    lastCount = n;
  }

  /* ---------- 3 · basket drawer ---------- */

  var dlg = document.createElement('dialog');
  dlg.className = 'basket';
  dlg.id = 'basket';
  dlg.setAttribute('aria-labelledby', 'basket-title');
  dlg.innerHTML =
    '<div class="basket__panel">' +
      '<header class="basket__head">' +
        '<h2 id="basket-title">Your basket</h2>' +
        '<button type="button" class="basket__close" data-act="close">Close<span class="sr-only"> basket</span></button>' +
      '</header>' +
      '<div class="basket__body" id="basket-body"></div>' +
      '<footer class="basket__foot on-dark" id="basket-foot"></footer>' +
    '</div>';
  document.body.appendChild(dlg);

  var body = dlg.querySelector('#basket-body');
  var foot = dlg.querySelector('#basket-foot');

  function lineHTML(it) {
    var img = MB.packImage(it.flavour, it.size, 'front');
    var opts = D.sizes.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === it.size ? ' selected' : '') + '>' + esc(sizeLabel(s)) + ', ' + MB.rupees(s.price) + '</option>';
    }).join('');
    var nm = it.flavour.name + ' ' + it.sizeInfo.name;
    return '' +
      '<li class="line" data-key="' + esc(it.key) + '" style="--fl:' + it.flavour.colour + ';--fl-tint:' + it.flavour.light + '">' +
        '<a class="line__pic" href="product.html?flavour=' + it.slug + '" tabindex="-1" aria-hidden="true">' +
          '<img src="' + img.src + '" width="' + img.width + '" height="' + img.height + '" alt="">' +
        '</a>' +
        '<div class="line__main">' +
          '<h3 class="line__name"><a href="product.html?flavour=' + it.slug + '">' + esc(it.flavour.name) + '</a></h3>' +
          '<label class="line__size"><span class="sr-only">Size for ' + esc(it.flavour.name) + '</span>' +
            '<select data-act="size">' + opts + '</select></label>' +
          '<div class="line__row">' +
            '<div class="qty" role="group" aria-label="Quantity, ' + esc(nm) + '">' +
              '<button type="button" data-act="dec" aria-label="One fewer"' + (it.qty <= 1 ? ' disabled' : '') + '>\u2212</button>' +
              '<span class="qty__n" aria-live="polite">' + it.qty + '</span>' +
              '<button type="button" data-act="inc" aria-label="One more"' + (it.qty >= Cart.MAX_QTY ? ' disabled' : '') + '>+</button>' +
            '</div>' +
            '<p class="line__price price-num">' + MB.rupees(it.total) + '</p>' +
          '</div>' +
          '<button type="button" class="line__remove" data-act="remove" aria-label="Remove ' + esc(nm) + ' from the basket">Remove</button>' +
        '</div>' +
      '</li>';
  }

  function renderBasket() {
    var items = Cart.items();
    var t = Cart.totals();
    if (!items.length) {
      body.innerHTML =
        '<div class="basket__empty">' +
          '<p class="note">nothing here yet</p>' +
          '<p class="basket__empty-title elsie">Your basket is empty.</p>' +
          '<p>Pick a flavour and a size, and it lands here. If you cannot choose, one of each 12 g pouch is ' + MB.rupees(D.flavours.length * MB.size('12g').price) + '.</p>' +
          '<a class="btn" href="index.html#flavours" data-act="shop">See the flavours</a>' +
        '</div>';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = '<ul class="lines">' + items.map(lineHTML).join('') + '</ul>';

    var pct = Math.round(t.progress * 100);
    var trackText = t.free
      ? 'Delivery is free on this order.'
      : 'Add ' + MB.rupees(t.toFree) + ' more for free delivery.';
    foot.innerHTML =
      '<p class="basket__weight small">' + t.packs + (t.packs === 1 ? ' pack' : ' packs') + ', ' + t.grams + ' g of makhana</p>' +
      '<div class="track" role="img" aria-label="' + esc(trackText) + '" style="--p:' + pct + '%"></div>' +
      '<p class="track__text small" id="basket-track-text">' + esc(trackText) + '</p>' +
      '<dl class="sums">' +
        '<div><dt>Subtotal</dt><dd class="price-num">' + MB.rupees(t.subtotal) + '</dd></div>' +
        '<div><dt>Launch offer, 10% off</dt><dd class="price-num">\u2212' + MB.rupees(t.offer) + '</dd></div>' +
        '<div><dt>Delivery</dt><dd class="price-num">' + (t.free ? 'Free' : MB.rupees(t.delivery)) + '</dd></div>' +
        '<div class="sums__total"><dt>Total</dt><dd class="price-num">' + MB.rupees(t.total) + '</dd></div>' +
      '</dl>' +
      '<p class="small basket__rule">Delivery is free from ' + MB.rupees(D.delivery.free_from) + ', else ' + MB.rupees(D.delivery.fee_below) + ', to be confirmed at checkout. MRP, inclusive of all taxes.</p>' +
      '<button type="button" class="btn basket__checkout" disabled>Checkout comes with Shopify</button>' +
      '<p class="small basket__pay">' + esc(D.payment) + '</p>';
  }

  function openBasket() {
    renderBasket();
    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add('has-dialog');
  }
  function closeBasket() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('has-dialog'); });
  MB.openBasket = openBasket; MB.closeBasket = closeBasket;

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { closeBasket(); return; }                       // click on the backdrop
    var el = e.target.closest('[data-act]');
    if (!el) { if (e.target.closest('a[href]') && e.target.closest('.line__name, .line__pic')) closeBasket(); return; }
    var act = el.dataset.act;
    if (act === 'close') { closeBasket(); return; }
    if (act === 'shop') { closeBasket(); return; }                          // the link still goes to #flavours
    var li = el.closest('.line');
    if (!li) return;
    var key = li.dataset.key;
    var it = Cart.items().filter(function (x) { return x.key === key; })[0];
    if (!it) return;
    if (act === 'inc') { Cart.setQty(key, it.qty + 1); announce(it.flavour.name + ' ' + it.sizeInfo.name + ', ' + (it.qty + 1) + ' in the basket.'); }
    if (act === 'dec') { Cart.setQty(key, it.qty - 1); announce(it.flavour.name + ' ' + it.sizeInfo.name + ', ' + (it.qty - 1) + ' in the basket.'); }
    if (act === 'remove') { Cart.remove(key); announce(it.flavour.name + ' ' + it.sizeInfo.name + ' removed from the basket.'); }
  });
  dlg.addEventListener('change', function (e) {
    var el = e.target.closest('[data-act="size"]');
    if (!el) return;
    var li = el.closest('.line');
    Cart.setSize(li.dataset.key, el.value);
    announce('Size changed to ' + MB.size(el.value).name + '.');
  });

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-basket]');
    if (opener) { e.preventDefault(); openBasket(); }
  });

  document.addEventListener('cart:change', function () {
    renderCount();
    if (dlg.open) {
      // Keep focus on the same control after a re-render.
      var active = document.activeElement;
      var li = active && active.closest && active.closest('.line');
      var key = li && li.dataset.key, act = active && active.dataset && active.dataset.act;
      renderBasket();
      if (key && act) {
        var again = dlg.querySelector('.line[data-key="' + key.replace(/"/g, '') + '"] [data-act="' + act + '"]');
        if (again && !again.disabled) again.focus();
        else {
          var fallback = dlg.querySelector('.line[data-key="' + key.replace(/"/g, '') + '"] [data-act="inc"]') || dlg.querySelector('.basket__close');
          if (fallback) fallback.focus();
        }
      } else if (act === 'remove' || !dlg.querySelector('.line')) {
        var c = dlg.querySelector('.line [data-act="remove"]') || dlg.querySelector('.basket__close');
        if (c) c.focus();
      }
    }
  });

  /* ---------- 4 · footer: the back panel ---------- */

  var footer = document.getElementById('site-footer');
  if (footer) {
    var C = D.company;
    var makerName = C.maker.split(',')[0];
    var makerRest = C.maker.split(',').slice(1).join(',').trim();
    var tel = 'tel:' + C.phone.replace(/[^\d+]/g, '');
    var ig = C.instagram.replace(/\/$/, '').split('/').pop();
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            '<img src="../kit/logos/midnight-lavender.svg" width="1080" height="323" alt="Midnight" loading="lazy">' +
            '<p class="footer__tag">' + esc(D.story.tagline) + '</p>' +
          '</div>' +
          '<nav class="footer__links" aria-label="Site">' +
            '<a href="index.html#flavours">Flavours</a>' +
            '<a href="index.html#backs">Compare the backs</a>' +
            '<a href="index.html#story">Our story</a>' +
            '<button type="button" data-open-basket>Basket</button>' +
          '</nav>' +
        '</div>' +
        '<div class="footer__grid">' +
          '<div class="footer__block"><h2>Marketed by</h2>' +
            '<p>' + esc(C.seller) + '</p><p>' + esc(C.address) + '</p>' +
            '<p class="licence">FSSAI licence no. ' + esc(C.fssai) + '</p></div>' +
          '<div class="footer__block"><h2>Manufactured by</h2>' +
            '<p>' + esc(makerName) + '</p><p>' + esc(makerRest) + '</p>' +
            '<p class="licence">FSSAI licence no. ' + esc(C.maker_fssai) + '</p></div>' +
          '<div class="footer__block"><h2>Write to us</h2>' +
            '<p>For feedback or a complaint:</p>' +
            '<p><a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a></p>' +
            '<p><a href="' + tel + '">' + esc(C.phone) + '</a></p>' +
            '<p><a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">@' + esc(ig) + '<span class="sr-only"> on Instagram, opens in a new tab</span></a></p></div>' +
        '</div>' +
        '<div class="footer__origin"><strong>Country of origin: ' + esc(C.country_of_origin) + '</strong>' +
          '<span class="small">' + esc(D.price_note) + '.</span></div>' +
      '</div>';
  }

  renderCount();
})();
