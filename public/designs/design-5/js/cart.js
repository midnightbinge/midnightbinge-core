/* Cart store. Lines are { slug, size, qty }. Prices always come from window.MIDNIGHT,
   so a stale saved bag can never show an old price. */
(function () {
  const KEY = 'design-5-cart-v1';
  const MAX_QTY = 20;
  const D = window.MIDNIGHT;
  const listeners = new Set();

  let memory = [];        // used when localStorage is blocked
  let persistent = true;  // false = storage blocked (private mode, disabled storage)

  function validLine(l) {
    return l && D && D.flavours.some((f) => f.slug === l.slug) && D.sizes.some((s) => s.id === l.size) &&
      Number.isInteger(l.qty) && l.qty > 0;
  }

  function read() {
    if (!persistent) return memory.slice();
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(validLine).map((l) => ({ ...l, qty: Math.min(l.qty, MAX_QTY) })) : [];
    } catch (e) {
      return [];
    }
  }

  function write(lines) {
    memory = lines.slice();
    if (persistent) {
      try {
        localStorage.setItem(KEY, JSON.stringify(lines));
      } catch (e) {
        persistent = false;
      }
    }
    listeners.forEach((fn) => fn(lines));
  }

  // Probe storage once.
  try {
    const t = '__d5_probe';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
  } catch (e) {
    persistent = false;
  }

  const flavour = (slug) => D.flavours.find((f) => f.slug === slug);
  const size = (id) => D.sizes.find((s) => s.id === id);

  const Cart = {
    MAX_QTY,
    get lines() { return read(); },
    get persistent() { return persistent; },
    flavour,
    size,

    add(slug, sizeId, qty = 1) {
      const lines = read();
      const hit = lines.find((l) => l.slug === slug && l.size === sizeId);
      if (hit) hit.qty = Math.min(MAX_QTY, hit.qty + qty);
      else lines.push({ slug, size: sizeId, qty: Math.min(MAX_QTY, qty) });
      write(lines);
    },

    setQty(slug, sizeId, qty) {
      let lines = read();
      if (qty <= 0) lines = lines.filter((l) => !(l.slug === slug && l.size === sizeId));
      else {
        const hit = lines.find((l) => l.slug === slug && l.size === sizeId);
        if (hit) hit.qty = Math.min(MAX_QTY, qty);
      }
      write(lines);
    },

    remove(slug, sizeId) { this.setQty(slug, sizeId, 0); },

    count() { return read().reduce((n, l) => n + l.qty, 0); },

    totals() {
      const lines = read();
      const subtotal = lines.reduce((sum, l) => sum + size(l.size).price * l.qty, 0);
      const discount = Math.round(subtotal * 10) / 100; // "10% off at launch, taken off in the cart"
      const goods = subtotal - discount;
      const freeFrom = D.delivery.free_from;
      // TODO: fee_below is a placeholder until the founders confirm it (data.json delivery.fee_note).
      const delivery = lines.length === 0 || goods >= freeFrom ? 0 : D.delivery.fee_below;
      return {
        subtotal, discount, goods, delivery,
        total: goods + delivery,
        toFree: Math.max(0, freeFrom - goods),
        freeFrom,
      };
    },

    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };

  // Keep tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) listeners.forEach((fn) => fn(read()));
  });

  window.Cart = Cart;
})();
