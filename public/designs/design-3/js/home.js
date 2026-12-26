/* Home: contents list, foreword, six spreads, notes before ordering.
   Everything is generated from data.js, the way a Shopify section would loop over a collection. */
(function () {
  'use strict';
  var MB = window.MB, M = MB.M, C;
  var tocSize = MB.defaultSize().id;

  function sizeOpts(name, checked, cls) {
    return MB.sizesByWeight().map(function (s) {
      return '<label class="opt ' + (cls || '') + '"><input class="sr-only" type="radio" name="' + name + '" value="' + s.id + '"' + (s.id === checked ? ' checked' : '') + '>' +
        '<span class="opt__face"><span class="opt__top">' + MB.sizeShort(s) + '</span><span class="opt__bot">' + MB.sizeKind(s) + ', ' + MB.money(s.price) + '</span></span></label>';
    }).join('');
  }
  function styleVars(f) { return '--flav:' + f.colour + ';--tint:' + f.light; }

  /* ---------- contents ---------- */
  function renderToc() {
    var s = MB.size(tocSize);
    document.getElementById('toc-size-opts').innerHTML = sizeOpts('toc-size', tocSize);
    document.getElementById('toc').innerHTML = M.flavours.map(function (f, i) {
      return '<li class="toc__row" style="' + styleVars(f) + '">' +
        '<span class="toc__no" aria-hidden="true">' + (i + 1) + '</span>' +
        '<a class="toc__thumb" href="#window-' + (i + 1) + '" tabindex="-1" aria-hidden="true"><img src="' + f.images.window + '" width="474" height="487" alt="" loading="lazy"></a>' +
        '<div class="toc__name"><a href="#window-' + (i + 1) + '">' + MB.esc(f.name) + '</a><span class="toc__taste">' + MB.esc(f.taste) + '</span></div>' +
        '<span class="toc__lead" aria-hidden="true"></span>' +
        '<span class="toc__price" data-toc-price="' + f.slug + '">' + MB.money(s.price) + '</span>' +
        '<button type="button" class="btn btn--flav btn--small toc__add" data-slug="' + f.slug + '" aria-label="Add ' + MB.esc(f.name) + ' to the cart">Add</button>' +
      '</li>';
    }).join('');
    updateTocFine();
  }
  function updateTocFine() {
    var s = MB.size(tocSize);
    document.getElementById('toc-fine').textContent = s.name + ' at ' + MB.money(s.price) + '. ' + M.price_note + '.';
    document.querySelectorAll('[data-toc-price]').forEach(function (n) { n.textContent = MB.money(s.price); });
  }

  /* ---------- foreword ---------- */
  function renderForeword() {
    var t = M.story.text;
    document.getElementById('foreword-lead').textContent = t[0];
    document.getElementById('foreword-text').innerHTML =
      '<p>' + MB.esc(t[1]) + '</p><p>' + MB.esc(t[2]) + '</p>' +
      '<p class="foreword__close">' + MB.esc(t[3]) + '</p>';
  }

  /* ---------- spreads ---------- */
  function spreadHtml(f, i) {
    var n = i + 1, total = M.flavours.length;
    var s = MB.size(MB.defaultSize().id), img = MB.packFront(f, s.id);
    var prev = i > 0 ? { href: '#window-' + i, label: 'Window ' + i, name: M.flavours[i - 1].name } : { href: '#contents', label: 'Back to', name: 'the contents' };
    var next = i < total - 1 ? { href: '#window-' + (n + 1), name: M.flavours[i + 1].name } : { href: '#order', name: 'Before you order' };
    var dir = n % 2 === 1 ? 'spread--plate-left' : 'spread--plate-right';
    return '<section class="spread ' + dir + '" id="window-' + n + '" style="' + styleVars(f) + '" aria-labelledby="w' + n + '-title" data-slug="' + f.slug + '">' +
      '<div class="book">' +
        '<div class="page page--plate">' +
          '<figure class="plate">' +
            '<div class="plate__frame"><img src="' + f.images.window + '" width="474" height="487" alt="' + MB.esc(f.window_scene) + '" loading="lazy"><span class="plate__veil" aria-hidden="true"></span></div>' +
            '<figcaption class="plate__cap hand">' + MB.esc(f.window_scene) + '</figcaption>' +
          '</figure>' +
        '</div>' +
        '<div class="page page--text">' +
          '<p class="folio">Window ' + n + ' of ' + total + '</p>' +
          '<h2 id="w' + n + '-title" class="spread__title">' + MB.esc(f.name) + '</h2>' +
          '<p class="story">' + MB.esc(f.window_story) + '</p>' +
          '<p class="taste">' + MB.esc(f.taste) + '</p>' +
          '<div class="buy">' +
            '<div class="buy__pack"><img class="js-pack" src="' + img.src + '" width="' + img.w + '" height="' + img.h + '" alt="' + MB.esc(f.name) + ' ' + MB.esc(s.name) + ', front" loading="lazy"></div>' +
            '<div class="buy__ctl">' +
              '<fieldset class="sizepick sizepick--spread"><legend class="sr-only">Size of ' + MB.esc(f.name) + '</legend><div class="sizepick__opts">' + sizeOpts('size-' + f.slug, s.id, 'opt--small') + '</div></fieldset>' +
              '<p class="buy__price"><strong class="js-price">' + MB.money(s.price) + '</strong> <span>' + MB.esc(M.price_note) + '</span></p>' +
              '<button type="button" class="btn btn--flav btn--block js-add">Add to cart</button>' +
              '<a class="buy__notes" href="product.html?flavour=' + f.slug + '">The notes: ingredients, allergens, nutrition</a>' +
            '</div>' +
          '</div>' +
          '<nav class="turn" aria-label="Turn the page">' +
            '<a class="turn__prev" href="' + prev.href + '"><span class="turn__small">' + prev.label + '</span><span class="turn__name">' + MB.esc(prev.name) + '</span></a>' +
            '<a class="turn__next" href="' + next.href + '"><span class="turn__small hand">Turn the page</span><span class="turn__name">' + MB.esc(next.name) + '</span></a>' +
          '</nav>' +
        '</div>' +
      '</div>' +
    '</section>' +
    (i < total - 1 ? '<div class="dashes spread__sep" aria-hidden="true"></div>' : '');
  }
  function renderSpreads() {
    document.getElementById('windows').innerHTML = M.flavours.map(spreadHtml).join('');
  }

  function onSpreadSize(section, sizeId) {
    var f = MB.flavour(section.dataset.slug), s = MB.size(sizeId), img = MB.packFront(f, sizeId);
    var p = section.querySelector('.js-pack');
    p.src = img.src; p.width = img.w; p.height = img.h;
    p.alt = f.name + ' ' + s.name + ', front';
    section.querySelector('.js-price').textContent = MB.money(s.price);
  }

  /* ---------- notes before ordering ---------- */
  function renderOrder() {
    var rows = [
      ['Launch offer', M.offer.text + '.', 'offer'],
      ['Delivery', M.delivery.text + ' Free from ' + MB.money(M.delivery.free_from) + ', ' + MB.money(M.delivery.fee_below) + ' below that.'],
      ['Returns', M.returns],
      ['Payment', M.payment]
    ];
    document.getElementById('order-notes').innerHTML = rows.map(function (r) {
      return '<div class="notes__row' + (r[2] ? ' notes__row--' + r[2] : '') + '"><dt>' + r[0] + '</dt><dd>' + MB.esc(r[1]) + '</dd></div>';
    }).join('');
  }

  /* ---------- lights on ---------- */
  function lightsOn() {
    var targets = document.querySelectorAll('.spread .plate');
    if (!('IntersectionObserver' in window)) { targets.forEach(function (t) { t.closest('.spread').classList.add('is-lit'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.closest('.spread').classList.add('is-lit'); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- events ---------- */
  function wire() {
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'toc-size') { tocSize = t.value; updateTocFine(); return; }
      if (t.name && t.name.indexOf('size-') === 0) onSpreadSize(t.closest('.spread'), t.value);
    });
    document.addEventListener('click', function (e) {
      var tocAdd = e.target.closest('.toc__add');
      if (tocAdd) {
        var q = C.add(tocAdd.dataset.slug, tocSize, 1);
        MB.flashAdded(tocAdd, 'Added');
        return q;
      }
      var add = e.target.closest('.js-add');
      if (add) {
        var sec = add.closest('.spread');
        var size = sec.querySelector('input[type="radio"]:checked').value;
        var qty = C.add(sec.dataset.slug, size, 1);
        MB.flashAdded(add, 'Added, ' + qty + ' in cart');
      }
    });
  }

  function init() {
    C = window.MidnightCart;
    var min = Math.min.apply(null, M.sizes.map(function (s) { return s.price; }));
    document.getElementById('cover-from').textContent = MB.money(min);
    renderToc(); renderForeword(); renderSpreads(); renderOrder();
    wire(); lightsOn();
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { t.scrollIntoView(); }, 60);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
