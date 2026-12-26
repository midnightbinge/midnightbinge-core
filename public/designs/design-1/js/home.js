/* Home: windows choose a flavour, the shelf chooses a size. */
(function () {
  'use strict';
  var Shop = window.Shop;
  var UI = window.ShopUI;
  if (!Shop) return;

  var one = function (sel) { return document.querySelector(sel); };
  var street = one('.street');
  var panel = one('.chosen');
  var bar = one('[data-bar]');
  var radios = Array.prototype.slice.call(document.querySelectorAll('input[name="window"]'));

  var now = {
    slug: Shop.lastWindow() || radios.find(function (r) { return r.checked; }).value,
    size: Shop.defaultSize().id
  };

  /* ---------- The chosen window ---------- */
  function draw(byHand) {
    var f = Shop.flavour(now.slug);
    var s = Shop.size(now.size);
    var photo = Shop.front(f, now.size);

    UI.tint(street, f);
    UI.tint(bar, f);
    one('[data-name]').textContent = f.name;
    one('[data-taste]').textContent = f.taste;
    one('[data-story]').textContent = f.window_story;
    one('[data-price]').textContent = Shop.rupees(s.price);
    one('[data-price-note]').textContent = Shop.data.price_note;
    one('[data-allergens]').textContent = f.allergens;
    one('[data-more-link]').href = 'product.html?flavour=' + f.slug + '&size=' + s.id;

    var pack = one('[data-pack]');
    UI.setImage(pack, photo);
    pack.dataset.size = now.size;
    UI.setImage(one('[data-bar-pack]'), photo);
    one('[data-bar-pack]').alt = '';
    one('[data-bar-name]').textContent = f.name;
    one('[data-bar-price]').textContent = Shop.rupees(s.price) + ', ' + s.name;

    document.querySelectorAll('[data-buy]').forEach(function (b) {
      b.dataset.slug = f.slug;
      b.dataset.size = s.id;
      UI.drawBuy(b);
    });

    if (byHand) {
      // The pack settles onto the pavement again.
      pack.classList.remove('lands');
      void pack.offsetWidth;
      pack.classList.add('lands');
    }
  }

  radios.forEach(function (r) {
    r.checked = r.value === now.slug;
    r.setAttribute('aria-describedby', 'scene-' + r.value);
    var scene = document.createElement('span');
    scene.id = 'scene-' + r.value;
    scene.className = 'vh';
    scene.textContent = Shop.flavour(r.value).window_scene + '. ' + Shop.flavour(r.value).taste;
    r.parentNode.appendChild(scene);
    r.addEventListener('change', function () {
      now.slug = r.value;
      Shop.lastWindow(r.value);
      draw(true);
      UI.drawFooterLight();
    });
  });

  one('[data-sizes]').innerHTML = UI.sizeHTML('size', now.size, false);
  one('[data-sizes]').addEventListener('change', function (e) {
    now.size = e.target.value;
    draw(true);
  });
  draw(false);

  /* ---------- Phone bar: only while the house is up and the real button isn't ---------- */
  bar.hidden = false;
  var seen = { house: true, till: false };
  function showBar() {
    var show = seen.house && !seen.till;
    bar.classList.toggle('is-up', show);
    bar.inert = !show;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { seen.house = es[es.length - 1].isIntersecting; showBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe(one('.house'));
    new IntersectionObserver(function (es) { seen.till = es[es.length - 1].isIntersecting; showBar(); }).observe(one('.chosen__till'));
  }
  showBar();

  /* ---------- The shelf ---------- */
  var shelf = one('[data-shelf]');
  function drawShelf(sizeId) {
    var s = Shop.size(sizeId);
    shelf.dataset.size = sizeId;
    shelf.innerHTML = Shop.HOUSE.map(function (slug) {
      var f = Shop.flavour(slug);
      var p = Shop.front(f, sizeId);
      var href = 'product.html?flavour=' + slug + '&amp;size=' + sizeId;
      return '<li class="item" style="--flavour:' + f.colour + ';--light:' + f.light + '">' +
        '<a class="item__pic" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + p.src + '" width="' + p.w + '" height="' + p.h + '" alt="" loading="lazy"></a>' +
        '<h3><a href="' + href + '">' + UI.esc(f.name) + '</a></h3>' +
        '<p class="item__taste">' + UI.esc(f.taste) + '</p>' +
        '<p class="item__price"><b>' + Shop.rupees(s.price) + '</b></p>' +
        '<div class="buy" data-slug="' + slug + '" data-size="' + sizeId + '"></div></li>';
    }).join('');
    shelf.querySelectorAll('.buy').forEach(UI.drawBuy);
    one('[data-each]').hidden = false;
    one('[data-each-size]').textContent = 'in the ' + s.name;
    one('[data-each-price]').textContent = Shop.rupees(s.price * Shop.HOUSE.length);
    one('[data-each] button').dataset.size = sizeId;
  }
  one('[data-shelf-sizes]').innerHTML = UI.sizeHTML('shelf-size', Shop.defaultSize().id, true);
  one('[data-shelf-sizes]').addEventListener('change', function (e) { drawShelf(e.target.value); });
  drawShelf(Shop.defaultSize().id);
}());
